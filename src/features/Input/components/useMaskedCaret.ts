import {useLayoutEffect, useRef, useState} from 'react'

import {type TextInputProps, type TextInputSelectionChangeEvent} from 'react-native'

import {caretPosition, typedSides, type Mask} from '../utils/mask'
import {changeAt, charactersBehind, type TextChange, type TextSelection} from '../utils/textChange'

interface Edit {
  /** The text the native field holds after the edit. */
  text: string
  /** Where the caret belongs in the text shown, if anywhere. */
  placeIn: (shown: string) => number | undefined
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
 * Keeps the caret where the person edits a masked field.
 *
 * When the text of a field is rewritten, the native field keeps the caret's distance from the end
 * (iOS) or its share of the length (Android). Separators move at the same time, so in the middle of
 * a text the caret would end up on the wrong side of a digit. The right place is sent as `selection`
 * in the render that rewrites the text, and let go of as soon as the native field reports a
 * selection, so that the person can move the caret.
 *
 * The digits a field reports come from the text shown and the text the native field has now, through
 * `editMasked` or `nextPhoneDigits`. What is known about the caret never adds to them. It only says
 * which part of the new text was put in, where the two texts allow more than one answer. React
 * Native does not say when a rewritten text has arrived, so keys faster than one round trip to
 * JavaScript are read against a text the native field does not have yet: two such deletions can take
 * a neighbouring digit, and digits typed like that in the middle can leave the caret off.
 *
 * Returns a function that is told about each edit, as the text before it and the text the native
 * field has now, and the props for the TextInput. An app's own `selection` wins. The third one says
 * what an edit did at the known selection, or nothing when none is known or it does not fit the two
 * texts. It has to be asked before the edit is told.
 *
 * A field that refuses an edit says so: the text before it comes back, and the caret goes to where
 * it was, behind what was selected.
 */
export const useMaskedCaret = (
  shown: string,
  mask: Mask,
  {selection, onSelectionChange}: SelectionProps
): readonly [
  noteEdit: (before: string, text: string, isRefused?: boolean) => void,
  props: SelectionProps,
  knownChange: (before: string, text: string) => TextChange | undefined,
] => {
  // Only an edit that needs a caret of its own is kept, so typing at the end renders nothing extra.
  const [edit, setEdit] = useState<Edit>()
  const [placed, setPlaced] = useState<{edit: Edit; shown: string}>()
  const native = useRef<NativeSelection>(undefined)

  if (edit && placed?.edit !== edit) setPlaced({edit, shown})
  // The text changed again without an edit: that is the app's doing, and not a place to keep.
  else if (edit && placed?.shown !== shown) setEdit(undefined)

  // A field that already holds the text has its caret in the right place.
  const caret = edit && edit.text !== shown ? edit.placeIn(shown) : undefined

  useLayoutEffect(() => {
    if (caret !== undefined) native.current = {start: caret, end: caret, text: shown}
  }, [edit, caret, shown])

  const knownChange = (before: string, text: string) => {
    const known = selectionIn(before, native.current)

    return known && changeAt(before, text, known)
  }

  const noteEdit = (before: string, text: string, isRefused = false) => {
    // Nothing when the edit does not fit what is known: a guess would only move the caret away.
    const behind = charactersBehind(before, text, selectionIn(before, native.current))

    // Where the caret is now, until the native field says so itself.
    const place = text.length - (behind ?? 0)
    native.current = {start: place, end: place, text}

    // At the end of the text the native field puts the caret right.
    if (!behind) {
      setEdit(undefined)
    } else if (isRefused) {
      const kept = before.length - behind
      setEdit({text, placeIn: (current) => (current === before ? kept : undefined)})
    } else {
      const sides = typedSides(before, text, behind, mask)
      setEdit({text, placeIn: (current) => caretPosition(current, sides, mask)})
    }
  }

  const handleSelectionChange = (event: TextInputSelectionChangeEvent) => {
    // iOS names the text: the one shown, or the one of the last edit until a caret was sent for it.
    const {selection: reported, text} = event.nativeEvent as typeof event.nativeEvent & {
      text?: string
    }
    // Android first collapses a selection that is typed over; only its end decides the place.
    const known = native.current
    const isCollapsed =
      text === undefined &&
      known !== undefined &&
      known.start < known.end &&
      reported.start === known.end &&
      reported.end === known.end
    if (!isCollapsed && (text === undefined || text === shown || text === known?.text)) {
      native.current = {...reported, text}
    }

    // An edit from the same batch has not been rendered yet; its caret still has to be sent.
    if (edit) setEdit((current) => (current === edit ? undefined : current))
    onSelectionChange?.(event)
  }

  return [
    noteEdit,
    {
      selection: selection ?? (caret === undefined ? undefined : {start: caret, end: caret}),
      onSelectionChange: handleSelectionChange,
    },
    knownChange,
  ]
}
