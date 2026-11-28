import {defaultThemeConfig} from '../../providers/defaultThemeConfig'
import {toneFallbacks} from '../../providers/toneFallbacks'

function channel(value: number): number {
  const c = value / 255

  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

function parse(color: string): number[] {
  const hex = color.match(/^#([0-9a-f]{6})$/i)
  if (hex) {
    const n = parseInt(hex[1] ?? '0', 16)

    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  }
  const rgba = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (rgba) return [Number(rgba[1]), Number(rgba[2]), Number(rgba[3])]
  throw new Error(`Unparseable color: ${color}`)
}

function luminance(color: string): number {
  const [r = 0, g = 0, b = 0] = parse(color)

  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function contrast(a: string, b: string): number {
  const la = luminance(a)
  const lb = luminance(b)

  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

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
