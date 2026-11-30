import React, {useEffect, useRef, useState, type FC} from 'react'

import {AccessibilityInfo, StyleSheet, Text, TextInput, View} from 'react-native'

import {themeConfig} from '../../../providers'
import {colorFromVariant} from '../../../utils'
import type {OtpCellAlign, OtpInputProps} from '../models'
import {normalizeOtpLength, sanitizeOtp} from '../utils/sanitizeOtp'

import {useIntl} from 'react-intl'

import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'

const DEFAULT_CELL_HEIGHT = 52
const MIN_CELL_WIDTH = 44
const DEFAULT_CELL_GAP = 8
const DEFAULT_CELL_RADIUS = 8
const CURSOR_HALF_PERIOD = 500
const MASK_CHARACTER = '●'

const ALIGNMENT: Record<OtpCellAlign, 'flex-start' | 'center' | 'flex-end'> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  cell: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: {
    fontFamily: 'Markpro-Medium',
    fontSize: 22,
  },
  cursor: {
    position: 'absolute',
    width: 2,
    height: 24,
    borderRadius: 1,
  },
  field: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.02,
    fontSize: 1,
    color: 'transparent',
  },
})

export const OtpInput: FC<OtpInputProps> = ({
  length: lengthProp,
  characters = 'numeric',
  value,
  defaultValue,
  onChangeText,
  onComplete,
  blurOnComplete = false,
  hasError = false,
  errorMessage,
  disabled,
  editable,
  secureTextEntry,
  placeholder,
  label,
  placeholderTextColor,
  theme = 'light',
  testID,
  cellWidth,
  cellHeight,
  cellGap,
  cellRadius,
  cellAlign = 'center',
  cellVariant = 'neutral-alpha-200',
  focusedVariant = 'primary',
  errorVariant = 'danger',
  onFocus,
  onBlur,
  // Not applicable to the cell layout; kept off the hidden field. Sizing comes from the cell props.
  size: _size,
  leftIcon: _leftIcon,
  rightIcon: _rightIcon,
  maxLength: _maxLength,
  name: _name,
  type: _type,
  border: _border,
  touched: _touched,
  renderSeparator: _renderSeparator,
  isLoading: _isLoading,
  ...fieldProps
}) => {
  const length = normalizeOtpLength(lengthProp)
  const isControlled = value !== undefined
  const intl = useIntl()
  // The consumer's messages may not carry the otp keys; fall back to English without logging.
  const hasMessage = (key: string) => key in (intl.messages ?? {})
  const defaultLabel = hasMessage('INPUT.OTP_LABEL')
    ? intl.formatMessage({id: 'INPUT.OTP_LABEL'})
    : 'Verification code'
  const [innerValue, setInnerValue] = useState(() =>
    sanitizeOtp(defaultValue ?? '', length, characters)
  )
  const currentValue = sanitizeOtp(isControlled ? value : innerValue, length, characters)
  const [focused, setFocused] = useState(false)
  // null until the system setting is read, so the cursor never animates against reduce motion.
  const [reduceMotion, setReduceMotion] = useState<boolean | null>(null)
  // Typing echo is only a leak while a screen reader speaks it, so the field stays non-secure
  // otherwise and keeps working with autofill.
  const [screenReader, setScreenReader] = useState(false)
  const inputRef = useRef<TextInput>(null)
  // The value the last change left behind. Two changes can arrive before a re-render, so the
  // render closure's value is not enough to tell whether the code was already complete.
  const lastValue = useRef(currentValue)
  useEffect(() => {
    lastValue.current = currentValue
  }, [currentValue])

  const isEditable = !disabled && editable !== false
  const showError = hasError || (errorMessage !== undefined && errorMessage !== '')
  const showFocus = focused && isEditable
  const isComplete = currentValue.length >= length
  const activeIndex = Math.min(currentValue.length, length - 1)
  const progressText = hasMessage('INPUT.OTP_PROGRESS')
    ? intl.formatMessage({id: 'INPUT.OTP_PROGRESS'}, {entered: currentValue.length, length})
    : `${currentValue.length} of ${length} entered`

  useEffect(() => {
    let active = true
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((enabled) => {
        if (active) setReduceMotion(enabled)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!secureTextEntry) return undefined
    let active = true
    AccessibilityInfo.isScreenReaderEnabled()
      .catch(() => false)
      .then((enabled) => {
        if (active) setScreenReader(enabled)
      })
    const subscription = AccessibilityInfo.addEventListener('screenReaderChanged', setScreenReader)

    return () => {
      active = false
      subscription?.remove()
    }
  }, [secureTextEntry])

  const cursorOpacity = useSharedValue(1)
  useEffect(() => {
    if (showFocus && reduceMotion === false) {
      // Fades out and back in (reverse), so one blink takes two half periods.
      cursorOpacity.value = withRepeat(withTiming(0, {duration: CURSOR_HALF_PERIOD}), -1, true)
    } else {
      // Assigning a plain number also stops a running animation.
      cursorOpacity.value = 1
    }
  }, [showFocus, reduceMotion])
  const cursorStyle = useAnimatedStyle(() => ({opacity: cursorOpacity.value}))

  // A tap can move the native caret without changing the controlled selection prop, so React
  // Native never re-applies it. Push any other selection back to the end of the code.
  const handleSelectionChange = (event: {
    nativeEvent: {selection: {start: number; end: number}}
  }) => {
    const {start, end} = event.nativeEvent.selection
    const caretEnd = lastValue.current.length
    if (start !== caretEnd || end !== caretEnd) inputRef.current?.setSelection(caretEnd, caretEnd)
    fieldProps.onSelectionChange?.(event as any)
  }

  const handleChangeText = (text: string) => {
    const next = sanitizeOtp(text, length, characters)
    const previous = lastValue.current
    lastValue.current = next
    if (!isControlled) setInnerValue(next)
    onChangeText?.(next)
    if (previous.length < length && next.length === length) {
      onComplete?.(next)
      if (blurOnComplete) inputRef.current?.blur()
    }
  }

  const borderVariant = (index: number) => {
    if (showError) return errorVariant
    if (showFocus && index === activeIndex) return focusedVariant

    return cellVariant
  }

  const labelText = typeof label === 'object' ? label?.text : label
  const textColor = theme === 'light' ? themeConfig.colors['grey-900'] : themeConfig.colors.white
  const backgroundColor =
    theme === 'light' ? themeConfig.colors.white : themeConfig.colors['grey-800']
  const placeholderColor = placeholderTextColor ?? themeConfig.colors['grey-500']
  const stretch = cellWidth === undefined

  const cellStyle = {
    height: cellHeight ?? DEFAULT_CELL_HEIGHT,
    borderRadius: cellRadius ?? DEFAULT_CELL_RADIUS,
    backgroundColor,
    ...(stretch ? {flex: 1, minWidth: MIN_CELL_WIDTH} : {width: cellWidth}),
  }

  const cells = []
  for (let i = 0; i < length; i++) {
    const character = currentValue[i]
    const isActive = showFocus && !isComplete && i === activeIndex
    let content = placeholder?.charAt(0) ?? ''
    if (character !== undefined) content = secureTextEntry ? MASK_CHARACTER : character
    cells.push(
      <View
        key={i}
        testID={`otp-input-cell-${i}`}
        importantForAccessibility='no-hide-descendants'
        accessibilityElementsHidden
        style={[styles.cell, cellStyle, {borderColor: colorFromVariant(borderVariant(i))}]}>
        <Text
          style={[
            styles.cellText,
            {color: character === undefined ? placeholderColor : textColor},
          ]}>
          {content}
        </Text>
        {isActive && (
          <Animated.View
            testID='otp-input-cursor-test-id'
            style={[styles.cursor, {backgroundColor: textColor}, cursorStyle]}
          />
        )}
      </View>
    )
  }

  return (
    <View>
      <View
        testID='otp-input-row-test-id'
        importantForAccessibility='no-hide-descendants'
        accessibilityElementsHidden
        style={[
          styles.row,
          {gap: cellGap ?? DEFAULT_CELL_GAP, justifyContent: ALIGNMENT[cellAlign]},
        ]}>
        {cells}
      </View>
      <TextInput
        {...fieldProps}
        ref={inputRef}
        testID={testID ?? 'otp-input-test-id'}
        value={currentValue}
        onChangeText={handleChangeText}
        onFocus={(event) => {
          setFocused(true)
          onFocus?.(event)
        }}
        onBlur={(event) => {
          setFocused(false)
          onBlur?.(event)
        }}
        editable={isEditable}
        textContentType='oneTimeCode'
        autoComplete='sms-otp'
        keyboardType={characters === 'numeric' ? 'number-pad' : 'default'}
        autoCapitalize={characters === 'numeric' ? fieldProps.autoCapitalize : 'characters'}
        autoCorrect={characters === 'numeric' ? fieldProps.autoCorrect : false}
        caretHidden
        // Taps and edits always act on the end of the code.
        selection={{start: currentValue.length, end: currentValue.length}}
        onSelectionChange={handleSelectionChange}
        placeholder={undefined}
        secureTextEntry={!!secureTextEntry && screenReader}
        accessibilityLabel={labelText || defaultLabel}
        accessibilityValue={{text: progressText}}
        selectionColor='transparent'
        style={styles.field}
      />
    </View>
  )
}
