import React, {type FC} from 'react'

import {StyleSheet, TextInput} from 'react-native'

import {Item} from '../../Item'
import type {CVCInputProps} from '../models'
import {InputStyles} from '../styles'
import {fieldAccessibleName} from '../utils/fieldAccessibleName'
import {CVCInfo} from './CVCInfo'
import {InputField} from './InputField'

interface CVCInputFieldProps extends CVCInputProps {
  /** Set by Input when its label row draws the help. Internal: kept out of the public types. */
  helpInLabelRow?: boolean
}

/**
 * The CVC field. Input uses it directly to say whether its label row draws the help; the
 * exported CVCInput wraps it without that prop.
 */
export const CVCInputField: FC<CVCInputFieldProps> = ({
  fontSize,
  onChangeText,
  theme,
  disabled,
  size,
  leftIcon,
  rightIcon,
  maxLength = 3,
  label,
  helpInLabelRow,
  name: _name,
  errorMessage: _errorMessage,
  border: _border,
  touched: _touched,
  renderSeparator: _renderSeparator,
  ...props
}) => {
  const handleTextChange = (inputText: string) => {
    let text = inputText.replace(/[^0-9]/g, '')
    text = text.length > maxLength ? text.substring(0, maxLength) : text
    onChangeText?.(text)
  }

  const field = (
    <TextInput
      editable={!disabled}
      placeholder='***'
      style={StyleSheet.flatten([InputStyles({fontSize, theme, size}).defaultTextInputStyle])}
      keyboardType='number-pad'
      maxLength={maxLength}
      onChangeText={handleTextChange}
      {...props}
      accessibilityLabel={fieldAccessibleName('cvc', {label, ...props})}
    />
  )

  const input =
    !leftIcon && !rightIcon ? (
      field
    ) : (
      <InputField theme={theme} size={size} leftIcon={leftIcon} rightIcon={rightIcon}>
        {field}
      </InputField>
    )

  // Input says when it draws the help in its label row; otherwise (no label, or this component
  // used on its own) the icon control shows beside the digits.
  if (helpInLabelRow) return input

  return (
    <Item row alignItemsCenter>
      <Item flex={1}>{input}</Item>
      <CVCInfo iconOnly />
    </Item>
  )
}
