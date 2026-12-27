import {textChange} from './textChange'

/**
 * The masks of the fields that show separators: credit card, IBAN, expiry date and phone. Internal
 * to them; not exported from the package.
 */

/** Fixed texts and patterns for one character each. */
export type Mask = readonly (string | RegExp)[]

export interface MaskedText {
  /** The text as the field shows it. */
  masked: string
  /** Only the characters the patterns took. */
  unmasked: string
}

/**
 * Lays a text on a mask. Characters no pattern takes are left out, and nothing fixed is added after
 * the last character of the text.
 */
export const formatWithMask = (text: string, mask: Mask): MaskedText => {
  let masked = ''
  let unmasked = ''
  let next = 0

  for (const item of mask) {
    if (next >= text.length) break

    if (typeof item === 'string') {
      masked += item
      // The text may bring the separator along, as a pasted number does.
      if (text[next] === item) next++
      continue
    }

    while (next < text.length && !item.test(text[next]!)) next++
    if (next < text.length) {
      masked += text[next]
      unmasked += text[next]
      next++
    }
  }

  return {masked, unmasked}
}

/** The characters of a text that a pattern of the mask can take. */
export const typedOf = (text: string, mask: Mask) =>
  [...text]
    .filter((character) => mask.some((item) => typeof item !== 'string' && item.test(character)))
    .join('')

/**
 * The mask puts a deleted separator back, so deleting only separators would change nothing. The
 * character in front of them goes too: this takes it out of the text, or out of the start of it.
 */
const withoutDeleted = (before: string, text: string, mask: Mask, part = text) => {
  const {start, removed, inserted} = textChange(before, text)
  if (!removed || inserted || typedOf(removed, mask)) return part

  let last = start - 1
  while (last >= 0 && !typedOf(text[last]!, mask)) last--

  return last < 0 ? part : part.slice(0, last) + part.slice(last + 1)
}

/** The text after an edit, from the masked text shown before it and the text the field has now. */
export const editMasked = (before: string, text: string, mask: Mask): MaskedText =>
  formatWithMask(withoutDeleted(before, text, mask), mask)

/** The typed characters on both sides of the caret, without the fixed ones. */
export interface TypedSides {
  front: string
  behind: string
}

/** What stands on both sides of the caret after an edit that left `behind` characters behind it. */
export const typedSides = (
  before: string,
  text: string,
  behind: number,
  mask: Mask
): TypedSides => {
  const caret = text.length - behind

  return {
    front: formatWithMask(withoutDeleted(before, text, mask, text.slice(0, caret)), mask).unmasked,
    behind: typedOf(text.slice(caret), mask),
  }
}

/**
 * Where the caret belongs in a masked text: directly behind the last typed character in front of it,
 * or in front of the first one. Nothing when the text has neither side any more.
 *
 * The text shown may differ from what the edit gave: the app may refuse or change it, a full field
 * loses its last character, a phone number its country code. One side is enough to find the place.
 */
export const caretPosition = (
  shown: string,
  {front, behind}: TypedSides,
  mask: Mask
): number | undefined => {
  // The place behind each character a pattern takes.
  const places: number[] = []
  let length = 0
  for (const item of mask) {
    length += typeof item === 'string' ? item.length : 1
    if (typeof item !== 'string') places.push(length)
  }

  const typed = places.map((place) => shown[place - 1] ?? '').join('')
  const byFront = typed.startsWith(front) ? front.length : undefined
  const byBehind = typed.endsWith(behind) ? typed.length - behind.length : undefined
  // Both fit when the digits are equal. A text that lost something lost it at its end.
  const isShorter = typed.length < front.length + behind.length
  const count = isShorter ? (byFront ?? byBehind) : (byBehind ?? byFront)

  if (count === undefined) return undefined

  return count > 0 ? places[count - 1] : Math.min(places[0]! - 1, shown.length)
}
