import React, {type FC} from 'react'

import {TextInput, type TextInputProps} from 'react-native'

import {editMasked, formatWithMask, type Mask} from '../utils/mask'
import {useMaskedCaret} from './useMaskedCaret'

interface MaskedFieldProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  mask: Mask
  /** Shown masked. */
  value: string
  /** Gets the text after a change, without the mask. An app's own `onChange` stays the native event. */
  onChangeUnmasked: (unmasked: string) => void
}

/**
 * A TextInput whose text is always masked. Internal to the fields with a mask; not exported from the
 * package.
 */
export const MaskedField: FC<MaskedFieldProps> = ({mask, value, onChangeUnmasked, ...props}) => {
  // Also what the native field holds before the next change: React Native puts it back after each one.
  const {masked} = formatWithMask(value, mask)
  const [readEdit, selectionProps] = useMaskedCaret(masked, mask, props)

  return (
    <TextInput
      {...props}
      {...selectionProps}
      value={masked}
      onChangeText={(text) =>
        onChangeUnmasked(editMasked(masked, readEdit(masked, text), mask).unmasked)
      }
    />
  )
}
