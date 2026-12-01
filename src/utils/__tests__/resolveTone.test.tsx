import React from 'react'

import {RottProvider} from '../../providers'
import {defaultThemeConfig} from '../../providers/defaultThemeConfig'
import {isColorLiteral, resolveTone, resolveToneAccent} from '../resolveTone'

import {renderAsync} from '@testing-library/react-native'

// The global providers mock swaps themeConfig for a static copy; this file needs the live one.
jest.unmock('../../providers')
// The global theme mock ignores rott.config; resolution needs the real merge.
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})

const WHITE = defaultThemeConfig.colors.white

describe('resolveTone', () => {
  let warn: jest.SpyInstance

  beforeEach(() => {
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    warn.mockRestore()
    ;(global as any).__DEV__ = true
  })

  it('resolves each built-in tone soft and solid with the default palette', () => {
    const colors = defaultThemeConfig.colors as Record<string, string>
    expect(resolveTone('success')).toEqual({background: '#D1FAE5', foreground: '#065F46'})
    expect(resolveTone('danger', 'solid')).toEqual({background: '#B91C1C', foreground: WHITE})

    for (const tone of ['primary', 'success', 'warning', 'danger', 'info'] as const) {
      expect(resolveTone(tone)).toEqual({
        background: colors[`${tone}-100`],
        foreground: colors[`${tone}-800`],
      })
      expect(resolveTone(tone, 'solid')).toEqual({
        background: colors[`${tone}-700`],
        foreground: WHITE,
      })
    }
    expect(resolveTone('neutral')).toEqual({
      background: colors['grey-100'],
      foreground: colors['grey-900'],
    })
    expect(resolveTone('neutral', 'solid')).toEqual({
      background: colors['grey-200'],
      foreground: colors['grey-900'],
    })
    expect(warn).not.toHaveBeenCalled()
  })

  it('follows a repointed slot', async () => {
    await renderAsync(<RottProvider config={{tones: {danger: {solidBackground: 'danger-800'}}}} />)

    expect(resolveTone('danger', 'solid').background).toBe('#991B1B')
  })

  it('passes literal colours through', async () => {
    await renderAsync(
      <RottProvider
        config={{
          tones: {
            lit: {
              background: '#FFF7D6',
              foreground: 'rgba(1, 2, 3, 0.5)',
              solidBackground: 'hsl(10, 50%, 50%)',
            },
          },
        }}
      />
    )

    expect(resolveTone('lit' as any)).toEqual({
      background: '#FFF7D6',
      foreground: 'rgba(1, 2, 3, 0.5)',
    })
    expect(resolveTone('lit' as any, 'solid').background).toBe('hsl(10, 50%, 50%)')
    expect(warn).not.toHaveBeenCalled()
  })

  // rott.config colours replace the defaults, so these tests mock rott.config in an isolated
  // module registry.
  const withRottConfigColors = (
    edit: (colors: Record<string, string>) => void,
    run: (isolated: typeof import('../resolveTone')) => void
  ) => {
    jest.isolateModules(() => {
      jest.doMock(
        'rott.config',
        () => {
          const colors = {
            ...jest.requireActual('../../providers/defaultThemeConfig').defaultThemeConfig.colors,
          }
          ;(global as any).__editRottColors(colors)

          return {config: {colors}}
        },
        {virtual: true}
      )
      ;(global as any).__editRottColors = edit
      run(require('../resolveTone'))
    })
    delete (global as any).__editRottColors
  }

  it('uses a changed colour value', () => {
    withRottConfigColors(
      (colors) => {
        colors['success-100'] = '#E6FFF4'
      },
      (isolated) => {
        expect(isolated.resolveTone('success').background).toBe('#E6FFF4')
      }
    )
  })

  it('falls back silently to the built-in literal when a convention colour is missing', () => {
    withRottConfigColors(
      (colors) => {
        delete colors['success-700']
      },
      (isolated) => {
        expect(isolated.resolveTone('success', 'solid').background).toBe('#047857')
        expect(isolated.resolveTone('success', 'solid').background).toBe('#047857')
        expect(warn).not.toHaveBeenCalled()
      }
    )
  })

  it('falls back silently when the palette lacks white and success-700', () => {
    withRottConfigColors(
      (colors) => {
        delete colors.white
        delete colors['success-700']
      },
      (isolated) => {
        const solid = isolated.resolveTone('success', 'solid')
        expect(solid.background).toBe('#047857')
        expect(solid.foreground).toMatch(/^#/)
        expect(warn).not.toHaveBeenCalled()
      }
    )
  })

  it('treats inherited object keys as unknown tones', () => {
    expect(resolveTone('constructor' as any)).toEqual(resolveTone('neutral'))
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toContain('constructor')
  })

  it('bounds the warning cache and logs one suppression message', () => {
    jest.isolateModules(() => {
      jest.doMock('rott.config', () => ({config: {}}), {virtual: true})
      const isolated = require('../resolveTone')
      for (let i = 0; i < 60; i++) {
        isolated.resolveTone(`unknown-${i}`)
      }
    })
    expect(warn.mock.calls.length).toBeLessThanOrEqual(51)
    expect(warn.mock.calls[warn.mock.calls.length - 1][0]).toBe(
      '[rott-ui] Further tone warnings suppressed.'
    )
  })

  it.each(['rgb(foo)', 'rgb(25,5)', 'hsl(120)', 'rgb(255 247 214)'])(
    'warns once and falls back for the loose literal %s',
    async (value) => {
      const tone = `loose-${value.replace(/\W/g, '')}`
      await renderAsync(<RottProvider config={{tones: {[tone]: {background: value}}}} />)

      expect(resolveTone(tone as any).background).toBe(resolveTone('neutral').background)
      expect(warn).toHaveBeenCalledTimes(1)
    }
  )

  it('treats a misspelt colour name as missing', async () => {
    await renderAsync(<RottProvider config={{tones: {success: {background: 'sucess-100'}}}} />)

    expect(resolveTone('success').background).toBe('#D1FAE5')
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toContain('sucess-100')
  })

  it('returns a trimmed literal when the slot value has surrounding whitespace', async () => {
    await renderAsync(<RottProvider config={{tones: {vip: {background: '#FFF7D6 '}}}} />)

    expect(resolveTone('vip').background).toBe('#FFF7D6')
  })

  it('fills a partial custom tone from neutral', async () => {
    await renderAsync(<RottProvider config={{tones: {vip: {background: '#FFF7D6'}}}} />)

    expect(resolveTone('vip').background).toBe('#FFF7D6')
    expect(resolveTone('vip').foreground).toBe(resolveTone('neutral').foreground)
    expect(resolveTone('vip', 'solid')).toEqual(resolveTone('neutral', 'solid'))
  })

  it('does not use a colour named like an unknown tone', () =>
    expect(resolveToneAccent('grey-900' as any)).toBe(resolveToneAccent('neutral')))

  it('resolves an unknown tone as neutral', () => {
    expect(resolveTone('nope' as any)).toEqual(resolveTone('neutral'))
    expect(resolveTone('nope' as any)).toEqual(resolveTone('neutral'))
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toContain('nope')
  })

  it('does not warn outside __DEV__', async () => {
    ;(global as any).__DEV__ = false
    await renderAsync(<RottProvider config={{tones: {info: {background: 'infoo-100'}}}} />)

    expect(resolveTone('info').background).toBe(
      (defaultThemeConfig.colors as Record<string, string>)['info-100']
    )
    expect(warn).not.toHaveBeenCalled()
  })
})

describe('resolveToneAccent', () => {
  beforeEach(() => {
    jest.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('uses the colour named like the tone', () =>
    expect(resolveToneAccent('primary')).toBe('rgba(0, 169, 206, 1)'))

  it('falls back to solidBackground when no colour has the tone name', () =>
    expect(resolveToneAccent('neutral')).toBe(resolveTone('neutral', 'solid').background))

  it('resolves an unknown tone as neutral', () =>
    expect(resolveToneAccent('nope' as any)).toBe(resolveTone('neutral', 'solid').background))

  it('uses the colour named like a configured tone as its accent', async () => {
    await renderAsync(<RottProvider config={{tones: {'grey-800': {solidBackground: '#123456'}}}} />)

    expect(resolveToneAccent('grey-800' as any)).toBe(defaultThemeConfig.colors['grey-800'])
    expect(resolveToneAccent('grey-800' as any)).not.toBe('#123456')
  })
})

describe('isColorLiteral', () => {
  it.each([
    '#abc',
    '#abcd',
    '#aabbcc',
    '#aabbccdd',
    'rgb(1,2,3)',
    'rgba(1, 2, 3, 0.5)',
    'hsl(1, 2%, 3%)',
    'hsla(1, 2%, 3%, 1)',
    'transparent',
  ])('accepts %s', (value) => expect(isColorLiteral(value)).toBe(true))
  it.each([
    'sucess-700',
    '#ab',
    '#abcde',
    'red',
    '',
    'rgb(foo)',
    'rgb(25,5)',
    'hsl(120)',
    'rgb(255 247 214)',
  ])('rejects %s', (value) => expect(isColorLiteral(value)).toBe(false))
})
