import React, {useRef, useState, type FC} from 'react'

import {PermissionsAndroid, Platform, StyleSheet, TextInput} from 'react-native'

import {useRottContext} from '../../../hooks'
import {formatMessage} from '../../../libs'
import {themeConfig} from '../../../providers'
import type {PhoneInputProps} from '../models'
import {InputStyles} from '../styles'
import {fieldAccessibleName} from '../utils/fieldAccessibleName'
import {formatWithMask, type Mask} from '../utils/mask'
import {InputField} from './InputField'
import {nextPhoneDigits, phoneDigits} from './phoneDigits'
import {useMaskedCaret} from './useMaskedCaret'

import {selectContactPhone} from 'react-native-select-contact'

const PHONE_MASK: Mask = [
  '0',
  '(',
  /\d/,
  /\d/,
  /\d/,
  ')',
  ' ',
  /\d/,
  /\d/,
  /\d/,
  ' ',
  /\d/,
  /\d/,
  ' ',
  /\d/,
  /\d/,
]

/** What the field shows for these digits: nothing, or the 0 and the mask. */
const display = (local: string) => (local ? formatWithMask('0' + local, PHONE_MASK).masked : '')

export const PhoneInput: FC<PhoneInputProps> = ({
  fontSize,
  onChangeText,
  theme,
  disabled,
  size,
  selectContacts = true,
  maxLength = 16,
  leftIcon,
  rightIcon,
  value,
  defaultValue,
  name: _name,
  errorMessage: _errorMessage,
  border: _border,
  touched: _touched,
  renderSeparator: _renderSeparator,
  ...props
}) => {
  // Re-renders on a runtime language change; formatMessage below is not a hook.
  useRottContext()

  // Controlled when the caller passes a value; otherwise the field keeps its own digits.
  const isControlled = value !== undefined
  const [innerDigits, setInnerDigits] = useState(() => phoneDigits(defaultValue ?? ''))
  const [wasControlled, setWasControlled] = useState(isControlled)

  // A value that goes back to undefined is a reset, as in EmailInput: the field starts empty
  // instead of showing digits it kept before it became controlled.
  if (wasControlled !== isControlled) {
    setWasControlled(isControlled)
    if (!isControlled) setInnerDigits('')
  }
  const shown = display(isControlled ? phoneDigits(value) : innerDigits)

  // The text the native field holds before the next change. React Native puts a controlled
  // field's value back after every change, so that is what was rendered last. An uncontrolled
  // field's changes may come before the re-render, so each change moves it on.
  const before = useRef(shown)
  before.current = shown
  const [noteEdit, selectionProps] = useMaskedCaret(shown, PHONE_MASK, props)

  const report = (local: string) => {
    if (!isControlled) {
      setInnerDigits(local)
      before.current = display(local)
    }
    onChangeText?.(local ? '0' + local : '')
  }

  const handleTextChange = (text: string) => {
    noteEdit(before.current, text)
    report(nextPhoneDigits(before.current, text))
  }

  const getPhoneNumberPermissionRequest = async () => {
    try {
      const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_CONTACTS)

      if (granted === PermissionsAndroid.RESULTS.GRANTED) await getPhoneNumberFromContact()
    } catch (err) {
      console.error(err)
    }
  }

  const getPhoneNumberFromContact = async () => {
    const selection = await selectContactPhone().catch(() => null)
    const picked = phoneDigits(selection?.selectedPhone?.number ?? '')

    // A pick that failed, was cancelled or has no digits keeps what the user typed.
    if (picked) report(picked)
  }

  const contactIcon = selectContacts
    ? {
        name: 'phone-book' as any,
        color: themeConfig.colors['grey-200'],
        ...rightIcon,
        accessibilityLabel:
          rightIcon?.accessibilityLabel ?? formatMessage('A11Y.CHOOSE_FROM_CONTACTS'),
        onPress: () => {
          if (Platform.OS === 'android') getPhoneNumberPermissionRequest()
          else getPhoneNumberFromContact()
        },
      }
    : rightIcon

  return (
    <InputField theme={theme} size={size} leftIcon={leftIcon} rightIcon={contactIcon}>
      <TextInput
        testID='phone-input-test-id'
        editable={!disabled}
        // The field keeps the text to 16 characters. A native limit of 16 would cut a pasted
        // "+90 532 123 45 67" (17) before the field sees it, so only a smaller limit is passed on.
        maxLength={maxLength < PHONE_MASK.length ? maxLength : undefined}
        placeholder='0(XXX) XXX XX XX'
        keyboardType='number-pad'
        style={StyleSheet.flatten([InputStyles({fontSize, theme, size}).defaultTextInputStyle])}
        {...props}
        accessibilityLabel={fieldAccessibleName('phone', props)}
        value={shown}
        onChangeText={handleTextChange}
        {...selectionProps}
      />
    </InputField>
  )
}
