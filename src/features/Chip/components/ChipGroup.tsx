import React, {useCallback, useEffect, useRef} from 'react'

import {ScrollView, StyleSheet, View, type LayoutChangeEvent} from 'react-native'

import type {ChipGroupItem, ChipGroupProps, ChipValue} from '../models'
import {toggleChipValue} from '../utils'
import {Chip} from './Chip'

const styles = StyleSheet.create({
  wrap: {flexDirection: 'row', flexWrap: 'wrap'},
})

type Selection = ChipValue | ChipValue[]

const sameSelection = (a: Selection, b: Selection): boolean => {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((entry, index) => entry === b[index])
  }

  return a === b
}

const firstSelectedIndex = (items: ChipGroupItem<ChipValue>[], value: Selection): number =>
  items.findIndex((item) =>
    Array.isArray(value) ? value.some((entry) => entry === item.value) : item.value === value
  )

/**
 * ChipGroup - single or multi select row of chips
 *
 * @param items Chips to render: `value`, `label`, plus optional `icon`, `leading`, `count`, `disabled`, `removable`, `testID`
 * @param value Selected value (single) or values (`multiple`)
 * @param onChange Called with the new value (single) or values (`multiple`)
 * @param multiple Allows several chips to be selected
 * @param onRemove Shows a remove button on every chip whose item is not `removable: false`
 * @param scrollable One horizontal scrolling row (default `true`); otherwise chips wrap
 * @param gap Space between chips (default `8`)
 * @param contentPaddingHorizontal Horizontal padding of the content (default `0`)
 * @param appearance Passed to every chip (default `outline`)
 * @param tone Passed to every chip (default `primary`)
 * @param size Passed to every chip (default `md`)
 * @param showCheckmark Passed to every chip (default `false`)
 * @param maxCount Passed to every chip (default `99`)
 *
 * @returns The rendered group
 */
export function ChipGroup<T extends ChipValue>(props: ChipGroupProps<T>) {
  const {
    items,
    onRemove,
    scrollable = true,
    gap = 8,
    contentPaddingHorizontal = 0,
    appearance,
    tone,
    size,
    showCheckmark,
    maxCount,
    accessibilityLabel,
    testID,
    multiple,
    value,
    onChange,
    ...rest
  } = props
  const id = testID ?? 'chip-group'

  const scrollRef = useRef<ScrollView>(null)
  // Chip x positions by item index; `undefined` until measured or after the item moved.
  const positionsRef = useRef<(number | undefined)[]>([])
  const previousItemsRef = useRef<ChipGroupItem<T>[]>(items)
  const previousValueRef = useRef<Selection>(value)
  // Set by our own taps; lets us tell our own change from the parent's.
  const emittedRef = useRef<{value: Selection} | null>(null)
  // A scroll waiting for its target's position (the initial one starts unanimated).
  const pendingRef = useRef<{animated: boolean} | null>({animated: false})
  const latestRef = useRef({items, value, contentPaddingHorizontal})
  latestRef.current = {items, value, contentPaddingHorizontal}

  const scrollToSelected = useCallback((animated: boolean) => {
    const current = latestRef.current
    const index = firstSelectedIndex(current.items, current.value)
    if (index < 0) {
      pendingRef.current = null

      return
    }
    const x = positionsRef.current[index]
    if (x === undefined) {
      pendingRef.current = {animated}

      return
    }
    pendingRef.current = null
    scrollRef.current?.scrollTo({
      x: Math.max(0, x - current.contentPaddingHorizontal),
      animated,
    })
  }, [])

  // Positions of chips from the first changed index on are stale; they re-measure on layout.
  useEffect(() => {
    const previous = previousItemsRef.current
    if (previous === items) {
      return
    }
    let firstChanged = 0
    while (
      firstChanged < items.length &&
      firstChanged < previous.length &&
      items[firstChanged]?.value === previous[firstChanged]?.value
    ) {
      firstChanged += 1
    }
    positionsRef.current = positionsRef.current.slice(0, firstChanged)
    previousItemsRef.current = items
  }, [items])

  useEffect(() => {
    if (sameSelection(previousValueRef.current, value)) {
      return
    }
    previousValueRef.current = value
    const emitted = emittedRef.current
    emittedRef.current = null
    if (emitted && sameSelection(emitted.value, value)) {
      pendingRef.current = null

      return
    }
    if (scrollable) {
      scrollToSelected(true)
    }
  }, [value, scrollable, scrollToSelected])

  const handleLayout = (index: number, event: LayoutChangeEvent) => {
    positionsRef.current[index] = event.nativeEvent.layout.x
    const pending = pendingRef.current
    if (pending && index === firstSelectedIndex(items, value)) {
      scrollToSelected(pending.animated)
    }
  }

  const select = (item: ChipGroupItem<T>) => {
    if (multiple) {
      const next = toggleChipValue(value as T[], item.value, items)
      emittedRef.current = {value: next}
      ;(onChange as (value: T[]) => void)(next)

      return
    }
    if (item.value === value) {
      return
    }
    emittedRef.current = {value: item.value}
    ;(onChange as (value: T) => void)(item.value)
  }

  const chips = items.map((item, index) => {
    const chipId = item.testID ?? `${id}-item-${index}`
    const selected = multiple
      ? (value as T[]).some((entry) => entry === item.value)
      : item.value === value

    return (
      <View
        // Index keys on purpose: values such as `1` and `'1'` stringify alike.
        // eslint-disable-next-line react/no-array-index-key
        key={index}
        testID={`${chipId}-wrapper`}
        onLayout={scrollable ? (event) => handleLayout(index, event) : undefined}>
        <Chip
          testID={chipId}
          label={item.label}
          selected={selected}
          onPress={() => select(item)}
          disabled={item.disabled}
          appearance={appearance}
          tone={tone}
          size={size}
          icon={item.icon}
          leading={item.leading}
          showCheckmark={showCheckmark}
          count={item.count}
          maxCount={maxCount}
          onRemove={onRemove && item.removable !== false ? () => onRemove(item.value) : undefined}
          accessibilityRole={multiple ? 'checkbox' : 'radio'}
        />
      </View>
    )
  })

  const rootProps = {
    ...rest,
    testID: id,
    accessibilityLabel,
    accessibilityRole: multiple ? undefined : ('radiogroup' as const),
  }

  if (!scrollable) {
    return (
      <View
        {...rootProps}
        style={[styles.wrap, {gap, paddingHorizontal: contentPaddingHorizontal}]}>
        {chips}
      </View>
    )
  }

  return (
    <View {...rootProps}>
      <ScrollView
        ref={scrollRef}
        testID={`${id}-scroll`}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{paddingHorizontal: contentPaddingHorizontal, gap}}>
        {chips}
      </ScrollView>
    </View>
  )
}
