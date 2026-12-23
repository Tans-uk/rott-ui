import React, {useCallback, type FC} from 'react'

import {Platform, StyleSheet, TextInput, useWindowDimensions} from 'react-native'

import type {DefaultInputProps} from '../models'
import {InputStyles} from '../styles'
import {fieldAccessibleName} from '../utils/fieldAccessibleName'
import {multilineMetrics} from '../utils/multilineMetrics'
import {InputField} from './InputField'

export const DefaultInput: FC<DefaultInputProps> = ({
  label,
  placeholder,
  fontSize,
  theme,
  disabled,
  size,
  leftIcon,
  rightIcon,
  keyboard = 'default',
  style,
  onChangeText,
  name: _name,
  errorMessage: _errorMessage,
  border: _border,
  touched: _touched,
  renderSeparator: _renderSeparator,
  ...allProps
}) => {
  const {fontScale: systemFontScale} = useWindowDimensions()
  const multiline = !!allProps.multiline
  // A consumer style replaces the kit style, so the text-area handling below, which only
  // makes sense together with that style, is skipped.
  const textArea = multiline && style == null
  const {rows, numberOfLines, maxHeight: _maxHeight, ...multilineProps} = allProps
  // A text area grows past its row count, so React Native's own cap on the lines
  // (numberOfLines, rows) must not reach the native input.
  const props = textArea ? multilineProps : allProps
  const handleChangeText = useCallback(
    (value: string) => {
      if (keyboard === 'default') {
        // Defaut Input Max Karakter Verilmemis ise
        if (!props?.maxLength) {
          onChangeText?.(value)

          return
        }

        // Defaut Input Max Karakter Verilmis Ise
        onChangeText?.(value.length > props?.maxLength ? value.slice(0, props?.maxLength) : value)

        return
      } else if (keyboard === 'alphanumeric') {
        const formattedValue = value.replace(
          multiline ? /[^a-zA-ZğüşıöçĞÜŞİÖÇ0-9 .\n]/g : /[^a-zA-ZğüşıöçĞÜŞİÖÇ0-9 .]/g,
          ''
        )
        // Alphanumeric Input Max Karakter Verilmemis ise
        if (!props?.maxLength) {
          onChangeText?.(formattedValue)

          return
        }

        // Alphanumeric Input Max Karakter Verilmis Ise
        onChangeText?.(
          formattedValue.length > props?.maxLength
            ? formattedValue.slice(0, props?.maxLength)
            : formattedValue
        )
      }
    },
    [props?.maxLength, onChangeText, keyboard, multiline]
  )

  const {allowFontScaling, maxFontSizeMultiplier} = allProps
  const fontScale =
    allowFontScaling === false
      ? 1
      : typeof maxFontSizeMultiplier === 'number' && maxFontSizeMultiplier >= 1
        ? Math.min(systemFontScale, maxFontSizeMultiplier)
        : systemFontScale
  const multilineStyleProps = textArea
    ? {
        multiline,
        rows: rows ?? numberOfLines,
        fontScale,
        maxHeight: allProps.maxHeight,
        textAlignVertical: allProps.textAlignVertical,
      }
    : undefined

  const textInput = (
    <TextInput
      testID='default-input-test-id'
      editable={!disabled}
      keyboardType='default'
      autoCapitalize='none'
      placeholder={placeholder ?? (typeof label === 'string' ? label : undefined)}
      style={
        style ??
        StyleSheet.flatten([
          InputStyles({
            fontSize,
            theme,
            size,
            includeBorderRadius: true,
            ...multilineStyleProps,
          }).defaultTextInputStyle,
        ])
      }
      onChangeText={handleChangeText}
      {...props}
      accessibilityLabel={fieldAccessibleName('default', {label, placeholder, ...props})}
    />
  )

  if (!leftIcon && !rightIcon) return textInput

  // Android centres the text itself for textAlignVertical 'center', so the icons follow it;
  // iOS ignores that prop and the text stays on the first line.
  const textCentredByPlatform = Platform.OS === 'android' && allProps.textAlignVertical === 'center'

  return (
    <InputField
      theme={theme}
      size={size}
      leftIcon={leftIcon}
      rightIcon={rightIcon}
      iconCenterY={
        multilineStyleProps && !textCentredByPlatform
          ? multilineMetrics({fontSize, size, fontScale}).firstLineCenter
          : undefined
      }>
      {textInput}
    </InputField>
  )
}
