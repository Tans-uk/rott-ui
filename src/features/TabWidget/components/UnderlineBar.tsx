/* eslint-disable react-native/no-inline-styles */
import React, {useEffect, useRef, useState, type FC} from 'react'

import {type LayoutChangeEvent} from 'react-native'

import {useLargeText} from '../../../hooks/useLargeText'
import {useReduceMotion} from '../../../hooks/useReduceMotion'
import {themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {Item} from '../../Item'
import {Label} from '../../Label'
import {Pressable} from '../../Pressable'
import {animateTo, getIndicatorAnchor, resolveIndicatorDuration} from '../utils'

import Animated, {useAnimatedStyle, useSharedValue} from 'react-native-reanimated'

interface UnderlineBarProps {
  testID: string
  titles: string[]
  index: number
  onSelect: (index: number) => void
  animationDuration?: number
  disabled?: boolean
  backgroundColor?: string
}

/** Underline tab bar for plain mode; mirrors the look of the pager bar (height 56, 3pt indicator). */
export const UnderlineBar: FC<UnderlineBarProps> = ({
  testID,
  titles,
  index,
  onSelect,
  animationDuration,
  disabled = false,
  backgroundColor = themeConfig.colors['grey-800'],
}) => {
  const reduceMotion = useReduceMotion()
  // Above the default text size a title wider than its tab shrinks instead of ending in "...".
  const {shrinkToFit} = useLargeText()
  const [barWidth, setBarWidth] = useState(0)
  // Derived, so a changed tab count re-sizes the indicator without a new layout pass.
  const tabWidth = titles.length > 0 ? barWidth / titles.length : 0
  const x = useSharedValue(0)
  const measured = tabWidth > 0
  // False until the indicator is first placed; the first placement does not animate from tab 0.
  const placedRef = useRef(false)

  useEffect(() => {
    if (!measured) return
    const target = index * tabWidth
    if (!placedRef.current) {
      placedRef.current = true
      x.value = target

      return
    }
    x.value = animateTo(target, resolveIndicatorDuration(animationDuration, reduceMotion))
  }, [index, tabWidth, measured, animationDuration, reduceMotion, x])

  const indicatorStyle = useAnimatedStyle(() => ({transform: [{translateX: x.value}]}))

  const onLayout = (event: LayoutChangeEvent) => {
    setBarWidth(event.nativeEvent.layout.width)
  }

  return (
    <Item
      testID={`${testID}-underline`}
      accessibilityRole='tablist'
      onLayout={onLayout}
      height={56}
      row
      style={{
        backgroundColor,
        borderBottomColor: themeConfig.colors['neutral-grey-alpha-200'],
        borderBottomWidth: display.px(1),
      }}>
      {titles.map((title, i) => {
        const selected = i === index

        return (
          <Pressable
            // eslint-disable-next-line react/no-array-index-key -- tabs are positional
            key={i}
            testID={`${testID}-tab-${i}`}
            accessibilityRole='tab'
            accessibilityLabel={title}
            accessibilityState={{selected, disabled}}
            style={{flex: 1}}
            onPress={() => {
              if (!disabled && !selected) onSelect(i)
            }}>
            <Item flex={1} justifyContentCenter alignItemsCenter>
              <Label
                fontSize='sm'
                fontWeight={700}
                fontFamily='bold'
                numberOfLines={1}
                {...shrinkToFit}
                color={
                  selected ? themeConfig.colors.white : themeConfig.colors['neutral-blue-alpha']
                }>
                {title}
              </Label>
            </Item>
          </Pressable>
        )
      })}
      {titles.length > 0 && (
        <Animated.View
          testID={`${testID}-underline-indicator`}
          pointerEvents='none'
          style={[
            {
              position: 'absolute',
              bottom: 0,
              ...getIndicatorAnchor(),
              height: 3,
              width: measured ? tabWidth : `${100 / titles.length}%`,
              backgroundColor: themeConfig.colors.primary,
            },
            indicatorStyle,
          ]}
        />
      )}
    </Item>
  )
}
