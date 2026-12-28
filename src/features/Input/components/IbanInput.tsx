import React, {type FC} from 'react'

import {StyleSheet, type GestureResponderEvent} from 'react-native'

import {useRottContext} from '../../../hooks'
import {formatMessage} from '../../../libs'
import type {IbanInputProps} from '../models'
import {InputStyles} from '../styles'
import {fieldAccessibleName} from '../utils/fieldAccessibleName'
import {type Mask} from '../utils/mask'
import {InputField} from './InputField'
import {MaskedField} from './MaskedField'
import {useMaskedValue} from './useMaskedValue'

const IBAN_MASK: Mask = [
  'TR',
  /\d/,
  /\d/,
  ' ',
  /[\d*]/,
  /[\d*]/,
  /[\d*]/,
  /[\d*]/,
  ' ',
  /[\d*]/,
  /[\d*]/,
  /[\d*]/,
  /[\d*]/,
  ' ',
  /[\d*]/,
  /[\d*]/,
  /[\d*]/,
  /[\d*]/,
  ' ',
  /[\d*]/,
  /[\d*]/,
  /[\d*]/,
  /[\d*]/,
  ' ',
  /[\d*]/,
  /[\d*]/,
  /\d/,
  /\d/,
  ' ',
  /\d/,
  /\d/,
]

export const IbanInput: FC<IbanInputProps> = ({
  fontSize = 'md',
  onChangeText,
  theme,
  disabled,
  size,
  value,
  leftIcon,
  rightIcon,
  name: _name,
  errorMessage: _errorMessage,
  border: _border,
  touched: _touched,
  renderSeparator: _renderSeparator,
  ...props
}) => {
  // Re-renders on a runtime language change; formatMessage below is not a hook.
  useRottContext()

  const [shown, keep] = useMaskedValue(value)
  const clearIconVisible = shown !== 'TR' && !shown.isEmpty()

  const handleTextChange = (inputText: string) => {
    const isValue = inputText === '' ? '' : 'TR' + inputText.replace(/[^0-9]/g, '')
    keep(isValue)
    onChangeText?.(isValue)
  }

  // The QR icon does only what the app gives it to do. Without an onPress there is nothing to press
  // and nothing to name, so InputField draws it as decoration.
  const iconIsPressable = clearIconVisible || !!rightIcon?.onPress
  const trailingIcon = {
    name: (clearIconVisible ? 'remove-circle' : 'qr-iban') as any,
    variant: 'grey-200' as any,
    noStroke: clearIconVisible,
    ...rightIcon,
    ...(iconIsPressable && {
      accessibilityLabel:
        rightIcon?.accessibilityLabel ??
        formatMessage(clearIconVisible ? 'COMMON.CLEAR' : 'A11Y.SCAN_QR'),
      disabled: (clearIconVisible && disabled) || rightIcon?.disabled,
      onPress: (event: GestureResponderEvent) => {
        if (clearIconVisible) handleTextChange('TR')
        else rightIcon?.onPress?.(event)
      },
    }),
  }

  return (
    <InputField theme={theme} size={size} leftIcon={leftIcon} rightIcon={trailingIcon}>
      <MaskedField
        editable={!disabled}
        testID='iban-input-test-id'
        mask={IBAN_MASK}
        placeholder='TR00 0000 0000 0000 0000 0000 00'
        keyboardType='number-pad'
        maxLength={34}
        onChangeUnmasked={(unmasked) => {
          if (unmasked.length === 0) handleTextChange('TR')
          else if (unmasked.length <= 32) handleTextChange(unmasked)
        }}
        onFocus={() => shown === '' && handleTextChange('TR')}
        style={StyleSheet.flatten([InputStyles({fontSize, theme, size}).defaultTextInputStyle])}
        numberOfLines={1}
        value={shown}
        {...props}
        accessibilityLabel={fieldAccessibleName('iban', props)}
      />
    </InputField>
  )
}
