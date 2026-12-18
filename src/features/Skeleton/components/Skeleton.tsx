import React, {useEffect, useState, type FC} from 'react'

import {AccessibilityInfo, StyleSheet} from 'react-native'

import {themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {Item} from '../../Item'
import type {SkeletonStyleProps} from '../models'

import LinearGradient from 'react-native-linear-gradient'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'

interface SkeletonProps extends SkeletonStyleProps {
  show: boolean
  noAnimation?: boolean
  testID?: string
  colors?: (string | number)[]
  backgroundColor?: string
}

/**
 *
 * @param width Genislik - **Zorunlu**
 * @param height Yukseklik - **Zorunlu**
 * @param radius Radius - `default: 4px`
 * @param show Renderlanma durumu - `default: false`
 * @return
 */
export const Skeleton: FC<SkeletonProps> = ({
  testID,
  width,
  height,
  radius = 4,
  noAnimation = false,
  show = false,
  colors = [
    themeConfig.colors['grey-100'],
    themeConfig.colors.white,
    themeConfig.colors['grey-100'],
  ] as (string | number)[],
  backgroundColor = themeConfig.colors['grey-100'],
}) => {
  const animatedValue = useSharedValue(0)
  const animationWidth = display.px(width as number)

  const animatedGradientStyle = useAnimatedStyle(() => {
    return {
      ...StyleSheet.absoluteFillObject,
      flexDirection: 'row' as const,
      transform: [
        {
          translateX: animatedValue.value * animationWidth * 2 - animationWidth,
        },
      ],
    }
  }, [])

  const getGradientProps = (_width: number) => ({
    start: {x: 0, y: 0},
    end: {x: 1, y: 0},
    style: {...StyleSheet.absoluteFillObject, _width},
  })

  // null until the system setting is read, so the shimmer never starts against reduce motion.
  // Only a skeleton that may shimmer reads it: a still or hidden one has no use for the answer,
  // and setting it would draw the skeleton again for nothing.
  const mayShimmer = show && !noAnimation
  const [reduceMotion, setReduceMotion] = useState<boolean | null>(null)
  useEffect(() => {
    if (!mayShimmer) return

    let active = true
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((enabled) => {
        if (active) setReduceMotion(enabled)
      })
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion)

    return () => {
      active = false
      subscription?.remove()
      // Unknown again: the setting may change while nothing listens, so the next shimmer waits
      // for a fresh answer.
      setReduceMotion(null)
    }
  }, [mayShimmer])

  useEffect(() => {
    if (!show) return

    // A still placeholder: the gradient waits off to the side and the background shows. Setting
    // the value also stops a shimmer that is running.
    if (noAnimation || reduceMotion !== false) {
      animatedValue.value = 0

      return
    }

    animatedValue.value = withRepeat(
      withTiming(1, {
        duration: 1400,
        easing: Easing.ease,
      }),
      // -1 repeats the animation forever. 0 runs it once, and any n runs it n times.
      -1,
      false
    )
  }, [show, noAnimation, reduceMotion])

  if (!show) return null

  return (
    <Item
      testID={testID}
      width={width}
      height={height}
      borderRadius={radius}
      overflowHidden
      backgroundColor={backgroundColor}>
      <Animated.View style={animatedGradientStyle}>
        <LinearGradient
          {...getGradientProps(width!)}
          style={{
            width: width ? display.px(width) : undefined,
            height: height ? display.px(height) : undefined,
          }}
          colors={colors}
        />
      </Animated.View>
    </Item>
  )
}
