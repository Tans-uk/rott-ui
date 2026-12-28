import React, {useEffect, useLayoutEffect, useRef, useState, type FC} from 'react'

import {AccessibilityInfo, StyleSheet, TextInput} from 'react-native'

import {useRottContext} from '../../../hooks'
import {formatMessage} from '../../../libs'
import {themeConfig} from '../../../providers'
import type {PhoneInputProps} from '../models'
import {InputStyles} from '../styles'
import {fieldAccessibleName} from '../utils/fieldAccessibleName'
import {formatWithMask, type Mask} from '../utils/mask'
import {pickPhoneNumber} from '../utils/pickPhoneNumber'
import {InputField} from './InputField'
import {isForeignEdit, nextPhoneDigits, phoneDigits, pickedPhoneDigits} from './phoneDigits'
import {useMaskedCaret} from './useMaskedCaret'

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

/** Why the field took no number, as the key of the text that says so. */
export type PhoneMessage = 'INPUT.PHONE.NOT_TURKISH' | 'INPUT.PHONE.CONTACTS_UNAVAILABLE'

interface PhoneInputFieldProps extends PhoneInputProps {
  /** Called with the message to show under the field, or with null when it has to go. */
  onMessage: (message: PhoneMessage | null) => void
}

/** What the field does with the picker's answer. */
interface PickAnswer {
  picked: (number: string | null) => void
  failed: () => void
}

/**
 * The phone field. Input uses it directly and draws the message in its error row; the exported
 * PhoneInput wraps it and draws the message under it.
 */
export const PhoneInputField: FC<PhoneInputFieldProps> = ({
  onMessage,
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
  const [noteEdit, selectionProps, knownChange] = useMaskedCaret(shown, PHONE_MASK, props)

  // The message is about the text it was shown for. This also covers a value the app changes. React
  // runs the effect again when it shows a tree that was hidden; the text is the same one then.
  const messageFor = useRef(shown)
  useLayoutEffect(() => {
    if (messageFor.current !== shown) onMessage(null)
    messageFor.current = shown
  }, [shown])

  /** Shows the message and reads it out behind what the screen reader is saying. */
  const refuse = (message: PhoneMessage) => {
    onMessage(message)
    AccessibilityInfo.announceForAccessibilityWithOptions(formatMessage(message), {queue: true})
  }

  const take = (local: string) => {
    onMessage(null)
    if (!isControlled) {
      setInnerDigits(local)
      before.current = display(local)
    }
    onChangeText?.(local ? '0' + local : '')
  }

  const handleTextChange = (text: string) => {
    const change = knownChange(before.current, text)
    const isRefused = isForeignEdit(before.current, text, change)
    noteEdit(before.current, text, isRefused)

    if (isRefused) refuse('INPUT.PHONE.NOT_TURKISH')
    else take(nextPhoneDigits(before.current, text, change))
  }

  // The picker answers later: the field as it was rendered last takes the answer, and nobody does
  // once the field is gone. Hiding a tree, as Suspense does, cleans up layout effects but not the
  // others, and a hidden field still wants its number.
  const answer = useRef<PickAnswer>(undefined)
  useLayoutEffect(() => {
    answer.current = {
      picked: (number) => {
        if (number === null) return

        const local = pickedPhoneDigits(number)
        if (local) take(local)
        else refuse('INPUT.PHONE.NOT_TURKISH')
      },
      failed: () => refuse('INPUT.PHONE.CONTACTS_UNAVAILABLE'),
    }
  })
  useEffect(
    () => () => {
      answer.current = undefined
    },
    []
  )

  const openContacts = () => {
    onMessage(null)
    pickPhoneNumber().then(
      (number) => {
        try {
          answer.current?.picked(number)
        } catch (error) {
          // The app's onChangeText threw. Outside the promise its error is reported like one that
          // is thrown while typing, and not as an unhandled rejection.
          setTimeout(() => {
            throw error
          })
        }
      },
      () => answer.current?.failed()
    )
  }

  const contactIcon = selectContacts
    ? {
        name: 'phone-book' as any,
        color: themeConfig.colors['grey-200'],
        ...rightIcon,
        accessibilityLabel:
          rightIcon?.accessibilityLabel ?? formatMessage('A11Y.CHOOSE_FROM_CONTACTS'),
        disabled: disabled || rightIcon?.disabled,
        onPress: openContacts,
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
