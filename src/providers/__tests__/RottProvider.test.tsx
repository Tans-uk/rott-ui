import React from 'react'

import {act, render} from '../../__tests__/utils/testUtils'
import {Icon} from '../../features'
import type {IconKeys} from '../../features/Icon'
import {useRottContext} from '../../hooks'
import {plainPhone, resetScreenStore} from '../../layout/__fixtures__/postures'
import {getScreenLayout, setInsets} from '../../layout/screenStore'
import {formatMessage} from '../../libs'
import tr from '../../libs/i18n/tr-TR.json'
import {setActiveLanguage} from '../../libs/i18n/utils/activeLanguage'
import {RottProvider, themeConfig} from '../RottProvider'

// Override the global jest.setup.ts theme mock so that unknown icon keys
// (like 'e2e-logo') are NOT intercepted by the Proxy. This lets the
// themeConfig fallback in Icon.tsx actually resolve them.
jest.mock('../../theme', () => {
  const {defaultThemeConfig} = require('../defaultThemeConfig')

  return {
    theme: {
      ...defaultThemeConfig,
      // Plain object — only known keys exist; unknown keys return undefined
      icons: {...defaultThemeConfig.icons},
    },
  }
})

const RuntimeIcon = {
  default: (props: any) => {
    const R = require('react')

    return R.createElement('MockRuntimeSvg', {testID: 'runtime-svg', ...props})
  },
}

describe('RottProvider -> config merge into themeConfig', () => {
  it('config.icons are merged into themeConfig.icons', async () => {
    await render(
      <RottProvider config={{icons: {'runtime-logo': RuntimeIcon as any}}}>{null}</RottProvider>
    )

    expect(themeConfig.icons['runtime-logo']).toBeDefined()
  })

  it('config.colors are merged into themeConfig.colors', async () => {
    await render(<RottProvider config={{colors: {brandX: '#abcabc'}}}>{null}</RottProvider>)

    expect(themeConfig.colors.brandX).toBe('#abcabc')
  })

  it('config replaces a built-in colour that rott.config does not change', async () => {
    // 'white' is a built-in colour; this file's rott.config leaves it at the default, so the
    // provider wins. RottProvider.colors.test.tsx covers a rott.config that changes a colour.
    await render(<RottProvider config={{colors: {white: '#000000'}}}>{null}</RottProvider>)

    expect(themeConfig.colors.white).toBe('#000000')
  })

  it('an icon registered via RottProvider config renders through <Icon> end to end', async () => {
    const {getByTestId} = await render(
      <RottProvider config={{icons: {'e2e-logo': RuntimeIcon as any}}}>
        <Icon name={'e2e-logo' as IconKeys} testID='e2e-icon' />
      </RottProvider>
    )

    expect(getByTestId('e2e-icon')).toBeOnTheScreen()
    expect(getByTestId('runtime-svg')).toBeTruthy()
  })
})

describe('RottProvider -> active language', () => {
  afterEach(() => {
    setActiveLanguage('en-US')
  })

  it('makes formatMessage translate into the provider language, even outside render', async () => {
    // A single provider, passed as the wrapper, so no outer provider resets the language.
    await render(<></>, {
      wrapper: ({children}: {children: React.ReactNode}) => (
        <RottProvider config={{options: {language: {name: 'tr-TR'}}}}>{children}</RottProvider>
      ),
    })

    expect(formatMessage('COMMON.OK')).toBe(tr['COMMON.OK'])
  })
})

describe('RottProvider -> config changes', () => {
  it('drops the values of a config it no longer receives', async () => {
    const brandBack = jest.fn()
    const {rerenderAsync} = await render(
      <RottProvider config={{colors: {brand: '#123456'}, goBack: brandBack}}>
        <></>
      </RottProvider>
    )
    expect(themeConfig.colors.brand).toBe('#123456')

    await rerenderAsync(
      <RottProvider>
        <></>
      </RottProvider>
    )

    expect(themeConfig.colors.brand).toBeUndefined()
    expect(themeConfig.goBack).not.toBe(brandBack)
  })
})

describe('RottProvider -> cut-out flags', () => {
  afterEach(resetScreenStore)

  it('has them on the first render, and keeps them when the insets drop to 0', async () => {
    const seen: boolean[][] = []
    const Probe = () => {
      const {hasNotch, hasDynamicIsland} = useRottContext()
      seen.push([hasNotch, hasDynamicIsland])

      return null
    }
    // The launch insets; the insets hook, which the Jest setup replaces with zeros, reports next.
    setInsets({...plainPhone.insets, top: 59})
    await render(<Probe />)

    expect(getScreenLayout().insets.top).toBe(0)
    expect(new Set(seen.map(String))).toEqual(new Set(['true,true']))
  })

  it('turn true in a mounted component when the insets arrive later', async () => {
    let flags = {}
    const Probe = () => {
      const {hasNotch, hasDynamicIsland} = useRottContext()
      flags = {hasNotch, hasDynamicIsland}

      return null
    }
    await render(<Probe />)
    expect(flags).toEqual({hasNotch: false, hasDynamicIsland: false})

    await act(async () => setInsets({...plainPhone.insets, top: 59}))

    expect(flags).toEqual({hasNotch: true, hasDynamicIsland: true})
  })
})
