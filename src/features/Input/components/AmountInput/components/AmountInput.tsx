import React, {useEffect, useRef, useState, type FC} from 'react'

import {StyleSheet, TextInput} from 'react-native'

import {useRottContext} from '../../../../../hooks'
import {formatMessage} from '../../../../../libs'
import {themeConfig} from '../../../../../providers'
import type {defaultThemeConfig} from '../../../../../providers/defaultThemeConfig'
import {type IconKeys} from '../../../../Icon'
import {Item} from '../../../../Item'
import {Label} from '../../../../Label'
import {InputStyles} from '../../../styles'
import {InputStyleNormalizer} from '../../../utils'
import {fieldAccessibleName} from '../../../utils/fieldAccessibleName'
import {InputField} from '../../InputField'
import type {AmountInputProps, CurrencyType} from '../models'
import {AmountInputStyles} from '../styles'
import {parseAmountValue} from '../utils'

/**
 * Built-in icon keys of the currency glyphs. An icon the app registers under the currency
 * code itself ("TL") takes precedence, as it did when the code was the only key looked up.
 */
const CURRENCY_ICONS: Record<CurrencyType, keyof typeof defaultThemeConfig.icons> = {
  TL: 'tl',
  USD: 'usd',
  EUR: 'euro',
}

/** An empty amount clears the field instead of being shown. */
const isEmptyAmount = (amountValue?: string | null) =>
  !amountValue || amountValue === '0' || amountValue === '0.00'

