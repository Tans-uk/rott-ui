import React, {
  isValidElement,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FC,
} from 'react'

import {
  InteractionManager,
  Keyboard,
  Platform,
  Modal as RNModal,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from 'react-native'

import {Modal, PanResponderAnimation} from '..'
import {useRottContext, useSafeArea} from '../../../hooks'
import {themeConfig} from '../../../providers'
import {colorFromVariant, display} from '../../../utils'
import {ENCLOSED, FULL_SCREEN_OVERLAY, SideBarContext} from '../../Container/contexts'
import {Content} from '../../Content'
import {Header, type HeaderProps} from '../../Header'
import {Icon} from '../../Icon'
import {Item} from '../../Item'
import {Pressable} from '../../Pressable'
import {ModalContext} from '../contexts'
import {ModalProps} from '../models'
import {ModalStyles} from '../style'
import {resolveSheetOptions} from '../utils/resolveSheetOptions'
import {animatesSheet, closingSheets} from '../utils/sheetMotionState'
import {ModalContentContainer} from './ModalContainer'
import {SheetMotion} from './SheetMotion'

import {KeyboardStickyView} from 'react-native-keyboard-controller'
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

const PILL_BAND_HEIGHT = 24
/** Extends the 24pt pill band's touch area where nothing overlaps (not a 44pt guarantee). */
const PILL_HIT_SLOP = {top: 10, bottom: 10}
/** The strip's icon size, which is also the height of its invisible drag band. */
const STRIP_HEIGHT = 40
/** The tallest a `height: 'auto'` sheet grows, in percent of the device height. */
const AUTO_HEIGHT_MAX_PERCENTAGE = 90

const handleStyles = StyleSheet.create({
  pillBand: {height: PILL_BAND_HEIGHT},
  stripBand: {height: STRIP_HEIGHT},
  pill: {width: 40, height: 4, borderRadius: 2, marginTop: 8},
})

export const ModalComponent: FC<ModalProps> = ({
  id,
  animationType = 'fade',
  fullScreen,
  visible = false,

  header,
  closeButton,
  onClose,
  disableOutsideClick,

  height = fullScreen ? 100 : 0,
  backgroundColor = fullScreen
    ? themeConfig.colors['grey-900']
    : themeConfig.colors['neutral-alpha-100'],
  panResponderBackgroundColor,
  /**
   * Set this when passing a custom Header element, so the design keeps its colours.
   *
   */
  headerBackgroundColor = 'grey-800',
  slideToClose,
  sheetRadius,
  showHandle,
  handleVariant,

  alignItemsCenter = undefined,
  justifyContentCenter = undefined,
  transparent,

  children,
  modals,
  modalContainerMarginBottom,
  sticksToKeyboard = false,
  sheetAnimation,
  ...props
}) => {
  const hasChildModal =
    modals?.length && modals?.length > 1 && id ? modals?.some((modal) => modal.id! > id) : false

  const {outsideTapAreaTestId, headerTestId, slideToCloseTestId} = {
    outsideTapAreaTestId: 'outside-tap-area-test-id',
    headerTestId: 'modal-header-test-id',
    slideToCloseTestId: 'slide-to-close-button-test-id',
  }

  // themeConfig is rebuilt by RottProvider each render, so read modal at render time
  const {radius, handle, draggable, ...sheet} = resolveSheetOptions(
    {sheetRadius, handleVariant, showHandle, slideToClose, fullScreen},
    themeConfig.modal
  )

  const {hasNotch, hasDynamicIsland} = useRottContext()

  const {top, bottom} = useSafeArea()

  const maxHeight = display.setHeightDevice(100)

  const autoHeight = height === 'auto' && !fullScreen
  const numericHeight = height === 'auto' ? 0 : height
  const fitsKeyboard = autoHeight && sticksToKeyboard

  // Only an 'auto' sheet that sticks to the keyboard follows it: the lifted sheet must stay below
  // the top safe area, so its maximum height gives way to the keyboard.
  const [keyboardHeight, setKeyboardHeight] = useState(0)
  useEffect(() => {
    if (!fitsKeyboard) return
    setKeyboardHeight(Keyboard.isVisible?.() ? (Keyboard.metrics?.()?.height ?? 0) : 0)
    // iOS announces the keyboard before it moves; Android only once it is there.
    const [showEvent, hideEvent] =
      Platform.OS === 'ios'
        ? (['keyboardWillShow', 'keyboardWillHide'] as const)
        : (['keyboardDidShow', 'keyboardDidHide'] as const)
    const subscriptions = [
      Keyboard.addListener(showEvent, (event) =>
        setKeyboardHeight(event?.endCoordinates?.height ?? 0)
      ),
      Keyboard.addListener(hideEvent, () => setKeyboardHeight(0)),
    ]

    // React Native's jest setup mocks addListener without a subscription.
    return () => subscriptions.forEach((subscription) => subscription?.remove())
  }, [fitsKeyboard])

  const autoMaxHeight = Math.min(
    maxHeight,
    display.setHeightDevice(AUTO_HEIGHT_MAX_PERCENTAGE) + (Platform.OS === 'android' ? bottom : 0),
    fitsKeyboard && keyboardHeight > 0
      ? Math.max(0, maxHeight - keyboardHeight - top)
      : Number.POSITIVE_INFINITY
  )

  // The content decides an 'auto' sheet's height; until it is measured the cap stands in for it.
  const [measuredHeight, setMeasuredHeight] = useState<number>()

  /** The height the card is drawn at, in real pixels (ModalContentContainer applies it as is).
   * With height 100, or fullScreen, the device's own height is used.
   * A height between 0 and 100 is a percentage of the reference device's height, converted to
   * real pixels like any other reference unit: height 50 on the default reference device (844 tall)
   * is 422 reference units, scaled by the window width over the reference width.
   * If the result exceeds the actual device height, it is capped at 100%.
   * On Android the bottom inset is added on top.
   */
  const modalHeightByPercentage =
    fullScreen || height === 100
      ? maxHeight
      : autoHeight
        ? autoMaxHeight
        : Math.min(
            maxHeight,
            display.normalize(
              display.setHeight(numericHeight > 100 || numericHeight < 0 ? 100 : numericHeight),
              'width'
            ) + (Platform.OS === 'android' ? bottom : 0) // iOS system navigation is transparent and already spaced, so no correction is needed
          )

  /** The distance the card travels to leave the screen: the slide-fade exit and slide-to-close. */
  const sheetHeight = autoHeight
    ? Math.min(measuredHeight ?? autoMaxHeight, autoMaxHeight)
    : modalHeightByPercentage

  const canStickToKeyboard = !fullScreen && (autoHeight || numericHeight < 50)

  const translateY = useSharedValue(0)

  // With a sheet animation the sheet draws its own scrim and runs its own entrance and exit.
  const sheetMotion = animatesSheet({sheetAnimation, fullScreen})
  const {completeHide} = useContext(ModalContext)
  // Rendered without a provider stack (tests, standalone use), the sheet's state is keyed on an
  // object of its own.
  const ownSheet = useRef<ModalProps>({})
  const sheetModal = modals?.find((modal) => modal.id === id) ?? ownSheet.current
  const sheetClosing = sheetMotion && closingSheets.has(sheetModal)

  const animatedStyles = useAnimatedStyle(
    () => ({
      transform: [{translateY: translateY.value}],
    }),
    []
  )

  const closeAnimationDuration = 250

  // Like an outside tap, a swipe also hides: an onClose that does not hide would otherwise leave the
  // sheet in the stack, off screen but blocking touches. A second hide by id is a no-op.
  const panResponder = useMemo(
    () =>
      PanResponderAnimation(sheetHeight, translateY, () => {
        !!onClose && onClose()
        // A standalone ModalComponent has no id in the provider's stack; a hide without an id
        // would close the provider's top modal instead.
        if (id !== undefined) Modal.hideModal(id)
      }),
    [translateY, id, sheetHeight, onClose]
  )

  /** The grey-800 strip colour is a header-area default: a header-less strip stays transparent. */
  const renderHandle = (inHeader: boolean) => {
    const stripColor = panResponderBackgroundColor ?? (inHeader ? 'grey-800' : undefined)

    return (
      <>
        {handle === 'visible' && sheet.handleVariant === 'strip' && (
          <Item
            size='full'
            alignItemsCenter
            justifyContentCenter
            backgroundColor={stripColor ? colorFromVariant(stripColor) : undefined}
            borderTopStartRadius={radius}
            borderTopEndRadius={radius}
            {...(draggable ? panResponder.panHandlers : undefined)}>
            <Icon
              testID={slideToCloseTestId}
              variant='neutral-grey-alpha-200'
              width={STRIP_HEIGHT}
              height={STRIP_HEIGHT}
              name='line'
            />
          </Item>
        )}

        {handle === 'visible' && sheet.handleVariant === 'pill' && (
          <Item
            testID={slideToCloseTestId}
            size='full'
            alignItemsCenter
            accessible={false}
            importantForAccessibility='no'
            style={handleStyles.pillBand}
            hitSlop={draggable ? PILL_HIT_SLOP : undefined}
            {...(draggable ? panResponder.panHandlers : undefined)}>
            <View
              testID={`${slideToCloseTestId}-pill`}
              style={[
                handleStyles.pill,
                {backgroundColor: themeConfig.colors['neutral-alpha-200']},
              ]}
            />
          </Item>
        )}

        {/* slideToClose with the handle hidden: keep the drag area, draw nothing */}
        {handle === 'invisible' && (
          <Item
            testID={slideToCloseTestId}
            size='full'
            accessible={false}
            importantForAccessibility='no'
            style={sheet.handleVariant === 'pill' ? handleStyles.pillBand : handleStyles.stripBand}
            hitSlop={sheet.handleVariant === 'pill' ? PILL_HIT_SLOP : undefined}
            {...panResponder.panHandlers}
          />
        )}
      </>
    )
  }

  const closeModalAnimation = () => {
    // A closing sheet is already on its way out: a further tap or back press must not close it again.
    if (sheetClosing) return
    if (sheetMotion) {
      // The exit runs through the provider, like any other hide, so onClose runs as it starts.
      !!onClose && onClose()
      Modal.hideModal(id)
    } else if (!fullScreen && animationType === 'fade') {
      translateY.value = withTiming(sheetHeight, {duration: 250}, () => {
        !!onClose && runOnJS(onClose)()
        runOnJS(Modal.hideModal)(id)
      })
    } else {
      !!onClose && runOnJS(onClose)()
      runOnJS(Modal.hideModal)(id)
    }
  }
  useEffect(() => {
    if (visible) {
      translateY.value = 0

      return undefined
    }

    // The handle lasts for the close animation. Whichever comes first, the timer or this effect's
    // cleanup (the modal shows again, or unmounts), clears it, and only once.
    // Read once: after a test environment is torn down, reading it again from the timer throws.
    const manager = InteractionManager
    const handle = manager?.createInteractionHandle()
    let cleared = false
    const clear = () => {
      if (cleared || handle === undefined) return
      cleared = true
      manager.clearInteractionHandle(handle)
    }
    const timer = setTimeout(clear, closeAnimationDuration)

    return () => {
      clearTimeout(timer)
      clear()
    }
  }, [visible])

  // The root instance takes over the next modal when the bottom one is removed; a sheet that
  // inherits it must not keep the previous sheet's slide-to-close offset.
  useEffect(() => {
    if (sheetMotion && visible) translateY.value = 0
  }, [id])

  const renderBody = (bodyStyle: object, inert = false) => (
    <>
      {!fullScreen && (
        <Pressable
          testID={outsideTapAreaTestId}
          onPress={() => {
            if (!fullScreen && !!onClose && !disableOutsideClick) closeModalAnimation()
          }}
          style={
            sheetMotion
              ? [ModalStyles().fadedBackgroundStyles, {backgroundColor: 'transparent'}]
              : ModalStyles().fadedBackgroundStyles
          }
        />
      )}
      <KeyboardStickyView enabled={canStickToKeyboard && sticksToKeyboard}>
        <Content
          noPadding
          backgroundColor={sheetMotion ? 'transparent' : themeConfig.colors['neutral-alpha-700']}
          row>
          {/* Bars inside a modal stay horizontal and never go to a Container behind it. Inside the
              Content, which says the same of a page but would keep a Container in a fullScreen modal
              from keeping the strip free. */}
          <SideBarContext.Provider value={fullScreen ? FULL_SCREEN_OVERLAY : ENCLOSED}>
            <Animated.View
              {...(sheetMotion ? {testID: 'modal-sheet-body-test-id'} : undefined)}
              {...(inert ? {pointerEvents: 'none' as const} : undefined)}
              style={[ModalStyles().animatedViewStyles, bodyStyle]}>
              <ModalContentContainer
                height={autoHeight ? undefined : modalHeightByPercentage}
                {...(autoHeight
                  ? {
                      maxHeight: autoMaxHeight,
                      onLayout: (event: LayoutChangeEvent) =>
                        setMeasuredHeight(event.nativeEvent.layout.height),
                    }
                  : undefined)}
                radius={radius}
                backgroundColor={transparent ? 'transparent' : backgroundColor}
                justifyContentCenter={justifyContentCenter}
                alignItemsCenter={alignItemsCenter}
                modalContainerMarginBottom={modalContainerMarginBottom}>
                {header && (
                  <Item
                    size='full'
                    paddingTop={hasNotch || hasDynamicIsland ? (fullScreen ? 54 : 0) : 8}
                    backgroundColor={
                      headerBackgroundColor
                        ? colorFromVariant(headerBackgroundColor)
                        : fullScreen
                          ? themeConfig.colors['grey-800']
                          : themeConfig.colors['grey-900']
                    }
                    borderTopStartRadius={radius}
                    borderTopEndRadius={radius}
                    justifyContentCenter={!isValidElement(header)}
                    alignItemsCenter={!isValidElement(header)}

                    // TODO: FullScreen Modalda SideToClose Ozelligi var ise Header onPress methodlarini ezdigi icin bu ozellik kullanilmamaktadir. FullScreen Modal da sideToClose ozelligi isteniyorsa bu ozellik iyilestirilmeli ve daha sonra aktif edilmelidir.
                    // {...(fullScreen && slideToClose ? {...panResponder().panHandlers} : undefined)}
                  >
                    {renderHandle(true)}

                    {isValidElement(header) && header}
                    {!isValidElement(header) && (
                      <Header
                        testID={headerTestId}
                        title={(header as HeaderProps)?.title}
                        subTitle={(header as HeaderProps)?.subTitle}
                        logo={(header as HeaderProps)?.logo}
                        paddingHorizontal={
                          (header as HeaderProps) ? (header as HeaderProps).paddingHorizontal : 0
                        }
                        rightIcon={
                          closeButton
                            ? {name: 'remove-big', onPress: () => closeModalAnimation!()}
                            : (header as HeaderProps)?.rightIcon
                              ? (header as HeaderProps)?.rightIcon
                              : undefined
                        }
                        leftIcon={(header as HeaderProps)?.leftIcon}
                        {...(header as HeaderProps)}
                      />
                    )}
                  </Item>
                )}

                {/* Header-less sheets draw the handle only when showHandle was passed explicitly */}
                {!header && showHandle === true && handle === 'visible' && renderHandle(false)}

                {children}

                {hasChildModal && (
                  <ModalComponent
                    {...modals?.filter((modal) => modal.id !== id)[0]}
                    modals={modals?.filter((modal) => modal.id !== id)}
                  />
                )}
              </ModalContentContainer>
            </Animated.View>
          </SideBarContext.Provider>
        </Content>
      </KeyboardStickyView>
    </>
  )

  return (
    <RNModal
      statusBarTranslucent // Required: on older Android devices RNModal needs this even when edge-to-edge is on
      navigationBarTranslucent // Required: on older Android devices RNModal needs this even when edge-to-edge is on
      transparent={!fullScreen}
      animationType={sheetMotion ? 'none' : animationType}
      style={{height: modalHeightByPercentage}}
      visible={visible}
      onRequestClose={() => !disableOutsideClick && closeModalAnimation()}
      {...props}>
      {sheetMotion ? (
        <SheetMotion
          key={id}
          modal={sheetModal}
          closing={sheetClosing}
          sheetHeight={sheetHeight}
          dragY={translateY}
          onExited={completeHide ?? (() => Modal.hideModal(id))}>
          {renderBody}
        </SheetMotion>
      ) : (
        renderBody(animatedStyles)
      )}
    </RNModal>
  )
}
