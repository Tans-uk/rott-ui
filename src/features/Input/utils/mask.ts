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

/**
 * The text after an edit, from the masked text shown before it and the text the field has now.
 *
 * The mask puts a deleted separator back, so deleting only separators would change nothing. It
 * deletes the character in front of them instead.
 */
export const editMasked = (before: string, text: string, mask: Mask): MaskedText => {
  const {start, removed, inserted} = textChange(before, text)
  const isTyped = (character: string) =>
    mask.some((item) => typeof item !== 'string' && item.test(character))

  if (!removed || inserted || [...removed].some(isTyped)) return formatWithMask(text, mask)

  let last = start - 1
  while (last >= 0 && !isTyped(text[last]!)) last--

  return formatWithMask(last < 0 ? text : text.slice(0, last) + text.slice(last + 1), mask)
}
