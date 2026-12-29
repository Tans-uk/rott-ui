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
  Keyboard,
  Platform,
  Modal as RNModal,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from 'react-native'

import {Modal, PanResponderAnimation} from '..'
import {useRottContext, useSafeArea} from '../../../hooks'
import {clearSpace, InsetsProvider, KeptClear, ModalInsetsFeed} from '../../../layout/KeptClear'
import {overlayFrame} from '../../../layout/overlayFrame'
import {TWO_PANE_MIN_SIDE} from '../../../layout/screenLayout'
import {frameColumn, useDuoLayout} from '../../../layout/useOverlayFrame'
import {formatMessage} from '../../../libs'
import {themeConfig} from '../../../providers'
import {colorFromVariant, display} from '../../../utils'
import {ENCLOSED, SideBarContext} from '../../Container/contexts'
import {Content} from '../../Content'
import {Header, type HeaderProps} from '../../Header'
import {Icon} from '../../Icon'
import {Item} from '../../Item'
import {ToastOutlet} from '../../Notification/toasts/ToastOutlet'
import {Pressable} from '../../Pressable'
import {ModalContext} from '../contexts'
import {ModalProps} from '../models'
import type {InternalModalProps} from '../models/internalModalProps'
import {ModalStyles} from '../style'
import {resolveSheetOptions} from '../utils/resolveSheetOptions'
import {animatesSheet, closingSheets} from '../utils/sheetMotionState'
import {usePresented} from '../utils/usePresented'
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
/** The least space above the header of a fullScreen modal on a phone with a cut-out, in points. */
const CUT_OUT_SPACE = 54

const ALL_ORIENTATIONS: ModalProps['supportedOrientations'] = [
  'portrait',
  'portrait-upside-down',
  'landscape',
]

const handleStyles = StyleSheet.create({
  pillBand: {height: PILL_BAND_HEIGHT},
  stripBand: {height: STRIP_HEIGHT},
  pill: {width: 40, height: 4, borderRadius: 2, marginTop: 8},
})

