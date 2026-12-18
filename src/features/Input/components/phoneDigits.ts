/**
 * The digits of a phone number, read from what was typed or pasted. Internal to PhoneInput; not
 * exported from the package.
 */

/** The ten digits after the fixed 0. */
const DIGITS = 10

const digitsOf = (text: string) => text.replace(/\D/g, '')

/**
 * The digits after the fixed 0 never start with another 0: the 0 after the country code is the one
 * the field already shows. A reported `00…` would also read back as the `0090` country code.
 */
const local = (digits: string) => digits.replace(/^0+/, '').slice(0, DIGITS)

/**
 * The digits after the 0 of a number that arrives whole: pasted, autofilled, picked from the
 * contacts or given as `value`. It may start with `+90`, `0090`, `90` (when twelve digits follow
 * from it) or `0`; that prefix is dropped, and so is any 0 left in front. Spaces, hyphens,
 * brackets and dots are ignored.
 */
export const phoneDigits = (text: string) => {
  const digits = digitsOf(text)
  let rest = digits

  if (/^\s*\+/.test(text) && digits.startsWith('90')) rest = digits.slice(2)
  else if (digits.startsWith('0090')) rest = digits.slice(4)
  else if (digits.length >= 12 && digits.startsWith('90')) rest = digits.slice(2)

  return local(rest)
}

/**
 * The digits after a change, from the text the field showed before it and the text it has now.
 *
 * A text that no longer starts with the field's own `0(` was put in whole (an empty field, or
 * one whose text was all selected), so its country code is dropped once, here. Otherwise the
 * change is an edit of the shown number: typed or deleted digits count one by one, and only a
 * whole number pasted into it replaces it. More than ten digits that start with 90 lose the 90
 * (a country code typed by hand). A 0 that ends up in front is dropped, so a value
 * the field reports reads back, through phoneDigits, as the same digits.
 */
export const nextPhoneDigits = (before: string, text: string) => {
  if (!text.startsWith('0(') || !before.startsWith('0(')) return phoneDigits(text)

  let start = 0
  while (start < before.length && start < text.length && before[start] === text[start]) start++
  let end = 0
  while (
    end < before.length - start &&
    end < text.length - start &&
    before[before.length - 1 - end] === text[text.length - 1 - end]
  ) {
    end++
  }

  const inserted = text.slice(start, text.length - end)
  const removed = before.slice(start, before.length - end)
  // The digits before the change, without the fixed 0 at the start.
  const head = digitsOf(before.slice(0, start)).slice(1)
  const tail = digitsOf(before.slice(before.length - end))

  if (inserted) {
    const pasted = phoneDigits(inserted)
    if (pasted.length === DIGITS) return pasted

    const digits = head + digitsOf(inserted) + tail

    // An overflow reveals the country code: more than ten digits that start with 90 are a 90 typed
    // by hand in front of the number. Ten or fewer digits are never read again.
    return local(digits.length > DIGITS && digits.startsWith('90') ? digits.slice(2) : digits)
  }

  // Deleting only a bracket or a space deletes the digit in front of it.
  if (removed && !digitsOf(removed)) return local(head.slice(0, -1) + tail)

  return local(head + tail)
}
