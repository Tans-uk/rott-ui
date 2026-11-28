import type {ToneSlots} from '../models/tone.type'

type ToneMap = Record<string, Partial<ToneSlots>>

/** Merges tones per tone and per slot; `override` wins. Inputs are not mutated. */
export function mergeTones(base: ToneMap, override?: ToneMap): ToneMap {
  const merged: ToneMap = {}
  for (const name of Object.keys(base)) {
    merged[name] = {...base[name]}
  }
  if (override) {
    for (const name of Object.keys(override)) {
      merged[name] = {...merged[name], ...override[name]}
    }
  }

  return merged
}
