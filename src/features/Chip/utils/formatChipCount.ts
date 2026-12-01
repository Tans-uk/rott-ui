const DEFAULT_MAX_COUNT = 99

/** Text for the count badge of a chip; `null` means the count is hidden. */
export function formatChipCount(count: number | undefined, maxCount?: number): string | null {
  if (count === undefined || !Number.isFinite(count)) {
    return null
  }
  const max =
    maxCount !== undefined && Number.isFinite(maxCount) && maxCount >= 1
      ? Math.floor(maxCount)
      : DEFAULT_MAX_COUNT
  const value = Math.max(0, Math.floor(count))

  return value > max ? `${max}+` : String(value)
}
