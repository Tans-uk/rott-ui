import React, {useEffect, useRef, useState, type FC} from 'react'

import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from 'react-native'

import {useLargeText} from '../../../hooks/useLargeText'
import {useReduceMotion} from '../../../hooks/useReduceMotion'
import {themeConfig} from '../../../providers'
import type {TThemeTone} from '../../../theme/theme'
import {Label} from '../../Label'
import type {TabWidgetAppearance, TabWidgetFit} from '../models'
import {
  SEGMENT_MIN_HEIGHT,
  SEGMENT_PADDING_HORIZONTAL,
  SEGMENT_RADIUS,
  SEGMENTED_DISABLED_OPACITY,
  SEGMENTED_SCROLL_THRESHOLD,
  TRACK_PADDING,
  TRACK_RADIUS,
} from '../styles/SegmentedBar.style'
import {animateTo, getIndicatorAnchor, getSegmentColors, resolveIndicatorDuration} from '../utils'

import Animated, {useAnimatedStyle, useSharedValue} from 'react-native-reanimated'

interface SegmentedBarProps {
  testID: string
  titles: string[]
  index: number
  onSelect: (index: number) => void
  appearance?: TabWidgetAppearance
  tone?: TThemeTone
  fit?: TabWidgetFit
  animationDuration?: number
  disabled?: boolean
  backgroundColor?: string
}

interface Frame {
  x: number
  width: number
}

// Platform.select has no default branch; spread keeps the style object valid elsewhere.
// Built lazily: themeConfig is not populated yet when this module is first imported (the
// providers <-> features import cycle), so it must not be read at module scope.
//
// Android gets a boxShadow, not elevation. Elevation lifts the indicator above the labels, and
// lifting the labels in turn (they have a rounded outline but no background) makes Android paint
// their shadow through them: a grey frame inside every tab. A boxShadow does not change the
// drawing order, so the labels, drawn after the indicator, stay on top. Apps on the old
// architecture, and Android older than 9 (API 28; MIN_OUTSET_BOX_SHADOW_SDK_VERSION in React
// Native), get a flat indicator on Android.
const getShadowStyle = () => ({
  ...Platform.select({
    ios: {
      shadowColor: themeConfig.colors['neutral-shadow-300'],
      shadowOpacity: 1,
      shadowRadius: 3,
      shadowOffset: {width: 0, height: 1},
    },
    android: {
      boxShadow: [
        {offsetX: 0, offsetY: 1, blurRadius: 3, color: themeConfig.colors['neutral-shadow-300']},
      ],
    },
  }),
})

const styles = StyleSheet.create({
  content: {flexDirection: 'row'},
  indicator: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: SEGMENT_RADIUS,
  },
  segment: {
    minHeight: SEGMENT_MIN_HEIGHT,
    paddingHorizontal: SEGMENT_PADDING_HORIZONTAL,
    borderRadius: SEGMENT_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
  },
  equal: {flex: 1},
  track: {padding: TRACK_PADDING, borderRadius: TRACK_RADIUS},
  disabled: {opacity: SEGMENTED_DISABLED_OPACITY},
})