export const AmountInput: FC<AmountInputProps> = ({
  fontSize,
  onChangeText,
  value,
  theme,
  disabled,
  size,
  currencyType = 'TL',
  leftIcon,
  rightIcon,
  name: _name,
  errorMessage: _errorMessage,
  border: _border,
  touched: _touched,
  renderSeparator: _renderSeparator,
  accessibilityLabel,
  ...props
}) => {
  // Re-renders on a runtime language change; formatMessage below is not a hook.
  useRottContext()

  const amountRef = useRef<TextInput>(null)
  const currencyRef = useRef<TextInput>(null)
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState('')

  // Not memoized: it must report through the current onChangeText, not the first render's.
  const resetInternalStates = () => {
    setAmount('')
    setCurrency('')
    onChangeText?.('0.00')
  }

  const replaceTextWithNumberOrEmpty = (text: string) => {
    const numericOnly = text.replace(/[^0-9]/g, '')

    if (numericOnly === '0') return numericOnly

    return numericOnly.replace(/^0+/, '')
  }

  const amountNormalizer = (text: string) => {
    if (!text) return resetInternalStates()

    const replacedAmount = replaceTextWithNumberOrEmpty(text)
    const reversedText = replacedAmount.split('').reverse().join('') ?? ''
    const dottedText = reversedText?.match(/.{1,3}/g)?.join('.')
    const normalizedText = dottedText?.split('').reverse().join('')

    setAmount(normalizedText ?? '')
  }

  const formatCurrency = (text: string) => {
    return text.replace(/[^0-9]/g, '')
  }

  const handleTextChange = (inputTextAmount: string, inputTextCurrency: string) => {
    if (!inputTextAmount && !inputTextCurrency) return

    let amountFormat = replaceTextWithNumberOrEmpty(inputTextAmount)
    let currencyFormat = formatCurrency(inputTextCurrency)

    amountFormat = amountFormat.length === 0 ? '0' : amountFormat

    currencyFormat = currencyFormat.length === 0 ? '00' : currencyFormat
    currencyFormat = currencyFormat.length === 1 ? `${currencyFormat}0` : currencyFormat

    if (currencyFormat.length > 2) currencyFormat = currencyFormat.substring(0, 2)

    onChangeText?.(`${amountFormat}.${currencyFormat}`)
  }

  const placeholderColorNormalizer =
    theme === 'dark'
      ? themeConfig.colors.white
      : (!amount && !currency) ||
          ((amount === '0' || amount === '') && (!currency || currency === '' || currency === '00'))
        ? themeConfig.colors['grey-200']
        : themeConfig.colors['grey-900']

  useEffect(() => {
    if (isEmptyAmount(value)) return

    const initial = parseAmountValue(value)

    setAmount(initial.amount)
    setCurrency(initial.currency)
  }, [])

  // Clearing the value later resets both fields. Mounting with an empty value is not a
  // clear: the field starts blank and reports nothing.
  const previousValue = useRef(value)
  useEffect(() => {
    if (previousValue.current === value) return
    previousValue.current = value

    if (isEmptyAmount(value)) resetInternalStates()
  }, [value])

  useEffect(() => {
    handleTextChange(amount, currency)
  }, [amount, currency])

  const currencyIcon = {
    name: (currencyType && !themeConfig.icons?.[currencyType]
      ? CURRENCY_ICONS[currencyType]
      : currencyType) as IconKeys,
    color: themeConfig.colors['grey-200'],
    ...rightIcon,
  }

  // No placeholder here: the fields show '0' and '00', never one of the app.
  const name = fieldAccessibleName('amount', {label: props.label, accessibilityLabel})
  // An empty name stays empty instead of becoming ", whole part".
  const nameOfPart = (part: 'A11Y.AMOUNT_WHOLE' | 'A11Y.AMOUNT_DECIMAL') =>
    name ? formatMessage(part, {label: name}) : name

  return (
    <Item relative onTouchStart={() => amountRef.current?.focus()} {...props}>
      <InputField theme={theme} size={size} leftIcon={leftIcon} rightIcon={currencyIcon}>
        <Item row>
          <TextInput
            ref={amountRef}
            nativeID='amount-native-id'
            testID='amount-test-id'
            accessibilityLabel={nameOfPart('A11Y.AMOUNT_WHOLE')}
            editable={!disabled}
            placeholder='0'
            maxLength={11}
            value={amount}
            keyboardType='number-pad'
            onChangeText={(text) => amountNormalizer(text)}
            style={StyleSheet.flatten([
              InputStyles({fontSize, theme, size}).defaultTextInputStyle,
              AmountInputStyles().amountInputStyle,
              {
                color: placeholderColorNormalizer,
              },
            ])}
            placeholderTextColor={placeholderColorNormalizer}
          />

          <Item
            justifyContentFlexEnd
            paddingBottom={InputStyleNormalizer({size}).bottomElementPadding}>
            <Label
              fontSize={
                fontSize ??
                InputStyleNormalizer({
                  size,
                }).placeholderSize
              }
              fontWeight='bold'
              color={placeholderColorNormalizer as string}>
              ,
            </Label>
          </Item>

          <TextInput
            ref={currencyRef}
            testID='currency-test-id'
            accessibilityLabel={nameOfPart('A11Y.AMOUNT_DECIMAL')}
            editable={!disabled}
            maxLength={2}
            placeholder='00'
            value={currency}
            keyboardType='number-pad'
            onChangeText={(text) => {
              if (text.isEmpty()) amountRef.current?.focus()
              setCurrency(formatCurrency(text).substring(0, 2))
            }}
            onKeyPress={({nativeEvent}) => {
              if (nativeEvent.key === 'Backspace' && currency.isEmpty()) amountRef.current?.focus()
            }}
            onFocus={() => (currency === '00' ? setCurrency('') : undefined)}
            onBlur={() => (currency.isEmpty() || currency === '0' ? setCurrency('00') : undefined)}
            style={StyleSheet.flatten([
              InputStyles({fontSize, theme, size}).defaultTextInputStyle,
              AmountInputStyles().amountInputStyle,
              {
                color: placeholderColorNormalizer,
              },
            ])}
            placeholderTextColor={placeholderColorNormalizer}
          />
        </Item>
      </InputField>
    </Item>
  )
}
