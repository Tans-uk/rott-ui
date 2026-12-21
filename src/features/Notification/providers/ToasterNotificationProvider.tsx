import React, {
  type ComponentProps,
  type ComponentType,
  type FC,
  type PropsWithChildren,
  type Ref,
} from 'react'

import {Platform, StyleSheet, View} from 'react-native'

import {useOptionalSafeArea} from '../../../hooks/useSafeArea'
import {type Frame} from '../../../layout/overlayFrame'
import {frameColumn, useOverlayFrame} from '../../../layout/useOverlayFrame'
import {themeColorOrDefault} from '../../../utils'
import {Icon, IconKeys} from '../../Icon'
import {NotificationComponent} from '../components'

import ToastContainer from 'react-native-toast-notifications'

type NotificationKind = 'success' | 'danger' | 'warning' | 'info'

interface ToastCountProps {
  onToastCountChange?: (count: number) => void
}

interface ToastFrameProps {
  /** The area toasts appear in on a Duo; null: the whole window. */
  frame: Frame | null
}

type ToastContainerProps = ComponentProps<typeof ToastContainer>

const styles = StyleSheet.create({
  // Above the app's own views, as the toast library places its containers, which are inside it.
  frame: {zIndex: 999999, elevation: 999999},
})

/**
 * The toast library's container, reporting how many toasts it renders, open or closing.
 * Touch blocking follows this count, so it matches the screen even when the library drops
 * a toast or closes one twice.
 *
 * It also keeps the toasts inside a frame. Done here, around what the library draws, and not around
 * the container, so the container and its toasts stay whatever happens to the frame.
 */
class CountingToastContainer extends ToastContainer {
  componentDidUpdate() {
    const {onToastCountChange} = this.props as Readonly<ToastContainerProps & ToastCountProps>

    onToastCountChange?.(this.state.toasts.length)
  }

  render() {
    const {frame} = this.props as Readonly<ToastContainerProps & ToastFrameProps>
    const toasts = super.render()
    if (!frame || this.state.toasts.length === 0) return toasts

    return (
      <View
        testID='notification-frame-test-id'
        pointerEvents='box-none'
        style={[styles.frame, frameColumn(frame), {top: frame.top, height: frame.height}]}>
        {toasts}
      </View>
    )
  }
}

// The library's prop types do not list the props that only the subclass reads.
const CountingToast = CountingToastContainer as unknown as ComponentType<
  ToastContainerProps & ToastCountProps & ToastFrameProps & {ref?: Ref<ToastContainer>}
>

/** The least distance from the top of the window to a toast. */
const TOAST_MIN_TOP = 30
/** On Android, the gap between the status bar and a toast. */
const TOAST_GAP_BELOW_INSET = 8

interface ToasterNotificationProviderProps extends PropsWithChildren, ToastCountProps {
  /** Receives the toast container that shows and hides this provider's toasts. */
  toastRef?: Ref<ToastContainer>
}

export const ToasterNotificationProvider: FC<ToasterNotificationProviderProps> = ({
  children,
  toastRef,
  onToastCountChange,
}) => {
  // An app may render the provider outside a SafeAreaProvider; the inset is 0 there.
  const {top} = useOptionalSafeArea()
  // The toast library wraps top toasts in React Native's SafeAreaView. On iOS it pads only the part
  // of the toast that overlaps the top inset, so a toast 30 from the top starts at
  // max(30, inset). Android gets no padding from it, so the inset is handled here:
  // max(30, inset + 8), a small gap below the status bar. An app that is not edge to edge draws
  // below the bar, and its top inset is 0.
  const offsetTop =
    Platform.OS === 'android' ? Math.max(TOAST_MIN_TOP, top + TOAST_GAP_BELOW_INSET) : TOAST_MIN_TOP

  const frame = useOverlayFrame()

  // An app palette may lack the notification colours, so the icon gets the resolved colour.
  const notificationIcon = (name: IconKeys, kind: NotificationKind) => {
    return (
      <Icon
        name={name}
        width={20}
        height={20}
        mode='fill'
        color={themeColorOrDefault(`${kind}-notification`)}
      />
    )
  }

  return (
    <>
      {children}
      <CountingToast
        ref={toastRef}
        onToastCountChange={onToastCountChange}
        frame={frame}
        placement='top'
        duration={3000}
        animationType='slide-in'
        animationDuration={250}
        offset={50}
        offsetTop={offsetTop}
        offsetBottom={40}
        swipeEnabled={true}
        renderType={{
          success: ({onHide, data: {title, description, onPress}}) => (
            <NotificationComponent
              title={title}
              description={description}
              variantColor={themeColorOrDefault('success-notification')}
              iconElement={notificationIcon('check-fill', 'success')}
              onPress={onPress}
              onClose={onHide}
            />
          ),
          danger: ({onHide, data: {title, description, onPress}}) => (
            <NotificationComponent
              title={title}
              description={description}
              variantColor={themeColorOrDefault('danger-notification')}
              iconElement={notificationIcon('information-circle', 'danger')}
              onPress={onPress}
              onClose={onHide}
            />
          ),
          warning: ({onHide, data: {title, description, onPress}}) => (
            <NotificationComponent
              title={title}
              description={description}
              variantColor={themeColorOrDefault('warning-notification')}
              iconElement={notificationIcon('information-circle', 'warning')}
              onPress={onPress}
              onClose={onHide}
            />
          ),
          info: ({onHide, data: {title, description, onPress}}) => (
            <NotificationComponent
              title={title}
              description={description}
              variantColor={themeColorOrDefault('info-notification')}
              iconElement={notificationIcon('information-circle', 'info')}
              onPress={onPress}
              onClose={onHide}
            />
          ),
        }}
      />
    </>
  )
}
