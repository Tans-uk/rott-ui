import React, {useEffect, useMemo, useRef, useState, type FC} from 'react'

import {
  PanResponder,
  StyleSheet,
  useWindowDimensions,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type NativeTouchEvent,
  type PanResponderGestureState,
} from 'react-native'

import {formatMessage} from '../../../libs'
import {Icon} from '../../Icon'
import {NotificationComponent} from '../components'
import {swipeOffset, swipeOutcome} from './swipe'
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
/** A finger that rests this long before it lifts does not flick the toast away. */
const REST_MS = 100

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

  useEffect(() => {
    if (!swiped.current) progress.value = withTiming(open ? 1 : 0, MOTION)
  }, [open, progress])

  // Kept while the toast is up: a new responder would not know how far the finger has come.
  const panResponder = useMemo(() => {
    const comeBack = () => {
      x.value = reduceMotion ? 0 : withSpring(0)
      y.value = reduceMotion ? 0 : withSpring(0)
    }

    /** When the finger last moved, or came down, and how fast it was. */
    let last: {at: number; vx: number; vy: number; cameDown?: boolean} = {at: 0, vx: 0, vy: 0}

    // PanResponder measures from one move to the next. At the first one it gives a speed of almost 0,
    // and a quick flick can consist of that one alone: React Native joins the moves that wait.
    const noteMove = (event: GestureResponderEvent, gesture: PanResponderGestureState) => {
      const at = event.nativeEvent.timestamp
      const {dx, dy, vx, vy} = gesture
      last = last.cameDown ? {at, vx: dx / (at - last.at), vy: dy / (at - last.at)} : {at, vx, vy}
    }

    return PanResponder.create({
      onStartShouldSetPanResponderCapture: ({nativeEvent}) => {
        last = {at: nativeEvent.timestamp, vx: 0, vy: 0, cameDown: true}

        return false
      },
      onMoveShouldSetPanResponder: (event, gesture) => {
        noteMove(event, gesture)

        return Math.max(Math.abs(gesture.dx), Math.abs(gesture.dy)) > TAP_SLOP
      },
      onPanResponderMove: (event, gesture) => {
        noteMove(event, gesture)
        const offset = swipeOffset(gesture.dx, gesture.dy)
        x.value = offset.x
        y.value = offset.y
      },
      onPanResponderRelease: ({nativeEvent}, {dx, dy}) => {
        const {vx, vy} = nativeEvent.timestamp - last.at > REST_MS ? {vx: 0, vy: 0} : last
        const outcome = swipeOutcome({dx, dy, vx, vy})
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
    fingers.current.push(...targetTouches.map(({identifier}) => identifier))
    store.hold(id)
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
