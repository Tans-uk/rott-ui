import React, {type FC} from 'react'

import {PermissionsAndroid, Platform, StyleSheet} from 'react-native'

import {themeConfig} from '../../../providers'
import type {PhoneInputProps} from '../models'
import {InputStyles} from '../styles'
import {InputField} from './InputField'

import MaskInput, {formatWithMask, type MaskArray} from 'react-native-mask-input'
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

/**
 * The country code at the start of a pasted or autofilled number: `+90` or `0090` (spaces
 * allowed), or `90` when twelve digits follow from it. Typed digits never start like this: after
 * the first one the field shows the mask, which starts with 0.
 */
const countryCode = (text: string) => {
  const international = /^\s*(\+\s*90|0090)\s*/.exec(text)
  if (international) return international[0]
  const digits = text.replace(/\D/g, '')

  return /^\s*90/.test(text) && digits.length >= 12 ? /^\s*90\s*/.exec(text)![0] : ''
}

/**
 * The mask, with the country code of a pasted number as fixed characters in front of it. The mask
 * library matches fixed characters without counting them as digits, so the ten digits stay.
 */
const phoneMask = (text?: string): MaskArray => [...countryCode(text ?? ''), ...PHONE_MASK]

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
  name: _name,
  errorMessage: _errorMessage,
  border: _border,
  touched: _touched,
  renderSeparator: _renderSeparator,
  ...props
}) => {
  const handleTextChange = (unmasked: string) => {
    // A 0 typed or pasted after the country code is not part of the ten digits.
    onChangeText?.('0' + unmasked.replace(/^0/, ''))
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
    selectContactPhone()
      .then((selection) => {
        if (!selection) return null

        let {selectedPhone} = selection

        return handleTextChange(
          formatWithMask({text: selectedPhone?.number ?? '', mask: phoneMask}).unmasked
        )
      })
      .catch(() => handleTextChange(''))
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
      <MaskInput
        testID='phone-input-test-id'
        editable={!disabled}
        mask={phoneMask}
        // The mask keeps the text to 16 characters. A native limit of 16 would cut a pasted
        // "+90 532 123 45 67" (17) before the mask sees it, so only a smaller limit is passed on.
        maxLength={maxLength < PHONE_MASK.length ? maxLength : undefined}
        placeholder='0(XXX) XXX XX XX'
        keyboardType='number-pad'
        onChangeText={(_masked, unmasked) => handleTextChange(unmasked)}
        style={StyleSheet.flatten([InputStyles({fontSize, theme, size}).defaultTextInputStyle])}
        {...props}
      />
    </InputField>
  )
}
