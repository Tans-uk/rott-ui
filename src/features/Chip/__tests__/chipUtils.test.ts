import {themeConfig} from '../../../providers'
import {resolveTone} from '../../../utils/resolveTone'
import {formatChipCount, getChipColors} from '../utils'

describe('getChipColors', () => {
  let warn: jest.SpyInstance

  beforeEach(() => {
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    warn.mockRestore()
  })

  it('unselected uses white, neutral border and grey text for every appearance', () => {
    for (const appearance of ['outline', 'soft', 'solid'] as const) {
      expect(getChipColors({appearance, tone: 'primary', selected: false})).toEqual({
        background: 'rgba(255, 255, 255, 1)',
        border: 'rgba(34, 63, 70, 0.15)',
        text: 'rgba(34, 63, 70, 1)',
      })
    }
  })

  it('selected outline: tone background, accent border, tone foreground', () => {
    expect(getChipColors({appearance: 'outline', tone: 'primary', selected: true})).toEqual({
      background: resolveTone('primary').background,
      border: 'rgba(0, 169, 206, 1)',
      text: resolveTone('primary').foreground,
    })
  })

  it('selected soft: border equals background', () => {
    for (const tone of ['primary', 'danger', 'neutral'] as const) {
      const soft = resolveTone(tone)
      expect(getChipColors({appearance: 'soft', tone, selected: true})).toEqual({
        background: soft.background,
        border: soft.background,
        text: soft.foreground,
      })
    }
  })

  it('selected solid: solid slots', () => {
    for (const tone of ['primary', 'danger', 'neutral'] as const) {
      const solid = resolveTone(tone, 'solid')
      expect(getChipColors({appearance: 'solid', tone, selected: true})).toEqual({
        background: solid.background,
        border: solid.background,
        text: solid.foreground,
      })
    }
  })

  it('falls back to the library defaults when the app theme lacks a colour', () => {
    // The app theme may share the default colour object, so swap it instead of deleting keys.
    const original = themeConfig.colors
    const {white: _w, 'neutral-alpha-200': _n, 'grey-900': _g, ...rest} = original as any
    themeConfig.colors = rest
    try {
      expect(getChipColors({appearance: 'outline', tone: 'primary', selected: false})).toEqual({
        background: 'rgba(255, 255, 255, 1)',
        border: 'rgba(34, 63, 70, 0.15)',
        text: 'rgba(34, 63, 70, 1)',
      })
    } finally {
      themeConfig.colors = original
    }
  })

  it('unknown tone renders as neutral', () => {
    for (const appearance of ['outline', 'soft', 'solid'] as const) {
      expect(getChipColors({appearance, tone: 'nope' as any, selected: true})).toEqual(
        getChipColors({appearance, tone: 'neutral', selected: true})
      )
    }
  })
})

describe('formatChipCount', () => {
  it.each([
    [undefined, undefined, null],
    [0, undefined, '0'],
    [99, undefined, '99'],
    [100, undefined, '99+'],
    [10, 9, '9+'],
    [NaN, undefined, null],
    [Infinity, undefined, null],
    [-3, undefined, '0'],
    [4.7, undefined, '4'],
    [5, 0, '5'],
    [500, -1, '99+'],
    [500, NaN, '99+'],
  ])('formatChipCount(%p, %p) → %p', (count, max, out) =>
    expect(formatChipCount(count, max)).toBe(out)
  )
})
