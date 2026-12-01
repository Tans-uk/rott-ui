import type {BuiltInTone, ToneSlots} from '../models/tone.type'
import {themeConfig} from '../providers'
import {defaultThemeConfig} from '../providers/defaultThemeConfig'
import {toneFallbacks} from '../providers/toneFallbacks'
import type {TThemeTone} from '../theme/theme'

declare const __DEV__: boolean

type ToneAppearance = 'soft' | 'solid'
type ResolvedTone = {background: string; foreground: string}

const NUM = String.raw`[+-]?(?:\d+\.?\d*|\.\d+)`
const NUM_OR_PCT = `${NUM}%?`
const LITERAL_COLOR = new RegExp(
  '^(?:' +
    '#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})' +
    `|rgba?\\(\\s*${NUM_OR_PCT}\\s*,\\s*${NUM_OR_PCT}\\s*,\\s*${NUM_OR_PCT}\\s*(?:,\\s*${NUM_OR_PCT}\\s*)?\\)` +
    `|hsla?\\(\\s*${NUM}(?:deg)?\\s*,\\s*${NUM}%\\s*,\\s*${NUM}%\\s*(?:,\\s*${NUM_OR_PCT}\\s*)?\\)` +
    '|transparent)$',
  'i'
)

/** True for hex, rgb()/rgba(), hsl()/hsla() and `transparent`; names and typos are not literals. */
export function isColorLiteral(value: string): boolean {
  return LITERAL_COLOR.test(value.trim())
}

const MAX_WARNINGS = 50
const warned = new Set<string>()

function warnOnce(key: string, message: string) {
  if (typeof __DEV__ === 'undefined' || !__DEV__ || warned.has(key)) {
    return
  }
  if (warned.size >= MAX_WARNINGS) {
    // Bounds the cache when tone names come from data; the marker key keeps this to one log.
    if (!warned.has('')) {
      warned.add('')
      console.warn('[rott-ui] Further tone warnings suppressed.')
    }

    return
  }
  warned.add(key)
  console.warn(`[rott-ui] ${message}`)
}

const hasOwn = (object: object, key: string) => Object.prototype.hasOwnProperty.call(object, key)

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
  const tones = themeConfig.tones
  const raw = tones && hasOwn(tones, tone) ? tones[tone]?.[slot] : undefined
  const resolved = resolveColor(raw)
  if (resolved !== undefined) {
    return resolved
  }
  // An unset slot is a deliberate partial tone; a set but unresolvable value is a mistake.
  // A library default the app's palette lacks (white, <tone>-700) falls back silently.
  const defaults = defaultThemeConfig.tones as Record<string, Partial<ToneSlots>>
  const isLibraryDefault = hasOwn(defaults, tone) && raw === defaults[tone]?.[slot]
  if (raw !== undefined && !isLibraryDefault) {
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
  if (!isBuiltIn(name) && !hasOwn(themeConfig.tones ?? {}, name)) {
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

/**
 * The accent colour of a tone: the theme colour named like the tone (`primary` → the primary
 * colour) or, when there is none, the tone's solid background. Unknown tones resolve as neutral.
 */
export function resolveToneAccent(tone: TThemeTone = 'neutral'): string {
  // Only a built-in or configured tone owns its name; an unknown tone renders as neutral.
  const known = isBuiltIn(tone) || hasOwn(themeConfig.tones ?? {}, tone)
  const named = known && hasOwn(themeConfig.colors, tone) ? resolveColor(tone) : undefined

  return named ?? resolveTone(tone, 'solid').background
}
