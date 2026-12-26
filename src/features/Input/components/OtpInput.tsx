import React, {useEffect, useRef, useState, type FC} from 'react'

import {AccessibilityInfo, StyleSheet, Text, TextInput, View} from 'react-native'

import {themeConfig} from '../../../providers'
import {colorFromVariant} from '../../../utils'
import {absoluteFill} from '../../../utils/absoluteFill'
import {resolveFontFamily} from '../../../utils/resolveFontFamily'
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
  cursor: {
    position: 'absolute',
    width: 2,
    height: 24,
    borderRadius: 1,
  },
  field: {
    ...absoluteFill,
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
  // What the cells show as of the latest render. A controlled parent may reject a change, so this
  // can differ from lastValue; it is the only length that is safe to hand to setSelection.
  const displayedValue = useRef(currentValue)
  displayedValue.current = currentValue
  // Set on focus. iOS clears a secure field's text when editing resumes, so the first change
  // after a focus needs a second look while a screen reader keeps the field secure.
  const justFocused = useRef(false)
  // The latest selection the field reported, so a change can tell a paste over a selected range
  // from one at the caret. Cleared after every change.
  const lastSelection = useRef<{start: number; end: number} | null>(null)
  // True once a change in the current tick fired onComplete, so a second change before the tick
  // ends (a re-render may not have happened yet) does not fire a second time.
  const completedInTick = useRef(false)
  useEffect(() => {
    lastValue.current = currentValue
  }, [currentValue])
  // A controlled parent that rejects a change never re-renders, so the effect above would not
  // run. Without deps this re-syncs lastValue to what the parent actually shows, every render.
  useEffect(() => {
    if (isControlled) lastValue.current = displayedValue.current
  })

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
    lastSelection.current = {start, end}
    // Only a caret before the end of the displayed value is moved, never one after it: a parent
    // that renders late has not shown the newest digits yet, and the caret behind them is where
    // the user is typing. A rejected change needs no push either, as React Native puts the
    // parent's value back and the caret with it. A range selection is left alone so the
    // long-press edit menu stays open.
    const caretEnd = displayedValue.current.length
    if (start === end && start < caretEnd) inputRef.current?.setSelection(caretEnd, caretEnd)
    fieldProps.onSelectionChange?.(event as any)
  }

  const handleChangeText = (text: string) => {
    const previous = lastValue.current
    let cleaned = sanitizeOtp(text, Infinity, characters)
    const afterFocus = justFocused.current
    justFocused.current = false
    if (
      afterFocus &&
      !!secureTextEntry &&
      screenReader &&
      cleaned.length === 1 &&
      previous.length > 0 &&
      previous.length < length
    ) {
      // The secure field lost its text on refocus, so the single character is an append.
      cleaned = previous + cleaned
    }
    let next = cleaned.slice(0, length)
    const selection = lastSelection.current
    lastSelection.current = null
    if (selection && selection.start < selection.end) {
      // A range was selected, so the change replaced exactly that part of the previous text.
      const start = Math.min(selection.start, previous.length)
      const end = Math.min(selection.end, previous.length)
      const tail = previous.length - end
      const insertedText = text.slice(start, Math.max(start, text.length - tail))
      const inserted = sanitizeOtp(insertedText, Infinity, characters)
      if (inserted.length >= length) {
        next = inserted.slice(0, length)
      } else {
        next = sanitizeOtp(
          previous.slice(0, start) + inserted + previous.slice(end),
          length,
          characters
        )
      }
    } else if (cleaned.length > length && cleaned.startsWith(previous)) {
      // Paste or autofill lands after the existing code (the caret is pinned at the end), so the
      // inserted part is what the user meant to enter.
      const inserted = cleaned.slice(previous.length)
      if (inserted.length >= length) {
        next = inserted.slice(0, length)
      }
    }
    lastValue.current = next
    if (isControlled) {
      // Keep lastValue for changes in the same tick, then fall back to what the parent displays
      // (it may have rejected the change and never re-rendered).
      Promise.resolve().then(() => {
        lastValue.current = displayedValue.current
      })
    }
    if (!isControlled) setInnerValue(next)
    onChangeText?.(next)
    if (next.length < length) completedInTick.current = false
    // A user change that produces a complete code different from the previous value completes it.
    if (next.length === length && next !== previous && !completedInTick.current) {
      completedInTick.current = true
      Promise.resolve().then(() => {
        completedInTick.current = false
      })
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
  const gap = cellGap ?? DEFAULT_CELL_GAP

  const cellStyle = {
    height: cellHeight ?? DEFAULT_CELL_HEIGHT,
    borderRadius: cellRadius ?? DEFAULT_CELL_RADIUS,
    backgroundColor,
    ...(stretch ? {flex: 1, minWidth: MIN_CELL_WIDTH} : {width: cellWidth}),
  }

  // Resolved at render time so the configured font map applies.
  const cellTextStyle = {fontFamily: resolveFontFamily('medium'), fontSize: 22}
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
          style={[cellTextStyle, {color: character === undefined ? placeholderColor : textColor}]}>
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
          {gap, justifyContent: ALIGNMENT[cellAlign]},
          // In a parent that shrink-wraps (e.g. alignItems center) the flex cells overflow a
          // collapsed row. The minimum width keeps the row, and the hidden field laid over it,
          // as wide as the cells so every tap lands on the field (iOS ignores touches outside a
          // view's bounds).
          stretch && {minWidth: length * MIN_CELL_WIDTH + (length - 1) * gap},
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
          justFocused.current = true
          lastSelection.current = null
          setFocused(true)
          onFocus?.(event)
        }}
        onBlur={(event) => {
          lastSelection.current = null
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
