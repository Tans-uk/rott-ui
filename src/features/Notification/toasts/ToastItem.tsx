import React, {useEffect, useMemo, useRef, useState, type FC} from 'react'

import {
  PanResponder,
  StyleSheet,
  useWindowDimensions,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type NativeTouchEvent,
} from 'react-native'

import {formatMessage} from '../../../libs'
import {Icon} from '../../Icon'
import {NotificationComponent} from '../components'
import {swipeOffset, swipeOutcome, type FingerPoint} from './swipe'
import {toastLook} from './toastLook'
import {TOAST_MOTION_MS, type Toast, type ToastStore} from './toastStore'
import {toastText} from './toastText'

import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated'

/** How far above its place a toast comes from and goes to. */
const SLIDE = 20
/** How far a finger may move and still tap. */
const TAP_SLOP = 10

// Never: with the system's reduced motion on, Reanimated would leave an animation out altogether,
// and the toast has to fade even then. What must not move is decided below.
const MOTION = {duration: TOAST_MOTION_MS, reduceMotion: ReduceMotion.Never}

const styles = StyleSheet.create({
  toast: {alignItems: 'center'},
})

/** React Native's types leave `targetTouches` out. */
type TouchStart = NativeTouchEvent & {targetTouches?: NativeTouchEvent[]}

interface ToastItemProps {
  store: ToastStore
  toast: Toast
  /** The distance from the top of the window to the list. */
  top: number
  /** It fades in and out in its place, and the only thing that moves it is a finger. */
  reduceMotion: boolean
}

/** One toast in the list: its motion, the swipe that closes it, and the finger that holds it. */
export const ToastItem: FC<ToastItemProps> = ({store, toast, top, reduceMotion}) => {
  const {id, open, notification} = toast
  const {width} = useWindowDimensions()

  // Asked while rendering, since the first frame depends on it: hidden before an entrance, in place
  // when the toast only comes from another window.
  const [enters] = useState(() => store.takeEntrance(id))
  const progress = useSharedValue(open && !enters ? 1 : 0)
  const x = useSharedValue(0)
  const y = useSharedValue(0)
  /** Its lower edge in the list, which an upward swipe has to take out of the window. */
  const bottom = useRef(0)
  /** A swipe takes it away already. */
  const swiped = useRef(false)
  /** The way of the finger that came down first: PanResponder knows only how fast its last step was. */
  const path = useRef<(FingerPoint & {identifier: string})[]>([])

  useEffect(() => {
    if (!swiped.current) progress.value = withTiming(open ? 1 : 0, MOTION)
  }, [open, progress])

  // Kept while the toast is up: a new responder would not know how far the finger has come.
  const panResponder = useMemo(() => {
    const comeBack = () => {
      x.value = reduceMotion ? 0 : withSpring(0)
      y.value = reduceMotion ? 0 : withSpring(0)
    }

    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, {dx, dy}) => Math.max(Math.abs(dx), Math.abs(dy)) > TAP_SLOP,
      onPanResponderMove: (_, {dx, dy}) => {
        const offset = swipeOffset(dx, dy)
        x.value = offset.x
        y.value = offset.y
      },
      onPanResponderRelease: ({nativeEvent}, {dx, dy}) => {
        const outcome = swipeOutcome({
          path: path.current,
          liftedAt: nativeEvent.timestamp,
          dx,
          dy,
        })
        if (!outcome) return comeBack()

        if (!reduceMotion) {
          swiped.current = true
          if (outcome === 'up') y.value = withTiming(-(top + bottom.current), MOTION)
          else x.value = withTiming(outcome === 'left' ? -width : width, MOTION)
        }
        store.hide(id)
      },
      onPanResponderTerminate: comeBack,
    })
  }, [store, id, top, width, reduceMotion, x, y])

  const motionStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [
      {translateX: x.value},
      {translateY: y.value + (reduceMotion ? 0 : (progress.value - 1) * SLIDE)},
    ],
  }))

  /** The fingers that came down on this toast and have not lifted yet. */
  const fingers = useRef<string[]>([])

  const letGo = () => {
    fingers.current = []
    store.release(id)
  }

  const onTouchStart = ({nativeEvent}: GestureResponderEvent) => {
    // On iOS all fingers that land at the same moment are in one event, also one on the page;
    // `targetTouches` are those on the touched view. Android sends an event for each finger.
    const {targetTouches = [nativeEvent]}: TouchStart = nativeEvent
    if (fingers.current.length === 0) path.current = targetTouches.slice(0, 1)
    fingers.current.push(...targetTouches.map(({identifier}) => identifier))
    store.hold(id)
  }

  const onTouchMove = ({nativeEvent}: GestureResponderEvent) => {
    const first = nativeEvent.changedTouches.find(
      ({identifier}) => identifier === path.current[0]?.identifier
    )
    if (first) path.current.push(first)
  }

  // `touches` are all fingers on the screen. One that rests on the page must not hold the toast:
  // nothing would tell the toast when it lifts.
  const onTouchEnd = ({nativeEvent: {touches}}: GestureResponderEvent) => {
    fingers.current = fingers.current.filter((finger) =>
      touches.some(({identifier}) => identifier === finger)
    )
    if (fingers.current.length === 0) letGo()
  }

  // Only for its own fingers: one can be on the copy of this toast in the window that takes over.
  useEffect(
    () => () => {
      if (fingers.current.length > 0) store.release(id)
    },
    [store, id]
  )

  const {title, description, variant} = notification
  const {color, icon} = toastLook(variant)
  // Also the name of the action: on iOS VoiceOver reads that one and never the label.
  const close = formatMessage('COMMON.CLOSE')

  // The store knows at once that a toast closes, a rendered `open` only after the next render: the
  // second of two quick taps must not run it again.
  const onPress = () => {
    if (store.getToasts().some((other) => other.id === id && other.open)) notification.onPress?.()
  }

  return (
    <Animated.View
      testID='toast-test-id'
      pointerEvents={open ? 'box-none' : 'none'}
      onLayout={({nativeEvent: {layout}}: LayoutChangeEvent) => {
        bottom.current = layout.y + layout.height
      }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={letGo}
      {...panResponder.panHandlers}
      style={[styles.toast, motionStyle]}>
      <NotificationComponent
        title={title}
        description={description}
        variantColor={color}
        iconElement={<Icon name={icon} width={20} height={20} mode='fill' color={color} />}
        onPress={onPress}
        onClose={() => store.hide(id)}
        accessibilityLabel={toastText(notification)}
        accessibilityRole={notification.onPress ? 'button' : undefined}
        accessibilityActions={[{name: close, label: close}]}
        onAccessibilityAction={({nativeEvent: {actionName}}) => {
          if (actionName === close) store.hide(id)
        }}
      />
    </Animated.View>
  )
}
