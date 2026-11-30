import React, {useEffect, useMemo, useRef, type FC, type ReactNode} from 'react'

import {AccessibilityInfo, ActivityIndicator, Pressable, StyleSheet} from 'react-native'

import {AlertDialog} from '..'
import {useRottContext, useSafeArea} from '../../../hooks'
import {formatMessage} from '../../../libs'
import {themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {Button} from '../../Button'
import {EmptyState} from '../../EmptyState'
import {Icon} from '../../Icon'
import {Item} from '../../Item'
import {Label} from '../../Label'
import {PanResponderAnimation} from '../../Modal/utils'
import {Separator} from '../../Separator'
import {type AlertDialogModel, type AlertDialogResult} from '../models'

import {useReanimatedKeyboardAnimation} from 'react-native-keyboard-controller'
import Animated, {useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated'

const SHEET_SLIDE_DURATION = 250
const SHEET_RADIUS = 24

/**
 * Space under a sheet's content for the home indicator, inside the card so the card's background
 * reaches the screen edge. It collapses while the keyboard is open: the keyboard covers the inset.
 */
const SheetBottomInset: FC<{inset: number}> = ({inset}) => {
  const {progress} = useReanimatedKeyboardAnimation()
  const animatedStyle = useAnimatedStyle(() => ({height: inset * (1 - progress.value)}), [inset])

  return <Animated.View testID='alert-dialog-sheet-inset-test-id' style={animatedStyle} />
}

/**
 * Lifts its children above the soft keyboard. `factor` 1 moves them by the whole keyboard height
 * (a bottom-anchored sheet); 0.5 keeps a centred card centred in the space left above it.
 * `slide` is an extra offset owned by the caller (the sheet's entrance and swipe-to-close).
 */
const KeyboardLift: FC<{
  factor: number
  slide?: {value: number}
  testID?: string
  children: ReactNode
}> = ({factor, slide, testID, children}) => {
  const {height} = useReanimatedKeyboardAnimation()

  const animatedStyle = useAnimatedStyle(
    () => ({
      transform: [{translateY: (slide?.value ?? 0) + height.value * factor}],
    }),
    [factor]
  )

  return (
    <Animated.View testID={testID} style={animatedStyle}>
      {children}
    </Animated.View>
  )
}

/** Internal prop set by the provider; not part of the public AlertDialogModel. */
interface AlertDialogComponentProps extends AlertDialogModel {
  onResult?: (value: AlertDialogResult) => void
}

export const AlertDialogComponent: FC<AlertDialogComponentProps> = ({
  id,
  title,
  text,
  emptyState,
  icon,
  buttons = {
    cancelButton: {
      text: 'COMMON.CANCEL',
      variant: 'danger',
      onPress: undefined,
    },
    confirmButton: undefined,
  },
  showActivityIndicator,
  autoClose,
  buttonLayout = 'horizontal',
  presentation = 'dialog',
  content,
  dismissible,
  onResult,
}) => {
  // Re-renders on a runtime language change; formatMessage below is not a hook.
  useRottContext()

  const hasMoreThanTwoButtons = Array.isArray(buttons)
  const visibleButtonCount = hasMoreThanTwoButtons ? buttons.filter(Boolean).length : 0
  const isSheet = presentation === 'sheet'
  const isVertical = buttonLayout === 'vertical' && !hasMoreThanTwoButtons
  const {bottom: bottomInset} = useSafeArea()

  // Sheet entrance: starts below the screen and slides up. Swipe-to-close drives the same value.
  const sheetHeight = useRef(display.setHeightDevice(100))
  const slideY = useSharedValue(isSheet ? display.setHeightDevice(100) : 0)
  useEffect(() => {
    if (!isSheet) return
    let active = true
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduceMotion) => {
        if (!active) return
        slideY.value = reduceMotion ? 0 : withTiming(0, {duration: SHEET_SLIDE_DURATION})
      })

    return () => {
      active = false
    }
  }, [isSheet])

  // Swipe-to-close ends in the same call an outside tap ends in: hiding the modal, which unmounts
  // this component and resolves the result through the cleanup below.
  const panResponder = useMemo(
    () => PanResponderAnimation(sheetHeight.current, slideY, () => AlertDialog.hide(id)),
    [id]
  )

  // Every close that is not a button press (hide, autoClose, outside tap, back, replacement by
  // the same id) ends with this component unmounting or receiving a new onResult, so the cleanup
  // resolves the "closed" value. The provider ignores any call after the first.
  const closedValue = hasMoreThanTwoButtons ? undefined : false
  // The resolve is deferred one microtask so a React StrictMode remount (cleanup, then setup with
  // the same onResult, no real close) can cancel it. A new onResult (same-id replacement) does not
  // cancel the old dialog's pending resolve.
  const pendingClose = useRef<{onResult: typeof onResult; cancelled: boolean} | null>(null)
  useEffect(() => {
    const pending = pendingClose.current
    if (pending && pending.onResult === onResult) pending.cancelled = true

    return () => {
      if (!onResult) return
      const token = {onResult, cancelled: false}
      pendingClose.current = token
      Promise.resolve().then(() => {
        if (!token.cancelled) onResult(closedValue)
      })
    }
  }, [onResult, closedValue])

  let autoCloseTimer: ReturnType<typeof setTimeout> | null = null
  useEffect(() => {
    if (autoClose) {
      autoCloseTimer = setTimeout(() => {
        AlertDialog.hide(id)
      }, autoClose)
    }

    return () => {
      if (autoCloseTimer) clearTimeout(autoCloseTimer)
    }
  }, [autoClose])

  const card = (
    <Item
      testID='alert-dialog-test-id'
      alignItemsCenter
      justifyContentCenter
      {...(isSheet
        ? {
            size: 'full',
            borderTopStartRadius: SHEET_RADIUS,
            borderTopEndRadius: SHEET_RADIUS,
            borderBottomStartRadius: 0,
            borderBottomEndRadius: 0,
          }
        : {width: display.setWidth(80), borderRadius: 16})}
      backgroundColor={themeConfig.colors['grey-100']}
      onLayout={
        isSheet ? (event) => (sheetHeight.current = event.nativeEvent.layout.height) : undefined
      }>
      {isSheet && dismissible && (
        <Item size='full' alignItemsCenter justifyContentCenter {...panResponder.panHandlers}>
          <Icon
            testID='alert-dialog-sheet-handle-test-id'
            variant='neutral-alpha-400'
            width={40}
            height={40}
            name='line'
          />
        </Item>
      )}

      {showActivityIndicator && (
        <Item marginTop={24}>
          <ActivityIndicator size='large' color={themeConfig.colors.primary} />
        </Item>
      )}

      {title && (
        <>
          <Item justifyContentCenter alignItemsCenter height={55}>
            <Label
              variant='grey-900'
              fontFamily='Markpro-Bold'
              textCenter
              fontSize='xl'
              fontWeight={700}>
              {title}
            </Label>
          </Item>

          <Separator orientation='horizontal' variant='neutral-alpha-200' size='full' />
        </>
      )}

      <Item
        size='full'
        paddingHorizontal={16}
        paddingTop={emptyState ? 0 : icon ? 24 : 16}
        paddingBottom={emptyState || icon ? 24 : 16}
        justifyContentCenter
        alignItemsCenter>
        {emptyState && (
          <EmptyState
            name={
              emptyState?.icon !== undefined ? undefined : (emptyState?.name ?? 'general-warning')
            }
            icon={emptyState?.icon}
            tone={emptyState?.tone}
            iconSize={emptyState?.iconSize}
            action={emptyState?.action}
            secondaryAction={emptyState?.secondaryAction}
            size={emptyState?.size}
            width={emptyState?.width ?? 152}
            height={emptyState?.width ?? 152}
          />
        )}

        {icon && (
          <Icon
            name={icon?.name ?? 'WARNING'}
            width={icon?.width ?? 64}
            height={icon?.height ?? 64}
            variant={icon.variant}
          />
        )}

        <Item
          size='full'
          justifyContentCenter
          alignItemsCenter
          marginTop={icon ? 8 : 0}
          marginHorizontal={16}>
          <Label variant='grey-900' fontFamily='Markpro' textCenter fontSize='lg' fontWeight={500}>
            {text}
          </Label>
        </Item>
      </Item>

      {content && (
        <Item
          testID='alert-dialog-content-test-id'
          size='full'
          paddingHorizontal={16}
          paddingBottom={16}>
          {content}
        </Item>
      )}

      <Separator orientation='horizontal' variant='neutral-alpha-200' size='full' />

      {buttons && isVertical && (
        <Item size='full' paddingHorizontal={16} paddingVertical={16} gap={8} alignItemsCenter>
          {buttons?.confirmButton && (
            <Button
              testID={buttons.confirmButton.testID || 'alert-dialog-confirm-button-test-id'}
              variant={buttons.confirmButton.variant || 'primary'}
              flex={0}
              fontSize='lg'
              fontWeight={500}
              onPress={() => {
                onResult?.(true)
                !!buttons.confirmButton?.onPress && buttons.confirmButton.onPress()

                if (buttons.confirmButton?.closeOnPress) AlertDialog.hide(id)
              }}>
              {formatMessage(buttons.confirmButton.text)}
            </Button>
          )}

          {buttons?.cancelButton && (
            <Button
              testID={buttons.cancelButton.testID || 'alert-dialog-cancel-button-test-id'}
              variant='transparent'
              color={buttons.cancelButton.variant || 'danger'}
              flex={0}
              fontSize='lg'
              fontWeight={500}
              onPress={() => {
                onResult?.(false)
                !!buttons.cancelButton?.onPress && buttons.cancelButton.onPress()

                AlertDialog.hide(id)
              }}>
              {formatMessage(buttons.cancelButton.text)}
            </Button>
          )}
        </Item>
      )}

      {buttons && !isVertical && (
        <Item row={!hasMoreThanTwoButtons} size='full' justifyContentCenter alignItemsCenter>
          {!hasMoreThanTwoButtons && buttons?.cancelButton && (
            <Button
              testID={buttons?.cancelButton?.testID || 'alert-dialog-cancel-button-test-id'}
              variant='transparent'
              color={buttons?.cancelButton?.variant || 'danger'}
              fontSize='lg'
              fontWeight={500}
              onPress={() => {
                onResult?.(false)
                !!buttons?.cancelButton?.onPress && buttons.cancelButton.onPress()

                AlertDialog.hide(id)
              }}>
              {formatMessage(buttons.cancelButton.text)}
            </Button>
          )}

          {!hasMoreThanTwoButtons && buttons?.confirmButton && (
            <Separator width={1} orientation='vertical' height={55} variant='neutral-alpha-200' />
          )}

          {!hasMoreThanTwoButtons && buttons?.confirmButton && (
            <Button
              testID={buttons?.confirmButton?.testID || 'alert-dialog-confirm-button-test-id'}
              variant='transparent'
              color={buttons?.confirmButton?.variant || 'danger'}
              fontSize='lg'
              fontWeight={500}
              onPress={() => {
                onResult?.(true)
                !!buttons?.confirmButton?.onPress && buttons.confirmButton.onPress()

                if (buttons?.confirmButton?.closeOnPress) AlertDialog.hide(id)
              }}>
              {formatMessage(buttons.confirmButton.text)}
            </Button>
          )}

          {hasMoreThanTwoButtons &&
            buttons &&
            buttons
              // Keep each button's index in the array the caller passed (null slots count).
              .map((button, originalIndex) => ({button, originalIndex}))
              .filter(({button}) => !!button)
              .map(({button, originalIndex}, index) => {
                const {text: buttonText, variant: buttonVariant, onPress: buttonOnPress} = button!

                return (
                  // The button list is fixed for the lifetime of a dialog and never
                  // reorders, and button labels may repeat, so the index is the only
                  // key guaranteed to stay unique.
                  // eslint-disable-next-line react/no-array-index-key
                  <Item key={`button-${text?.toSeoFriendly()}-${index}`} size='full'>
                    <Item row size='full' height={56}>
                      <Button
                        variant='transparent'
                        color={buttonVariant || 'danger'}
                        fontSize='lg'
                        fontWeight={500}
                        onPress={() => {
                          onResult?.(originalIndex)
                          !!buttonOnPress && buttonOnPress()

                          AlertDialog.hide(id)
                        }}>
                        {formatMessage(buttonText)}
                      </Button>
                    </Item>

                    {visibleButtonCount - 1 !== index && (
                      <Separator orientation='horizontal' size='full' variant='neutral-alpha-200' />
                    )}
                  </Item>
                )
              })}
        </Item>
      )}

      {isSheet && <SheetBottomInset inset={bottomInset} />}
    </Item>
  )

  // A plain dialog has no input of its own; only lift it when the caller supplied content.
  const lifted = isSheet ? (
    <KeyboardLift factor={1} slide={slideY}>
      {card}
    </KeyboardLift>
  ) : content ? (
    <KeyboardLift factor={0.5}>{card}</KeyboardLift>
  ) : (
    card
  )

  // A dialog that is not dismissible and not a sheet renders as the bare card, as it always did.
  if (!isSheet && !dismissible) return lifted

  // The dialog fills Modal's whole container (height 100), so Modal's own backdrop is underneath
  // it and never receives a tap. The anchor fills that container and, when dismissible, carries
  // its own backdrop that closes through the same call as swipe-to-close: hiding the modal, which
  // resolves the closed value on unmount. For a sheet the anchor also pushes the card to the
  // bottom edge: Modal pads its container by the bottom inset, so the anchor takes it back and
  // the card pads itself.
  return (
    <Item
      testID='alert-dialog-anchor-test-id'
      flex={1}
      size='full'
      justifyContentCenter={!isSheet}
      justifyContentFlexEnd={isSheet}
      alignItemsCenter={!isSheet}
      pointerEvents='box-none'
      style={isSheet ? {marginBottom: -bottomInset} : undefined}>
      {dismissible && (
        <Pressable
          testID='alert-dialog-backdrop-test-id'
          style={StyleSheet.absoluteFill}
          onPress={() => AlertDialog.hide(id)}
        />
      )}

      {lifted}
    </Item>
  )
}
