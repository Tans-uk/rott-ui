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