/** The content of a fullScreen modal on a Duo, beside the strip and below the header. */
const contentStyles = StyleSheet.create({
  beside: {flex: 1, alignSelf: 'stretch'},
  justifyCenter: {justifyContent: 'center'},
  alignCenter: {alignItems: 'center'},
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
  heightFromContent,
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
  sticksToKeyboard,
  sheetAnimation,
  ...props
}: InternalModalProps) => {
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

  // Also true with a Dynamic Island.
  const {hasNotch} = useRottContext()

  const {top: safeAreaTop, bottom} = useSafeArea()

  // On a Duo the sheet is laid out in this area, which stands on the bottom of the window. Null:
  // the whole window. The hook also re-renders a fullScreen modal, which fills the live window.
  const duoLayout = useDuoLayout()
  // For a modal rendered inside a fullScreen one on a Duo, where the hook above gives 0.
  const top = duoLayout?.insets.top ?? safeAreaTop
  const frame = duoLayout && !fullScreen ? overlayFrame(duoLayout) : null
  const presentationStyle = props.presentationStyle ?? 'fullScreen'
  const fillsWindow =
    fullScreen && (presentationStyle === 'fullScreen' || presentationStyle === 'overFullScreen')
  // Android has no such cards: there every modal fills the window.
  const isCard =
    Platform.OS === 'ios' &&
    (presentationStyle === 'pageSheet' || presentationStyle === 'formSheet')
  // There a fullScreen modal keeps its header and its content clear of the status area and the
  // strip; its backgrounds still reach the edges of the window. A pageSheet or a formSheet is a card
  // that starts below the status area. Measured on the simulator: closed, it is as wide as the
  // window and lies under the strip; open and sideways, it is centred, clear of the strip; open and
  // upright, there is no strip. Not measured in Split View, where it is taken to reach the strip.
  const clearOf = duoLayout && fullScreen ? {...duoLayout.insets} : null
  if (duoLayout && clearOf && !fillsWindow) {
    const {width, height} = duoLayout.window
    clearOf.top = 0
    if (width > height && height >= TWO_PANE_MIN_SIDE) clearOf.left = clearOf.right = 0
  }

  // Behind a fullScreen modal the page is out of the window, where its insets can drop to 0. So for
  // the header the largest top inset since the modal became visible counts, also while it closes.
  const largestTop = useRef(0)
  const wasVisible = useRef(false)
  if (visible) largestTop.current = wasVisible.current ? Math.max(largestTop.current, top) : top
  wasVisible.current = visible

  // Below a cut-out that needs more than the usual space, the header keeps clear of the measured
  // inset. That is in real pixels, unlike the usual space, which scales with the window.
  const keepsInsetClear = hasNotch && fillsWindow && largestTop.current > display.px(CUT_OUT_SPACE)

  // Whether the page is out of the window behind this modal. That is settled when the modal is
  // presented, and lasts until it closes, also when a sheet takes over the native modal meanwhile.
  // Insets are read in the modal only in between: while it slides in or out they are passing values.
  const [coversPage, setCoversPage] = useState(false)
  const willCoverPage = !!clearOf && presentationStyle === 'fullScreen'
  useEffect(() => {
    if (!visible) setCoversPage(false)
  }, [visible])

  const maxHeight = frame ? frame.height : display.setHeightDevice(100)

  const autoHeight = height === 'auto' && !fullScreen
  const numericHeight = height === 'auto' ? 0 : height
  // An AlertDialog fills its modal and moves its own card above the keyboard.
  const cardMovesItself = !!frame && !!transparent && height === 100
  // From 50 percent on, enough of a sheet stays above the keyboard on an ordinary phone. On a Duo
  // the percentage is of a smaller area, which the keyboard can cover, so there any sheet sticks.
  const canStickToKeyboard =
    !fullScreen && (autoHeight || numericHeight < 50 || (!!frame && !cardMovesItself))
  // On a Duo the keyboard can cover the whole area of a sheet, so there a sheet sticks unless the app
  // says no. The provider's own instance with an empty stack has no sheet, and follows nothing.
  const wantsToStick = sticksToKeyboard ?? (!!frame && modals?.length !== 0)
  // On a Duo a sheet with a numeric height gives way as well: its window can be 466 high.
  const fitsKeyboard = (autoHeight || (!!frame && canStickToKeyboard)) && wantsToStick
  const followsKeyboard = fitsKeyboard || cardMovesItself

  // Only an 'auto' sheet that sticks to the keyboard follows it (on a Duo also the two above): the
  // lifted sheet must stay below the top safe area, so its maximum height gives way to the keyboard.
  const [keyboardHeight, setKeyboardHeight] = useState(0)
  useEffect(() => {
    if (!followsKeyboard) return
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
  }, [followsKeyboard])

  // The keyboard takes the bottom of the window. The lower half of an upright Duo would be left
  // with almost nothing, so there the area rises with the keyboard, up to the top safe area.
  const windowHeight = frame ? frame.top + frame.height : maxHeight
  const raisedTop = frame ? Math.min(frame.top, Math.max(top, frame.top - keyboardHeight)) : 0
  const maxHeightAboveKeyboard =
    fitsKeyboard && keyboardHeight > 0
      ? Math.max(0, windowHeight - keyboardHeight - Math.max(top, raisedTop))
      : Number.POSITIVE_INFINITY

  const autoMaxHeight = Math.min(
    maxHeight,
    frame
      ? (maxHeight * AUTO_HEIGHT_MAX_PERCENTAGE) / 100
      : display.setHeightDevice(AUTO_HEIGHT_MAX_PERCENTAGE) +
          (Platform.OS === 'android' ? bottom : 0),
    maxHeightAboveKeyboard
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
   * On a Duo a height is a percentage of the sheet's area, except one worked out from the content.
   */
  const percentage = numericHeight > 100 || numericHeight < 0 ? 100 : numericHeight
  const modalHeightByPercentage = cardMovesItself
    ? windowHeight - raisedTop
    : fullScreen || height === 100
      ? Math.min(maxHeight, maxHeightAboveKeyboard)
      : autoHeight
        ? autoMaxHeight
        : frame && !heightFromContent
          ? Math.min((maxHeight * percentage) / 100, maxHeightAboveKeyboard)
          : Math.min(
              maxHeight,
              maxHeightAboveKeyboard,
              display.normalize(display.setHeight(percentage), 'width') +
                (Platform.OS === 'android' ? bottom : 0) // iOS system navigation is transparent and already spaced, so no correction is needed
            )

  /** The distance the card travels to leave the screen: the slide-fade exit and slide-to-close. */
  const sheetHeight = autoHeight
    ? Math.min(measuredHeight ?? autoMaxHeight, autoMaxHeight)
    : modalHeightByPercentage

  const translateY = useSharedValue(0)

  // With a sheet animation the sheet draws its own scrim and runs its own entrance and exit.
  const sheetMotion = animatesSheet({sheetAnimation, fullScreen})
  const {completeHide} = useContext(ModalContext)
  // Rendered without a provider stack (tests, standalone use), the sheet's state is keyed on an
  // object of its own.
  const ownSheet = useRef<ModalProps>({})
  const sheetModal = modals?.find((modal) => modal.id === id) ?? ownSheet.current
  const sheetClosing = sheetMotion && closingSheets.has(sheetModal)
  const nativeAnimation = sheetMotion ? 'none' : animationType
  const {presented, order, onShow: onPresented} = usePresented(visible, nativeAnimation !== 'none')

  // The app's own onShow runs once this modal draws the toasts: one that it shows would otherwise
  // have its entrance in the window below.
  const [tellApp, setTellApp] = useState<() => void>()
  useEffect(() => {
    // Without a return: what the app's handler gives back is no clean-up.
    tellApp?.()
  }, [tellApp])

  const animatedStyles = useAnimatedStyle(
    () => ({
      transform: [{translateY: translateY.value}],
    }),
    []
  )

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

  const closesOnOutsideTap = !!onClose && !disableOutsideClick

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
    if (visible) translateY.value = 0
  }, [visible])

  // The root instance takes over the next modal when the bottom one is removed; a sheet that
  // inherits it must not keep the previous sheet's slide-to-close offset.
  useEffect(() => {
    if (sheetMotion && visible) translateY.value = 0
  }, [id])

  const contents = (
    <>
      {header && (
        <Item
          size='full'
          {...(clearOf && {
            testID: 'modal-full-screen-header-test-id',
            style: clearSpace('padding', fillsWindow ? clearOf : {...clearOf, top: undefined}),
          })}
          {...(keepsInsetClear && {style: {paddingTop: largestTop.current}})}
          {...((clearOf && fillsWindow) || keepsInsetClear
            ? undefined
            : {paddingTop: hasNotch ? (fullScreen ? CUT_OUT_SPACE : 0) : 8})}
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
                  ? {
                      name: 'remove-big',
                      accessibilityLabel: formatMessage('COMMON.CLOSE'),
                      onPress: () => closeModalAnimation!(),
                    }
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

      {clearOf ? (
        // Margins, so what an app places absolutely in the modal keeps clear as well.
        <View
          testID='modal-full-screen-content-test-id'
          style={[
            contentStyles.beside,
            clearSpace('margin', header ? {...clearOf, top: 0} : clearOf),
            justifyContentCenter && contentStyles.justifyCenter,
            alignItemsCenter && contentStyles.alignCenter,
          ]}>
          {children}
        </View>
      ) : (
        children
      )}
    </>
  )

  const renderBody = (bodyStyle: object, inert = false) => (
    <>
      {!fullScreen && (
        <Pressable
          testID={outsideTapAreaTestId}
          // A scrim that closes nothing is only a picture: a screen reader does not stop on it.
          {...(closesOnOutsideTap
            ? {
                accessibilityRole: 'button' as const,
                accessibilityLabel: formatMessage('COMMON.CLOSE'),
              }
            : {
                accessible: false,
                accessibilityElementsHidden: true,
                importantForAccessibility: 'no-hide-descendants' as const,
              })}
          onPress={() => {
            if (closesOnOutsideTap) closeModalAnimation()
          }}
          style={
            frame
              ? [
                  ModalStyles().fadedBackgroundStyles,
                  StyleSheet.absoluteFill,
                  sheetMotion && {backgroundColor: 'transparent'},
                ]
              : sheetMotion
                ? [ModalStyles().fadedBackgroundStyles, {backgroundColor: 'transparent'}]
                : ModalStyles().fadedBackgroundStyles
          }
        />
      )}
      {/* Elsewhere the scrim is the space above the card and the ground of the card's row. Beside a
          card in a frame there is more to cover, so it fills the window and the card lies on it. */}
      <KeyboardStickyView
        enabled={canStickToKeyboard && wantsToStick}
        {...(frame
          ? {testID: 'modal-frame-test-id', style: [frameColumn(frame), {bottom: 0}]}
          : undefined)}>
        <Content
          noPadding
          backgroundColor={
            sheetMotion || frame ? 'transparent' : themeConfig.colors['neutral-alpha-700']
          }
          row>
          {/* Bars inside a modal stay horizontal and never go to a Container behind it. The modal
              keeps the strip free itself, so a Container in it does not. */}
          <SideBarContext.Provider value={ENCLOSED}>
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
                {clearOf ? <KeptClear bottom={clearOf.bottom}>{contents}</KeptClear> : contents}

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

  // The provider's own instance after a sheet that has slid out. iOS keeps the modal for a frame
  // more, in which the scrim of the empty instance would darken the whole screen.
  const hasSlidOut = modals?.length === 0 && nativeAnimation === 'none'

  const body = hasSlidOut ? null : sheetMotion ? (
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
  )

  return (
    <RNModal
      statusBarTranslucent // Required: on older Android devices RNModal needs this even when edge-to-edge is on
      navigationBarTranslucent // Required: on older Android devices RNModal needs this even when edge-to-edge is on
      transparent={!fullScreen}
      animationType={nativeAnimation}
      style={{height: modalHeightByPercentage}}
      visible={visible}
      onRequestClose={() => !disableOutsideClick && closeModalAnimation()}
      // React Native allows portrait only when told nothing, and would turn an app held in landscape.
      // The app's Info.plist still limits these. Elsewhere nothing is passed, as before.
      {...(duoLayout ? {supportedOrientations: ALL_ORIENTATIONS} : undefined)}
      {...props}
      onShow={(event) => {
        if (willCoverPage) setCoversPage(true)
        onPresented()
        const {onShow} = props
        if (!onShow) return
        // React Native clears its events when the handler returns.
        event.persist?.()
        setTellApp(() => () => onShow(event))
      }}>
      {duoLayout && (coversPage || willCoverPage) ? (
        // The page's insets, which the context has here, are out of date after a fold or a turn.
        <InsetsProvider insets={duoLayout.insets}>
          {coversPage && visible && <ModalInsetsFeed />}
          {body}
        </InsetsProvider>
      ) : (
        body
      )}
      {/* Outside of what slides, so a toast stands still while the sheet comes and goes. */}
      <ToastOutlet
        presented={presented}
        order={order}
        inset={isCard ? 0 : fullScreen ? largestTop.current : top}
        cardSides={isCard && clearOf ? clearOf : undefined}
      />
    </RNModal>
  )
}
