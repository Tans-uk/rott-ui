import {useState} from 'react'

/**
 * The value a masked field shows. MaskedField shows only the value it gets, so without one from
 * the caller it would be empty after every keystroke. Controlled when the caller passes a value;
 * otherwise the field keeps the last text it reported, as if the caller passed it back.
 *
 * A null value counts as no value, as React treats it, so loosely typed form state does not crash.
 *
 * Returns the value to show (always a string) and a function that records each reported text.
 */
export const useMaskedValue = (
  value: string | null | undefined
): readonly [string, (text: string) => void] => {
  const isControlled = value !== undefined && value !== null
  const [innerValue, setInnerValue] = useState('')
  const [wasControlled, setWasControlled] = useState(isControlled)

  // A value that goes back to undefined (or null) is a reset, as in EmailInput: the field starts empty
  // instead of showing the text it kept before it became controlled.
  if (wasControlled !== isControlled) {
    setWasControlled(isControlled)
    if (!isControlled) setInnerValue('')
  }

  const keep = (text: string) => {
    if (!isControlled) setInnerValue(text)
  }

  return [isControlled ? value : innerValue, keep] as const
}
