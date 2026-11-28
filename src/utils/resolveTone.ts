import type {BuiltInTone, ToneSlots} from '../models/tone.type'
import {themeConfig} from '../providers'
import {toneFallbacks} from '../providers/toneFallbacks'
import type {TThemeTone} from '../theme/theme'

declare const __DEV__: boolean

type ToneAppearance = 'soft' | 'solid'
type ResolvedTone = {background: string; foreground: string}

const LITERAL_COLOR =
  /^(#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|(rgb|rgba|hsl|hsla)\(.+\)|transparent)$/i

/** True for hex, rgb()/rgba(), hsl()/hsla() and `transparent`; names and typos are not literals. */
export function isColorLiteral(value: string): boolean {
  return LITERAL_COLOR.test(value.trim())
}

const warned = new Set<string>()

function warnOnce(key: string, message: string) {
  if (typeof __DEV__ !== 'undefined' && __DEV__ && !warned.has(key)) {
    warned.add(key)
    console.warn(`[rott-ui] ${message}`)
  }
}

const isBuiltIn = (tone: string): tone is BuiltInTone =>
  Object.prototype.hasOwnProperty.call(toneFallbacks, tone)

/** A theme colour name resolves to its colour, a valid literal passes through, anything else is undefined. */
function resolveColor(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined
  }
  const colors = themeConfig.colors as Record<string, string>
  if (Object.prototype.hasOwnProperty.call(colors, value)) {
    return colors[value]
  }

  const trimmed = value.trim()

  return isColorLiteral(trimmed) ? trimmed : undefined
}

function resolveSlot(tone: string, slot: keyof ToneSlots): string {
  const raw = themeConfig.tones?.[tone]?.[slot]
  const resolved = resolveColor(raw)
  if (resolved !== undefined) {
    return resolved
  }
  // An unset slot is a deliberate partial tone; a set but unresolvable value is a mistake.
  if (raw !== undefined) {
    warnOnce(
      `${tone}.${slot}`,
      `Tone "${tone}" slot "${slot}" value "${String(raw)}" is not a theme colour or a valid colour literal; using the fallback.`
    )
  }

  return isBuiltIn(tone) ? toneFallbacks[tone][slot] : resolveSlot('neutral', slot)
}

/**
 * Resolves a tone to concrete colours at render time. Slot values may be theme colour names or
 * colour literals; unresolvable values fall back to the built-in literal (built-in tones) or to
 * the neutral tone (custom tones). Unknown tones resolve as neutral.
 */
export function resolveTone(
  tone: TThemeTone = 'neutral',
  appearance: ToneAppearance = 'soft'
): ResolvedTone {
  let name: string = tone
  if (!isBuiltIn(name) && !themeConfig.tones?.[name]) {
    warnOnce(name, `Unknown tone "${name}"; using "neutral".`)
    name = 'neutral'
  }

  return appearance === 'solid'
    ? {
        background: resolveSlot(name, 'solidBackground'),
        foreground: resolveSlot(name, 'solidForeground'),
      }
    : {background: resolveSlot(name, 'background'), foreground: resolveSlot(name, 'foreground')}
}
