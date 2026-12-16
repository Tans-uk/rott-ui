import React, {useEffect, useMemo, useRef, useState, type FC} from 'react'

import {View, type Insets} from 'react-native'

import {useRottContext} from '../../../hooks/useRottContext'
import {themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {Item} from '../../Item'
import {Pressable} from '../../Pressable'
import {ToggleStyles} from '../style'

import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

export type ToggleSize = 'sm' | 'md'

export interface ToggleProps {
  testID?: string
  isOn?: boolean
  onToggleChange?: (checked: boolean) => void
  disabled?: boolean
  /** Track size. `md` is the original 64x32 switch, `sm` is 52x32. Defaults to `md`. */
  size?: ToggleSize
  accessibilityLabel?: string
  accessibilityHint?: string
  /** Extends the press target of the switch. Ignored when `interactive` is `false`. */
  hitSlop?: Insets | number
  /**
   * @internal Used by `ToggleRow`. When `false` the switch ignores presses and is not an
   * accessibility element, because the owning row is the press target and the focus stop.
   */
  interactive?: boolean
}

export const Toggle: FC<ToggleProps> = ({
  testID,
  isOn,
  onToggleChange,
  disabled,
  size = 'md',
  accessibilityLabel,
  accessibilityHint,
  hitSlop,
  interactive = true,
}) => {
  // Only used while `isOn` is undefined (uncontrolled); a defined `isOn` always wins.
  const [internalOn, setInternalOn] = useState(false)
  const currentOn = isOn ?? internalOn
  const lastDefinedOn = useRef(isOn)
  const animatedValue = useSharedValue(isOn === true ? 1 : 0)
  // The sizes below follow the reference device, which a config change moves under a mounted Toggle.
  const config = useRottContext()
  const [marginStart, marginEnd] =
    size === 'sm' ? [display.px(3), display.px(23)] : [display.px(4), display.px(36)]
  // Keyed on the two numbers, so useAnimatedStyle gets a new range only when they change.
  const marginRange = useMemo(() => [marginStart, marginEnd], [marginStart, marginEnd])
  // ToggleStyles reads the config itself, so it is rebuilt whenever the provider's context changes.
  const styles = useMemo(() => ToggleStyles(size), [size, config])
  const trackWidth = size === 'sm' ? 52 : 64

  const moveToggleStyle = useAnimatedStyle(
    () => ({
      marginLeft: interpolate(animatedValue.value, [0, 1], marginRange, 'clamp'),
    }),
    [marginRange]
  )

  const moveToggleBackgroundColorStyle = useAnimatedStyle(
    () => ({
      backgroundColor:
        animatedValue.value > 0.5 ? themeConfig.colors.primary : themeConfig.colors['grey-200'],
    }),
    []
  )

  const animateToggle = (isChecked: boolean) => {
    animatedValue.value = withTiming(isChecked ? 1 : 0, {
      duration: 100,
      easing: Easing.linear,
    })
  }

  const handleToggle = (isChecked: boolean) => {
    // Controlled (`isOn` set): the `isOn` effect animates, so a parent that rejects the change
    // leaves the thumb where it was. Uncontrolled: animate right away.
    if (isOn === undefined) {
      setInternalOn(isChecked)
      animateToggle(isChecked)
    }
    onToggleChange?.(isChecked)
  }

  useEffect(() => {
    if (isOn === undefined) {
      // Going uncontrolled: carry the last controlled state over instead of resetting to off.
      if (lastDefinedOn.current !== undefined) setInternalOn(lastDefinedOn.current)

      return
    }
    lastDefinedOn.current = isOn
    animateToggle(isOn)
  }, [isOn])

  const track = (
    <Animated.View
      testID='toggle-test-id'
      style={[
        styles.toggleContainer,
        ...(disabled ? [styles.toggleDisabled] : []),
        moveToggleBackgroundColorStyle,
      ]}>
      <Animated.View style={[styles.toggleWheelStyle, moveToggleStyle]} />
    </Animated.View>
  )

  return (
    <Item
      testID={testID}
      row
      alignItemsCenter
      width={trackWidth}
      height={32}
      maxWidth={trackWidth}
      maxHeight={32}>
      {interactive ? (
        <Pressable
          onPress={() => !disabled && handleToggle(!currentOn)}
          testID='toggle-container-test-id'
          accessibilityRole='switch'
          accessibilityState={{checked: currentOn, disabled: disabled === true}}
          accessibilityLabel={accessibilityLabel}
          accessibilityHint={accessibilityHint}
          hitSlop={hitSlop}>
          {track}
        </Pressable>
      ) : (
        <View testID='toggle-container-test-id' accessible={false} pointerEvents='none'>
          {track}
        </View>
      )}
    </Item>
  )
}
