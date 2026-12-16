import {contrast} from '../../__tests__/utils/contrast'
import {defaultThemeConfig} from '../../providers/defaultThemeConfig'
import {toneFallbacks} from '../../providers/toneFallbacks'

const colors: Record<string, string> = defaultThemeConfig.colors
const resolve = (name: string): string => colors[name] ?? name
const tones = Object.entries(defaultThemeConfig.tones)

describe('built-in tone contrast (WCAG AA)', () => {
  it.each(tones)('%s default pairs are at least 4.5:1', (_name, slots) => {
    expect(contrast(resolve(slots.background), resolve(slots.foreground))).toBeGreaterThanOrEqual(
      4.5
    )
    expect(
      contrast(resolve(slots.solidBackground), resolve(slots.solidForeground))
    ).toBeGreaterThanOrEqual(4.5)
  })

  it.each(Object.entries(toneFallbacks))('%s fallback pairs are at least 4.5:1', (_name, slots) => {
    expect(contrast(slots.background, slots.foreground)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(slots.solidBackground, slots.solidForeground)).toBeGreaterThanOrEqual(4.5)
  })
})
