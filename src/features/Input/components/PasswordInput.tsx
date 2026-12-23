import React, {useRef, useState, type FC} from 'react'

import {
  Platform,
  StyleSheet,
  TextInput,
  type NativeSyntheticEvent,
  type TextInputSelectionChangeEventData,
} from 'react-native'

import {useRottContext} from '../../../hooks'
import {formatMessage} from '../../../libs'
import type {PasswordInputProps} from '../models'
import {InputStyles} from '../styles'
import {fieldAccessibleName} from '../utils/fieldAccessibleName'
import {InputField} from './InputField'

export const PasswordInput: FC<PasswordInputProps> = ({
  fontSize,
  onChangeText,
  secureTextEntry = true,
  theme,
  disabled,
  size,
  value,
  numericOnly = false,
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

  const inputRef = useRef<any>(null)
  const [isSecure, setIsSecure] = useState(secureTextEntry)

  const handleTextChange = (inputText: string) => {
    onChangeText?.(numericOnly ? inputText.replace(/[^0-9]/g, '') : inputText)
  }

  const handleSelectionChange = ({
    nativeEvent: {selection},
  }: NativeSyntheticEvent<TextInputSelectionChangeEventData>) => {
    if (Platform.OS === 'android') {
      const {start, end} = selection
      if (start !== end && inputRef.current) {
        inputRef.current.setNativeProps({selection: {start: 0, end: 0}})
      }
    }
  }

  // Built-in eye toggle: the behaviour is fixed, the appearance can be overridden via rightIcon.
  const eyeIcon = {
    name: (isSecure ? 'eye-disable' : 'eye') as any,
    variant: (theme === 'dark' ? 'white' : !value ? 'grey-200' : 'grey-900') as any,
    width: 24,
    height: 24,
    ...rightIcon,
    accessibilityLabel:
      rightIcon?.accessibilityLabel ??
      formatMessage(isSecure ? 'A11Y.SHOW_PASSWORD' : 'A11Y.HIDE_PASSWORD'),
    onPress: () => setIsSecure((prev) => !prev),
  }

  return (
    <InputField theme={theme} size={size} leftIcon={leftIcon} rightIcon={eyeIcon}>
      <TextInput
        testID='input-test-id'
        ref={inputRef}
        editable={!disabled}
        placeholder='*******'
        style={StyleSheet.flatten([InputStyles({fontSize, theme, size}).defaultTextInputStyle])}
        keyboardType={numericOnly ? 'number-pad' : 'default'}
        autoCapitalize='none'
        autoCorrect={false}
        secureTextEntry={isSecure}
        onChangeText={handleTextChange}
        value={value}
        contextMenuHidden={true}
        onSelectionChange={handleSelectionChange}
        {...props}
        accessibilityLabel={fieldAccessibleName('password', props)}
      />
    </InputField>
  )
}
