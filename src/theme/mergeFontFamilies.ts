type FontFamilies = Record<string, string>

/** Layers font maps per key; a later layer's defined value wins, undefined never overrides. */
export function mergeFontFamilies(
  base: FontFamilies | undefined,
  override: FontFamilies | undefined
): FontFamilies {
  const result: FontFamilies = {...base}
  for (const [key, value] of Object.entries(override ?? {})) {
    if (value !== undefined) result[key] = value
  }

  return result
}
