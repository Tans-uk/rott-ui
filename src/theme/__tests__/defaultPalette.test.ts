import {contrast} from '../../__tests__/utils/contrast'
import {defaultThemeConfig} from '../../providers/defaultThemeConfig'
import {toneFallbacks} from '../../providers/toneFallbacks'
import {colorFromVariant, textcolorFromVariant} from '../../utils/colorFromVariant'

/** Reduces '#RRGGBB' and 'rgba(r, g, b, 1)' to one comparable 'r,g,b' form. */
function normalise(color: string): string {
  const hex = color.match(/^#([0-9a-f]{6})$/i)
  if (hex) {
    const n = parseInt(hex[1] ?? '0', 16)

    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(',')
  }
  const rgb = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (rgb) return `${rgb[1]},${rgb[2]},${rgb[3]}`
  throw new Error(`Unparseable colour: ${color}`)
}

const colors: Record<string, string> = defaultThemeConfig.colors
const resolve = (name: string): string => colors[name] ?? name

const SOLID_VARIANTS = ['primary', 'secondary', 'danger', 'success', 'warning', 'info', 'mint']

describe('default palette', () => {
  it.each(SOLID_VARIANTS)('%s carries readable text', (variant) => {
    expect(
      contrast(colorFromVariant(variant as any), textcolorFromVariant(variant as any) as string)
    ).toBeGreaterThanOrEqual(4.5)
  })

  it('uses dark text on secondary and warning, white on info', () => {
    expect(textcolorFromVariant('secondary')).toBe(colors['grey-900'])
    expect(textcolorFromVariant('warning')).toBe(colors['grey-900'])
    expect(textcolorFromVariant('info')).toBe(colors.white)
  })

  it('keeps outline variants in their own colour', () => {
    expect(textcolorFromVariant('primary-outline')).toBe(colors.primary)
    expect(textcolorFromVariant('secondary-outline')).toBe(colors.secondary)
    expect(textcolorFromVariant('danger-outline')).toBe(colors.danger)
  })

  it('uses the Rottweiler coat colours', () => {
    expect(colors.primary).toBe('rgba(163, 60, 8, 1)')
    expect(colors['grey-900']).toBe('rgba(31, 25, 21, 1)')
    expect(colors['grey-100']).toBe('rgba(243, 238, 231, 1)')
    expect(colors['neutral-alpha-100']).toBe('rgba(31, 25, 21, 0.10)')
  })

  it('keeps the tone fallbacks equal to the resolved default tones', () => {
    for (const [name, slots] of Object.entries(defaultThemeConfig.tones)) {
      const fallback = toneFallbacks[name as keyof typeof toneFallbacks]
      const resolved = {
        background: resolve(slots.background),
        foreground: resolve(slots.foreground),
        solidBackground: resolve(slots.solidBackground),
        solidForeground: resolve(slots.solidForeground),
      }
      for (const slot of Object.keys(resolved) as (keyof typeof resolved)[]) {
        expect([name, slot, normalise(fallback[slot])]).toEqual([
          name,
          slot,
          normalise(resolved[slot]),
        ])
      }
    }
  })
})
