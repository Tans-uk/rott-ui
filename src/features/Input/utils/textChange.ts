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

/**
 * What one key or paste did at `selection`, the selection in the text before it. Nothing when the
 * texts say that the edit was something else.
 *
 * `textChange` cannot tell a new character from an equal one beside it, so a pasted number may lose
 * its first 0 to the text. This is another true reading of the same two texts, and the right one.
 */
export const changeAt = (
  before: string,
  after: string,
  {start, end}: TextSelection
): TextChange | undefined => {
  // With nothing selected, delete takes the character in front of the caret.
  const kept = start === end && after.length < before.length ? start - 1 : start
  const behind = before.length - end
  const fits =
    kept >= 0 &&
    behind >= 0 &&
    after.length >= kept + behind &&
    after.startsWith(before.slice(0, kept)) &&
    after.endsWith(before.slice(end))

  if (!fits) return undefined

  return {
    start: kept,
    end: behind,
    removed: before.slice(kept, end),
    inserted: after.slice(kept, after.length - behind),
  }
}

/**
 * How many characters are behind the caret after one key or paste at `selection`. Nothing when the
 * edit was something else. Without a selection, the texts alone have to do.
 */
export const charactersBehind = (
  before: string,
  after: string,
  selection?: TextSelection
): number | undefined =>
  selection ? changeAt(before, after, selection)?.end : textChange(before, after).end
