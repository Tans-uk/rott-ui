import React, {
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FC,
  type ReactNode,
} from 'react'

import {AccessibilityInfo, ActivityIndicator, Pressable, StyleSheet} from 'react-native'

import {AlertDialog} from '..'
import {useRottContext, useSafeArea} from '../../../hooks'
import {formatMessage, type TranslationLanguageTypes} from '../../../libs'
import {themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {Button} from '../../Button'
import {ENCLOSED, SideBarContext} from '../../Container/contexts'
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

/**
 * State of one shown dialog that must outlive its component: Modal re-parents the modals above
 * one that is removed, which remounts them while they stay on screen.
 * @internal Created by the provider for each show(); not part of the public API.
 */
export interface AlertDialogSession {
  /** The sheet entrance has started; a remount does not replay it. */
  entered?: boolean
  /** Epoch ms at which `autoClose` closes the dialog, set on its first mount. */
  autoCloseAt?: number
}

/** Internal props set by the provider; not part of the public AlertDialogModel. */
interface AlertDialogComponentProps extends AlertDialogModel {
  /** Called with a button press's value only; every other close resolves in the provider. */
  onResult?: (value: AlertDialogResult) => void
  session?: AlertDialogSession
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
  sheetAnimation,
  translate = true,
  onResult,
  session,
}) => {
  // Re-renders on a runtime language change; formatMessage below is not a hook.
  useRottContext()
  // The cast only satisfies formatMessage's parameter type: an unknown key is returned as is.
  const label = (message: string) =>
    translate ? formatMessage(message as TranslationLanguageTypes) : message

  const hasMoreThanTwoButtons = Array.isArray(buttons)
  const visibleButtonCount = hasMoreThanTwoButtons ? buttons.filter(Boolean).length : 0
  const isSheet = presentation === 'sheet'
  // Modal slides the sheet in itself (with its backdrop), so the card must not slide on its own.
  const modalAnimatesSheet = isSheet && sheetAnimation === 'slide-fade'
  const isVertical = buttonLayout === 'vertical' && !hasMoreThanTwoButtons
  // Content goes into a View, where a bare string or number crashes on device (and `0 && …` would
  // render the 0). Only elements render, also inside (nested) arrays; text must come wrapped, e.g.
  // in a Label. The content area appears only if at least one element is left.
  const contentElements = React.Children.toArray(content).filter(isValidElement)
  const hasContent = contentElements.length > 0
  const {bottom: bottomInset} = useSafeArea()

  // Without a provider session (the test dialog) the state lives as long as the component.
  const ownSession = useRef<AlertDialogSession>({})
  const dialogSession = session ?? ownSession.current

  // Sheet entrance: starts below the screen and slides up, once per shown dialog (not again on a
  // remount). Swipe-to-close drives the same value.
  // Until the card is measured, the screen height; swipe-to-close then travels the card's own.
  const [sheetHeight, setSheetHeight] = useState(() => display.setHeightDevice(100))
  const slideY = useSharedValue(
    isSheet && !modalAnimatesSheet && !dialogSession.entered ? display.setHeightDevice(100) : 0
  )
  useEffect(() => {
    // Modal runs the entrance, but the sheet is on screen from here on: a replacement of the same
    // id that animates the card itself inherits this flag and must not slide in again. Setting it
    // in StrictMode's discarded run as well is harmless: there is no entrance of its own to skip.
    if (modalAnimatesSheet) {
      dialogSession.entered = true

      return
    }
    if (!isSheet || dialogSession.entered) return
    let active = true
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduceMotion) => {
        // StrictMode's first, discarded run ends here, so only the live run marks it entered.
        if (!active) return
        dialogSession.entered = true
        slideY.value = reduceMotion ? 0 : withTiming(0, {duration: SHEET_SLIDE_DURATION})
      })

    return () => {
      active = false
    }
  }, [isSheet, dialogSession])

  // Swipe-to-close ends in the same call an outside tap ends in: hiding the modal. The provider
  // resolves the closed value once the dialog leaves the modal stack.
  const panResponder = useMemo(
    () => PanResponderAnimation(sheetHeight, slideY, () => AlertDialog.hide(id)),
    [id, sheetHeight]
  )

  // The deadline is kept per shown dialog, so a remount schedules only the time that is left.
  useEffect(() => {
    if (!autoClose) return
    dialogSession.autoCloseAt ??= Date.now() + autoClose
    const timer = setTimeout(
      () => AlertDialog.hide(id),
      Math.max(0, dialogSession.autoCloseAt - Date.now())
    )

    return () => clearTimeout(timer)
  }, [autoClose, dialogSession])

  const card = (
    <SideBarContext.Provider value={ENCLOSED}>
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
        // A screen reader's escape gesture closes a dismissible dialog like an outside tap does.
        {...(dismissible ? {onAccessibilityEscape: () => AlertDialog.hide(id)} : undefined)}
        onLayout={isSheet ? (event) => setSheetHeight(event.nativeEvent.layout.height) : undefined}>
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
              <Label variant='grey-900' fontFamily='bold' textCenter fontSize='xl' fontWeight={700}>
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
                emptyState?.icon !== undefined ? undefined : (emptyState?.name ?? 'rott-curious')
              }
              icon={emptyState?.icon}
              tone={emptyState?.tone}
              iconSize={emptyState?.iconSize}
              action={emptyState?.action}
              secondaryAction={emptyState?.secondaryAction}
              size={emptyState?.size}
              width={emptyState?.width ?? 152}
              height={emptyState?.height ?? emptyState?.width ?? 152}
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
            <Label variant='grey-900' fontFamily='medium' textCenter fontSize='lg' fontWeight={500}>
              {text}
            </Label>
          </Item>
        </Item>

        {hasContent && (
          <Item
            testID='alert-dialog-content-test-id'
            size='full'
            paddingHorizontal={16}
            paddingBottom={16}>
            {contentElements}
          </Item>
        )}

        <Separator orientation='horizontal' variant='neutral-alpha-200' size='full' />

        {buttons && isVertical && (
          <Item size='full' paddingHorizontal={16} paddingVertical={16} gap={8} alignItemsCenter>
            {buttons?.confirmButton && (
              <Button
                testID={buttons.confirmButton.testID || 'alert-dialog-confirm-button-test-id'}
                variant={buttons.confirmButton.variant || 'danger'}
                flex={0}
                fontSize='lg'
                fontWeight={500}
                onPress={() => {
                  onResult?.(true)
                  !!buttons.confirmButton?.onPress && buttons.confirmButton.onPress()

                  if (buttons.confirmButton?.closeOnPress) AlertDialog.hide(id)
                }}>
                {label(buttons.confirmButton.text)}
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
                {label(buttons.cancelButton.text)}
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
                {label(buttons.cancelButton.text)}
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
                {label(buttons.confirmButton.text)}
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
                          {label(buttonText)}
                        </Button>
                      </Item>

                      {visibleButtonCount - 1 !== index && (
                        <Separator
                          orientation='horizontal'
                          size='full'
                          variant='neutral-alpha-200'
                        />
                      )}
                    </Item>
                  )
                })}
          </Item>
        )}

        {isSheet && <SheetBottomInset inset={bottomInset} />}
      </Item>
    </SideBarContext.Provider>
  )

  // A plain dialog has no input of its own; only lift it when the caller supplied content.
  const lifted = isSheet ? (
    <KeyboardLift factor={1} slide={slideY}>
      {card}
    </KeyboardLift>
  ) : hasContent ? (
    <KeyboardLift factor={0.5}>{card}</KeyboardLift>
  ) : (
    card
  )

  // A dialog that is not dismissible and not a sheet renders as the bare card, as it always did.
  if (!isSheet && !dismissible) return lifted

  // The dialog fills Modal's whole container (height 100), so Modal's own backdrop is underneath
  // it and never receives a tap. The anchor fills that container and, when dismissible, carries
  // its own backdrop that closes through the same call as swipe-to-close: hiding the modal, after
  // which the provider resolves the closed value. For a sheet the anchor also pushes the card to the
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
          // Not a control for screen readers: they close the dialog with the escape gesture.
          accessible={false}
          style={StyleSheet.absoluteFill}
          onPress={() => AlertDialog.hide(id)}
        />
      )}

      {lifted}
    </Item>
  )
}
