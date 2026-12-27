import {useLayoutEffect, useRef, useState} from 'react'

import {type TextInputProps, type TextInputSelectionChangeEvent} from 'react-native'

import {caretPosition, typedOf, typedSides, type Mask, type TypedSides} from '../utils/mask'
import {changeAt, textChange, type TextSelection} from '../utils/textChange'

interface Edit {
  /** The text the field showed before the edit. */
  before: string
  /** The text the native field holds after it, and how many characters are behind the caret there. */
  text: string
  behind: number
  /** Nothing when the edit was at the end of the text, where React Native puts the caret right. */
  sides?: TypedSides
}

/** The selection of the native field and, where it is known, the text it belongs to. */
interface NativeSelection extends TextSelection {
  text?: string
}

type SelectionProps = Pick<TextInputProps, 'selection' | 'onSelectionChange'>

/**
 * The selection in the text shown before an edit. Android reports every change of its numbers. iOS
 * reports none for a text that JavaScript rewrites; there the distance from the end stays the same.
 */
const selectionIn = (before: string, selection: NativeSelection | undefined) => {
  if (selection?.text === undefined) return selection
  const moved = before.length - selection.text.length

  return {start: selection.start + moved, end: selection.end + moved}
}

/**
 * A key can come before the native field has the text that answers the last one. It is then a change
 * of the text the last key left. This does the same to the text that is shown: `text` is the text
 * after it, `behind` the characters behind the caret. Nothing when it is not such a key.
 */
const repeatedOn = (before: string, text: string, last: Edit | undefined, mask: Mask) => {
  // The same text before both: the last edit has not been answered at all, or was refused.
  if (!last || last.before === before) return undefined
  const caret = last.text.length - last.behind
  const key = changeAt(last.text, text, {start: caret, end: caret})
  if (!key) return undefined

  const place =
    (last.sides && caretPosition(before, last.sides, mask)) ??
    Math.max(0, before.length - last.behind)
  const deleted = caret - key.kept

  return {
    text: before.slice(0, Math.max(0, place - deleted)) + key.inserted + before.slice(place),
    behind: before.length - place,
    key,
  }
}

/**
 * Keeps the caret where the person edits a masked field.
 *
 * When the text of a field is rewritten, the native field keeps the caret's distance from the end
 * (iOS) or its share of the length (Android). Separators move at the same time, so in the middle of
 * a text the caret would end up on the wrong side of a digit. The right place is sent as `selection`
 * in the render that rewrites the text, and let go of as soon as the native field reports a
 * selection, so that the person can move the caret.
 *
 * Returns a function and the props for the TextInput; an app's own `selection` wins. The function
 * takes each change, as the text before it and the text the native field has now, and returns the
 * text to read the change from.
 */
export const useMaskedCaret = (
  shown: string,
  mask: Mask,
  {selection, onSelectionChange}: SelectionProps
): readonly [(before: string, text: string) => string, SelectionProps] => {
  // Only an edit that needs a caret of its own is kept, so typing at the end renders nothing extra.
  const [edit, setEdit] = useState<Edit>()
  const [placed, setPlaced] = useState<{edit: Edit; shown: string}>()
  const lastEdit = useRef<Edit>(undefined)
  const native = useRef<NativeSelection>(undefined)

  if (edit && placed?.edit !== edit) setPlaced({edit, shown})
  // The text changed again without an edit: that is the app's doing, and not a place to keep.
  else if (edit && placed?.shown !== shown) setEdit(undefined)

  // A field that already holds the text has its caret in the right place.
  const caret =
    edit?.sides && edit.text !== shown ? caretPosition(shown, edit.sides, mask) : undefined

  useLayoutEffect(() => {
    if (caret !== undefined) native.current = {start: caret, end: caret, text: shown}
  }, [edit, caret, shown])

  const readEdit = (before: string, text: string) => {
    const known = selectionIn(before, native.current)
    const key = known && changeAt(before, text, known)
    let repeated = repeatedOn(before, text, lastEdit.current, mask)
    // Both can fit: a key in the one text can look like a paste into the other, or like a separator
    // typed there. The text shown counts unless it needs one of these.
    if (key && repeated && key.size <= repeated.key.size) {
      const isSeparator = key.inserted !== '' && typedOf(key.inserted, mask) === ''
      if (!isSeparator) repeated = undefined
    }

    const change = repeated?.text ?? text
    const behind = repeated?.behind ?? key?.behind ?? textChange(before, text).end
    const sides = behind > 0 ? typedSides(before, change, behind, mask) : undefined
    const next = {before, text, behind: repeated?.key.behind ?? behind, sides}

    lastEdit.current = next
    setEdit(sides && next)

    return change
  }

  const handleSelectionChange = (event: TextInputSelectionChangeEvent) => {
    // iOS names the text. One that is not shown is about to be rewritten, or was already.
    const {selection: reported, text} = event.nativeEvent as typeof event.nativeEvent & {
      text?: string
    }
    if (text === undefined || text === shown) native.current = {...reported, text}

    // An edit from the same batch has not been rendered yet; its caret still has to be sent.
    if (edit) setEdit((current) => (current === edit ? undefined : current))
    onSelectionChange?.(event)
  }

  return [
    readEdit,
    {
      selection: selection ?? (caret === undefined ? undefined : {start: caret, end: caret}),
      onSelectionChange: handleSelectionChange,
    },
  ]
}
