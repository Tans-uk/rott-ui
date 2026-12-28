import {textChange, type TextChange} from '../utils/textChange'

/**
 * The digits of a phone number, read from what was typed or pasted. Internal to PhoneInput; not
 * exported from the package.
 */

/** The ten digits after the fixed 0. */
const DIGITS = 10

/** An edit that puts in fewer digits is typing, also when several fast keys arrive as one edit. */
const PASTED_DIGITS = 7

const digitsOf = (text: string) => text.replace(/\D/g, '')

/**
 * The digits and the + of a country code. Brackets, words and the invisible direction marks that
 * some systems put around a copied number do not hide the code.
 */
const dialled = (text: string) => text.replace(/[^\d+]/g, '')

/** Whether the number starts with + or 00 and the code of another country than Turkey. */
const isForeign = (text: string) => /^(?:\+|00)(?!90)\d/.test(dialled(text))

/**
 * The digits after the fixed 0 never start with another 0: the 0 after the country code is the one
 * the field already shows. A reported `00…` would also read back as the `0090` country code.
 */
const local = (digits: string) => digits.replace(/^0+/, '').slice(0, DIGITS)

/**
 * The digits after the 0 of a number that arrives whole: pasted, autofilled, picked from the
 * contacts or given as `value`. It may start with `+90`, `0090`, `90` (in a text of at least twelve
 * digits), `090` (in front of a whole number; 0900 is an area code) or `0`; that prefix is dropped,
 * and so is any 0 left in front. Spaces, hyphens, brackets and dots are ignored.
 */
export const phoneDigits = (text: string) => {
  const digits = digitsOf(text)
  let rest = digits

  if (dialled(text).startsWith('+90')) rest = digits.slice(2)
  else if (digits.startsWith('0090')) rest = digits.slice(4)
  else if (/^090(?=0?[1-9]\d{9})/.test(digits)) rest = digits.slice(3)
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
 *
 * `change` is what the edit did, when the field knows where it was; otherwise the two texts have to
 * say it. With it a whole number is found wherever it was pasted, also behind the fixed 0 or in
 * front of an equal digit.
 */
export const nextPhoneDigits = (before: string, text: string, change?: TextChange) => {
  const whole = change ? phoneDigits(change.inserted) : ''
  if (whole.length === DIGITS) return whole

  if (!text.startsWith('0(') || !before.startsWith('0(')) return phoneDigits(text)

  const {start, end, removed, inserted} = change ?? textChange(before, text)
  // The digits before the change, without the fixed 0 at the start.
  const head = digitsOf(before.slice(0, start)).slice(1)
  const tail = digitsOf(before.slice(before.length - end))

  if (inserted) {
    const pasted = phoneDigits(inserted)
    if (pasted.length === DIGITS) return pasted

    const digits = (head + digitsOf(inserted) + tail).replace(/^0+/, '')

    // An overflow reveals the country code: more than ten digits that start with 90 are a 90 typed
    // or pasted in front of the number. Ten or fewer digits are never read again.
    return local(digits.length > DIGITS && digits.startsWith('90') ? digits.slice(2) : digits)
  }

  // Deleting only a bracket or a space deletes the digit in front of it.
  if (removed && !digitsOf(removed)) return local(head.slice(0, -1) + tail)

  return local(head + tail)
}

/** The ten digits after the 0 of a picked number, or null when it is not a Turkish one. */
export const pickedPhoneDigits = (text: string): string | null => {
  // A pause and an extension follow a comma or a semicolon.
  const number = dialled(text.replace(/[,;].*/s, ''))
  if (isForeign(number)) return null

  const digits = digitsOf(number.replace(/^(?:(?:\+|00)90|0?90(?=\d{10}))/, '')).replace(/^0+/, '')

  return digits.length === DIGITS ? digits : null
}

const isForeignNumber = (piece: string) =>
  digitsOf(piece).length >= PASTED_DIGITS && isForeign(piece)

/**
 * Whether the edit put a number with a foreign country code into the field. `change` is what the
 * edit did, when the field knows where it was; otherwise the texts have to say it.
 */
export const isForeignEdit = (before: string, text: string, change?: TextChange): boolean => {
  if (change) return isForeignNumber(change.inserted)

  const {removed, inserted} = textChange(before, text)
  if (isForeignNumber(inserted)) return true

  // A number pasted over the shown one may share its first 0 and its last digits with it, so the
  // piece alone does not show all of it. One digit is a key, such as a 0 typed over the bracket.
  return !!removed && digitsOf(inserted).length > 1 && isForeignNumber(text)
}
