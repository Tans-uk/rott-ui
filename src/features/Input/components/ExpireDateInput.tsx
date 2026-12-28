import React, {type FC} from 'react'

import {StyleSheet} from 'react-native'

import {useRottContext} from '../../../hooks'
import {formatMessage} from '../../../libs'
import type {ExpireDateInputProps} from '../models'
import {InputStyles} from '../styles'
import {fieldAccessibleName} from '../utils/fieldAccessibleName'
import {type Mask} from '../utils/mask'
import {InputField} from './InputField'
import {MaskedField} from './MaskedField'
import {useMaskedValue} from './useMaskedValue'

const EXPIRE_DATE_MASK: Mask = [/\d/, /\d/, '/', /\d/, /\d/]

export const ExpireDateInput: FC<ExpireDateInputProps> = ({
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
  // Re-renders on a runtime language change; formatMessage below is not a hook.
  useRottContext()
  const [shown, keep] = useMaskedValue(value)

  //TODO: formatMMYY refactor edilebilir mi?
  const formatMMYY = (inputText: string) => {
    //Numerik karakter filtresi
    inputText = inputText.replace(/[^0-9]/g, '')

    const regexPattern = /^(\d{2})(\d{2})$/
    const matchFormatValidation = inputText.match(regexPattern)

    if (!matchFormatValidation) {
      if (inputText.length === 2) return parseInt(inputText, 10) > 12 ? '12' : inputText

      return inputText
    }

    const month = matchFormatValidation[1]
    const year = matchFormatValidation[2]
    if (!month || !year) return ''

    const currentYear = new Date().getFullYear() % 100
    const formattedMonth = parseInt(month, 10) > 12 ? '12' : month
    const formattedYear = parseInt(year, 10) < currentYear ? currentYear : year

    return `${formattedMonth}${formattedYear}`
  }

  const field = (
    <MaskedField
      editable={!disabled}
      mask={EXPIRE_DATE_MASK}
      placeholder={formatMessage('EXPIRE.DATE.PLACEHOLDER')}
      keyboardType='number-pad'
      onChangeUnmasked={(unmasked) => {
        const mmyy = formatMMYY(unmasked)
        keep(mmyy)
        onChangeText?.(mmyy)
      }}
      style={StyleSheet.flatten([InputStyles({fontSize, theme, size}).defaultTextInputStyle])}
      value={shown}
      {...props}
      accessibilityLabel={fieldAccessibleName('expireDate', props)}
    />
  )

  if (!leftIcon && !rightIcon) return field

  return (
    <InputField theme={theme} size={size} leftIcon={leftIcon} rightIcon={rightIcon}>
      {field}
    </InputField>
  )
}
