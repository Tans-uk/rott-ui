import React, {useEffect, useRef, type FC, type ReactNode} from 'react'

import {AccessibilityInfo, StyleSheet} from 'react-native'

import {themeConfig} from '../../../providers'
import {SHEET_ANIMATION_DURATION} from '../constants'
import type {ModalProps} from '../models'
import {
  closingSheets,
  enteredSheets,
  liveSheetProgress,
  presentedSheets,
  sheetProgress,
} from '../utils/sheetMotionState'

import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'

interface SheetMotionProps {
  /** The modal's object in the provider's stack: the key of its entered / closing state. */
  modal: ModalProps
  closing: boolean
  /** The distance the card travels; the same one the slide-to-close drag uses. */
  sheetHeight: number
  /** The slide-to-close drag offset, which the scrim follows. */
  dragY: SharedValue<number>
  /** Called once the exit has finished, to take the modal out of the stack. */
  onExited: (modal: ModalProps) => void
  /**
   * Renders the outside-tap area and the sheet; `bodyStyle` goes on the view that holds the card,
   * which takes no touches while `closing` is set.
   */
  children: (bodyStyle: object, closing: boolean) => ReactNode
}

/**
 * Slides the sheet's card and fades a scrim it draws itself, on entrance and on exit. Rendered
 * with the modal's id as key, so a component instance that switches to another modal starts over.
 * @internal
 */
export const SheetMotion: FC<SheetMotionProps> = ({
  modal,
  closing,
  sheetHeight,
  dragY,
  onExited,
  children,
}) => {
  // Read at mount: a sheet that already entered (a remount while it stays on screen) starts shown,
  // so there is no frame without it; one remounted while it closes starts where its exit got to.
  const progress = useSharedValue(
    closingSheets.has(modal) && sheetProgress.has(modal)
      ? sheetProgress.get(modal)!
      : enteredSheets.has(modal)
        ? 1
        : 0
  )
  const reduceMotion = useSharedValue(0)

  // A sheet without a height (Modal's default height is 0) has no distance to travel: it fades
  // like a sheet under reduce motion, and its scrim must not divide by that height.
  const hasTravel = sheetHeight > 0

  const scrimStyle = useAnimatedStyle(
    () => ({
      opacity:
        progress.value * (hasTravel ? 1 - Math.min(Math.max(dragY.value / sheetHeight, 0), 1) : 1),
    }),
    [sheetHeight]
  )

  // The drag offset always applies; the entrance adds its own travel unless motion is reduced
  // (or there is no travel), in which case the card only fades.
  const bodyStyle = useAnimatedStyle(() => {
    const fadeOnly = reduceMotion.value || !hasTravel

    return {
      transform: [
        {
          translateY: dragY.value + (fadeOnly ? 0 : (1 - progress.value) * sheetHeight),
        },
      ],
      opacity: fadeOnly ? progress.value : 1,
    }
  }, [sheetHeight])

  useEffect(() => {
    presentedSheets.add(modal)
    liveSheetProgress.set(modal, progress)
    const entered = enteredSheets.has(modal)
    let active = true
    // Asked on every mount, also when the entrance is not replayed, so the exit honours it.
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        // StrictMode's first, discarded run ends here, so only the live run marks it entered.
        if (!active) return
        reduceMotion.value = reduce ? 1 : 0
        if (entered || enteredSheets.has(modal) || closingSheets.has(modal)) return
        enteredSheets.add(modal)
        progress.value = withTiming(1, {duration: SHEET_ANIMATION_DURATION})
      })

    return () => {
      active = false
      // A remount in the same commit has already registered its own value.
      if (liveSheetProgress.get(modal) === progress) liveSheetProgress.delete(modal)
      // For a remount in a later commit. One in this commit has already rendered, from the value
      // the provider noted before the stack changed (rememberSheetProgress).
      if (closingSheets.has(modal)) sheetProgress.set(modal, progress.value)
    }
  }, [])

  const wasClosing = useRef(false)
  useEffect(() => {
    if (closing) {
      wasClosing.current = true
      const finish = () => onExited(modal)

      // A slide-to-close drag has already moved the card out: nothing left to animate. Without a
      // height a drag offset of 0 would pass this check, so such a sheet always runs its exit.
      if (hasTravel && dragY.value >= sheetHeight) {
        progress.value = 0
        finish()

        return
      }

      progress.value = withTiming(0, {duration: SHEET_ANIMATION_DURATION}, (finished) => {
        // Cancelled by a re-show of the same id, which keeps the sheet on purpose.
        if (finished) runOnJS(finish)()
      })
    } else if (wasClosing.current) {
      // Shown again while it was leaving: turn back from where the exit got to.
      wasClosing.current = false
      progress.value = withTiming(1, {duration: SHEET_ANIMATION_DURATION})
    }
  }, [closing])

  return (
    <>
      <Animated.View
        testID='modal-sheet-scrim-test-id'
        pointerEvents='none'
        style={[
          StyleSheet.absoluteFill,
          {backgroundColor: themeConfig.colors['neutral-alpha-700']},
          scrimStyle,
        ]}
      />
      {children(bodyStyle, closing)}
    </>
  )
}