/** Segmented control bar: a track with a sliding indicator behind the selected segment. */
export const SegmentedBar: FC<SegmentedBarProps> = ({
  testID,
  titles,
  index,
  onSelect,
  appearance = 'outline',
  tone = 'neutral',
  fit = 'equal',
  animationDuration,
  disabled = false,
  backgroundColor,
}) => {
  const reduceMotion = useReduceMotion()
  // Above the default text size a title wider than its segment shrinks instead of ending in "...".
  const {shrinkToFit} = useLargeText()
  const colors = getSegmentColors({appearance, tone, backgroundColor})
  const scrolling = titles.length > SEGMENTED_SCROLL_THRESHOLD
  const [frames, setFrames] = useState<(Frame | undefined)[]>([])
  const x = useSharedValue(0)
  const width = useSharedValue(0)
  // The frame the indicator was last sent to; null until the first placement.
  const placedRef = useRef<Frame | null>(null)
  const scrollRef = useRef<ScrollView>(null)
  // 0 until the ScrollView reports its own layout; centring needs it, so scrolling waits.
  const [viewport, setViewport] = useState(0)
  const emittedRef = useRef<number | null>(null)
  const pendingScrollRef = useRef(true)
  const firstIndexRef = useRef(true)

  // A shrunk titles list can leave stale frames behind; only frames of existing titles count.
  const selected = index >= 0 && index < titles.length ? frames[index] : undefined
  const selectedX = selected?.x
  const selectedWidth = selected?.width

  useEffect(() => {
    if (selectedX === undefined || selectedWidth === undefined) return
    const last = placedRef.current
    if (last && last.x === selectedX && last.width === selectedWidth) return
    placedRef.current = {x: selectedX, width: selectedWidth}
    if (!last) {
      // First placement: no animation from the origin.
      x.value = selectedX
      width.value = selectedWidth

      return
    }
    const duration = resolveIndicatorDuration(animationDuration, reduceMotion)
    x.value = animateTo(selectedX, duration)
    width.value = animateTo(selectedWidth, duration)
  }, [selectedX, selectedWidth, animationDuration, reduceMotion, x, width])

  // An index equal to what this bar emitted is its own change and does not scroll.
  useEffect(() => {
    if (firstIndexRef.current) {
      firstIndexRef.current = false

      return
    }
    pendingScrollRef.current = emittedRef.current !== index
    emittedRef.current = null
  }, [index])

  useEffect(() => {
    if (!pendingScrollRef.current || selectedX === undefined || selectedWidth === undefined) return
    if (!scrolling) {
      pendingScrollRef.current = false

      return
    }
    // Stays pending until the viewport is measured; this effect re-runs when it is.
    if (viewport <= 0) return
    pendingScrollRef.current = false
    const centered = selectedX - (viewport - selectedWidth) / 2
    scrollRef.current?.scrollTo({x: Math.max(0, centered), animated: true})
  }, [index, selectedX, selectedWidth, scrolling, viewport])

  const indicatorStyle = useAnimatedStyle(() => ({
    width: width.value,
    transform: [{translateX: x.value}],
  }))

  const onSegmentLayout = (i: number) => (event: LayoutChangeEvent) => {
    const {x: layoutX, width: layoutWidth} = event.nativeEvent.layout
    setFrames((current) => {
      const previous = current[i]
      if (previous && previous.x === layoutX && previous.width === layoutWidth) return current
      const next = current.slice()
      next[i] = {x: layoutX, width: layoutWidth}

      return next
    })
  }

  const content = (
    <View style={styles.content}>
      {selected !== undefined && (
        <Animated.View
          testID={`${testID}-segment-indicator`}
          pointerEvents='none'
          style={[
            styles.indicator,
            getIndicatorAnchor(),
            appearance === 'outline' && getShadowStyle(),
            {
              backgroundColor: colors.indicator,
              ...(colors.indicatorBorder
                ? {borderWidth: 1, borderColor: colors.indicatorBorder}
                : null),
            },
            indicatorStyle,
          ]}
        />
      )}
      {titles.map((title, i) => {
        const isSelected = i === index

        return (
          <Pressable
            // eslint-disable-next-line react/no-array-index-key -- segments are positional
            key={i}
            testID={`${testID}-segment-${i}`}
            accessibilityRole='tab'
            accessibilityLabel={title}
            accessibilityState={{selected: isSelected, disabled}}
            onLayout={onSegmentLayout(i)}
            style={[styles.segment, !scrolling && fit === 'equal' && styles.equal]}
            onPress={() => {
              if (disabled || isSelected) return
              emittedRef.current = i
              onSelect(i)
            }}>
            <Label
              fontSize='sm'
              fontWeight={isSelected ? 700 : 400}
              numberOfLines={1}
              ellipsizeMode='tail'
              {...shrinkToFit}
              flex={0}
              color={isSelected ? colors.selectedText : colors.unselectedText}>
              {title}
            </Label>
          </Pressable>
        )
      })}
    </View>
  )

  return (
    <View
      testID={`${testID}-segmented`}
      accessibilityRole='tablist'
      style={[styles.track, {backgroundColor: colors.track}, disabled && styles.disabled]}>
      {scrolling ? (
        <ScrollView
          ref={scrollRef}
          testID={`${testID}-segment-scroll`}
          horizontal
          showsHorizontalScrollIndicator={false}
          onLayout={(event) => {
            setViewport(event.nativeEvent.layout.width)
          }}>
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </View>
  )
}
