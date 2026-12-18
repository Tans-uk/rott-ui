import React from 'react'

import {defaultThemeConfig} from '../defaultThemeConfig'

// The global providers mock swaps themeConfig for a static copy; this file needs the live one.
jest.unmock('../../providers')
// The global theme mock ignores rott.config; the precedence tests need the real merge.
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})

type Live = typeof import('../RottProvider')

/**
 * Loads RottProvider in an isolated registry whose rott.config is `rottConfig`, then calls `run`
 * with the live module and a render function. Every tree rendered is unmounted before returning;
 * the `/pure` entry point does not register auto cleanup hooks.
 */
const withRottConfig = (
  rottConfig: object,
  run: (live: Live, renderProvider: (config?: object) => void) => void
) => {
  jest.isolateModules(() => {
    jest.doMock('rott.config', () => ({config: rottConfig}), {virtual: true})
    const live: Live = require('../RottProvider')
    const {render} = require('@testing-library/react-native/pure')
    const Provider = live.RottProvider
    let unmount: (() => void) | undefined
    let rerender: ((ui: React.ReactElement) => void) | undefined
    const renderProvider = (config?: object) => {
      if (rerender) {
        rerender(<Provider config={config} />)
      } else {
        ;({unmount, rerender} = render(<Provider config={config} />))
      }
    }
    try {
      run(live, renderProvider)
    } finally {
      unmount?.()
    }
  })
}

describe('RottProvider colors: defaults, then the provider, then rott.config changes', () => {
  it('lets a provider colour replace a built-in one when rott.config has no colors', () => {
    withRottConfig({}, (live, renderProvider) => {
      renderProvider({colors: {primary: '#123456'}})

      expect(live.themeConfig.colors.primary).toBe('#123456')
    })
  })

  it('lets a provider colour win when rott.config spreads the default colours', () => {
    withRottConfig({colors: {...defaultThemeConfig.colors}}, (live, renderProvider) => {
      renderProvider({colors: {primary: '#123456'}})

      expect(live.themeConfig.colors.primary).toBe('#123456')
    })
  })

  it('keeps a colour that rott.config changes over the provider', () => {
    withRottConfig({colors: {primary: '#AA0000'}}, (live, renderProvider) => {
      renderProvider({colors: {primary: '#123456'}})

      expect(live.themeConfig.colors.primary).toBe('#AA0000')
    })
  })

  it('leaves names that an own rott.config palette omits missing', () => {
    withRottConfig({colors: {primary: '#AA0000'}}, (live, renderProvider) => {
      renderProvider({})

      expect(live.themeConfig.colors.danger).toBeUndefined()
    })
  })

  it('goes back to the default colour when the provider config is removed', () => {
    withRottConfig({}, (live, renderProvider) => {
      renderProvider({colors: {primary: '#123456'}})
      expect(live.themeConfig.colors.primary).toBe('#123456')

      renderProvider(undefined)

      expect(live.themeConfig.colors.primary).toBe(defaultThemeConfig.colors.primary)
    })
  })

  it('ignores a provider colour that is undefined', () => {
    withRottConfig({}, (live, renderProvider) => {
      renderProvider({colors: {primary: undefined}})

      expect(live.themeConfig.colors.primary).toBe(defaultThemeConfig.colors.primary)
    })
  })

  it('adds a colour name the theme does not have', () => {
    withRottConfig({}, (live, renderProvider) => {
      renderProvider({colors: {brandX: '#abcabc'}})

      expect(live.themeConfig.colors.brandX).toBe('#abcabc')
    })
  })
})
