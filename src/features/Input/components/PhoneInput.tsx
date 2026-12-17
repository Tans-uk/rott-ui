import React, {useRef, useState, type FC} from 'react'

import {PermissionsAndroid, Platform, StyleSheet, TextInput} from 'react-native'

import {themeConfig} from '../../../providers'
import type {PhoneInputProps} from '../models'
import {InputStyles} from '../styles'
import {InputField} from './InputField'

import {formatWithMask, type MaskArray} from 'react-native-mask-input'
import {selectContactPhone} from 'react-native-select-contact'

const PHONE_MASK: MaskArray = [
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

/** The ten digits after the fixed 0. */
const DIGITS = 10

const digitsOf = (text: string) => text.replace(/\D/g, '')

/**
 * The digits after the 0 of a number that arrives whole: pasted, autofilled, picked from the
 * contacts or given as `value`. It may start with `+90`, `0090`, `90` (when twelve digits follow
 * from it) or `0`; that prefix is dropped. Spaces, hyphens, brackets and dots are ignored.
 */
export const phoneDigits = (text: string) => {
  const digits = digitsOf(text)
  let local = digits

  if (/^\s*\+/.test(text) && digits.startsWith('90')) local = digits.slice(2)
  else if (digits.startsWith('0090')) local = digits.slice(4)
  else if (digits.length >= 12 && digits.startsWith('90')) local = digits.slice(2)
  else if (digits.startsWith('0')) local = digits.slice(1)

  return local.slice(0, DIGITS)
}

/** What the field shows for these digits: nothing, or the 0 and the mask. */
const display = (local: string) =>
  local ? formatWithMask({text: '0' + local, mask: PHONE_MASK}).masked : ''

/**
 * The digits after a change, from the text the field showed before it and the text it has now.
 *
 * A text that no longer starts with the field's own `0(` was put in whole (an empty field, or
 * one whose text was all selected), so its country code is dropped once, here. Otherwise the
 * change is an edit of the shown number: typed or deleted digits count one by one, and only a
 * whole number pasted into it replaces it.
 */
export const nextPhoneDigits = (before: string, text: string) => {
  if (!text.startsWith('0(') || !before.startsWith('0(')) return phoneDigits(text)

  let start = 0
  while (start < before.length && start < text.length && before[start] === text[start]) start++
  let end = 0
  while (
    end < before.length - start &&
    end < text.length - start &&
    before[before.length - 1 - end] === text[text.length - 1 - end]
  ) {
    end++
  }

  const inserted = text.slice(start, text.length - end)
  const removed = before.slice(start, before.length - end)
  // The digits before the change, without the fixed 0 at the start.
  const head = digitsOf(before.slice(0, start)).slice(1)
  const tail = digitsOf(before.slice(before.length - end))

  if (inserted) {
    const pasted = phoneDigits(inserted)
    if (pasted.length === DIGITS) return pasted

    return (head + digitsOf(inserted) + tail).slice(0, DIGITS)
  }

  // Deleting only a bracket or a space deletes the digit in front of it.
  if (removed && !digitsOf(removed)) return head.slice(0, -1) + tail

  return (head + tail).slice(0, DIGITS)
}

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

  const report = (local: string) => {
    if (!isControlled) {
      setInnerDigits(local)
      before.current = display(local)
    }
    onChangeText?.(local ? '0' + local : '')
  }

  const handleTextChange = (text: string) => report(nextPhoneDigits(before.current, text))

  const getPhoneNumberPermissionRequest = async () => {
    try {
      const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_CONTACTS)

      if (granted === PermissionsAndroid.RESULTS.GRANTED) await getPhoneNumberFromContact()
    } catch (err) {
      console.error(err)
    }
  }

  const getPhoneNumberFromContact = async () => {
    selectContactPhone()
      .then((selection) => {
        if (!selection) return null

        let {selectedPhone} = selection

        return report(phoneDigits(selectedPhone?.number ?? ''))
      })
      .catch(() => report(''))
  }

  const contactIcon = selectContacts
    ? {
        name: 'phone-book' as any,
        color: themeConfig.colors['grey-200'],
        ...rightIcon,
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
        value={shown}
        onChangeText={handleTextChange}
      />
    </InputField>
  )
}
