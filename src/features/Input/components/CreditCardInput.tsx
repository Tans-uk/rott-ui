import React, {type FC} from 'react'

import {StyleSheet} from 'react-native'

import type {CreditCardInputProps} from '../models'
import {InputStyles} from '../styles'
import {fieldAccessibleName} from '../utils/fieldAccessibleName'
import {type Mask} from '../utils/mask'
import {InputField} from './InputField'
import {MaskedField} from './MaskedField'
import {useMaskedValue} from './useMaskedValue'

const CARD_MASK: Mask = [
  /\d/,
  /\d/,
  /\d/,
  /\d/,
  '-',
  /\d/,
  /\d/,
  /\d/,
  /\d/,
  '-',
  /\d/,
  /\d/,
  /\d/,
  /\d/,
  '-',
  /\d/,
  /\d/,
  /\d/,
  /\d/,
]

export const CreditCardInput: FC<CreditCardInputProps> = ({
  fontSize,
  onChangeText,
  theme,
  disabled,
  size,
  leftIcon,
  rightIcon,
  value,
  name: _name,
  errorMessage: _errorMessage,
  border: _border,
  touched: _touched,
  renderSeparator: _renderSeparator,
  ...props
}) => {
  const [shown, keep] = useMaskedValue(value)

  const handleOnChangeText = (text: string) => {
    const replacedText = text.replace(/[^0-9]/g, '')
    keep(replacedText)
    onChangeText?.(replacedText)
  }

  const field = (
    <MaskedField
      editable={!disabled}
      mask={CARD_MASK}
      placeholder='****-****-****-****'
      keyboardType='number-pad'
      maxLength={19}
      onChangeUnmasked={handleOnChangeText}
      style={StyleSheet.flatten([InputStyles({fontSize, theme, size}).defaultTextInputStyle])}
      value={shown}
      {...props}
      accessibilityLabel={fieldAccessibleName('creditCard', props)}
    />
  )

  if (!leftIcon && !rightIcon) return field

  return (
    <InputField theme={theme} size={size} leftIcon={leftIcon} rightIcon={rightIcon}>
      {field}
    </InputField>
  )
}
