/** What an edit did to a text. Internal to the fields; not exported from the package. */
export interface TextChange {
  /** The length of the common start. */
  start: number
  /** The length of the common end. */
  end: number
  /** The part of the text before that is gone. */
  removed: string
  /** The part of the text after that is new. */
  inserted: string
}

/** Finds what changed between two texts: what is left between their common start and common end. */
export const textChange = (before: string, after: string): TextChange => {
  const shorter = Math.min(before.length, after.length)

  let start = 0
  while (start < shorter && before[start] === after[start]) start++

  let end = 0
  while (
    end < shorter - start &&
    before[before.length - 1 - end] === after[after.length - 1 - end]
  ) {
    end++
  }

  return {
    start,
    end,
    removed: before.slice(start, before.length - end),
    inserted: after.slice(start, after.length - end),
  }
}

export interface TextSelection {
  start: number
  end: number
}

export interface ChangeAt {
  /** How many characters in front of the change stay. */
  kept: number
  /** How many characters behind it stay. */
  behind: number
  /** What is new between them. */
  inserted: string
  /** How many characters went and came. */
  size: number
}

/**
 * What one key or paste did at a known selection. Nothing when the texts say it was not that.
 *
 * `textChange` alone cannot say which of several equal characters was typed or deleted.
 */
export const changeAt = (
  before: string,
  after: string,
  {start, end}: TextSelection
): ChangeAt | undefined => {
  // Without a selection, delete takes the character in front of the caret.
  const kept = start === end && after.length < before.length ? start - 1 : start
  const behind = before.length - end
  const fits =
    before !== after &&
    kept >= 0 &&
    behind >= 0 &&
    after.length >= kept + behind &&
    after.startsWith(before.slice(0, kept)) &&
    after.endsWith(before.slice(end))
  if (!fits) return undefined

  const inserted = after.slice(kept, after.length - behind)

  return {kept, behind, inserted, size: end - kept + inserted.length}
}
