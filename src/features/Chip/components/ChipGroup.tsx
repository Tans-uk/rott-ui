import React, {useCallback, useEffect, useRef} from 'react'

import {ScrollView, StyleSheet, View, type LayoutChangeEvent} from 'react-native'

import {commonUiStyleProperties} from '../../../utils'
import type {ChipGroupItem, ChipGroupProps, ChipValue} from '../models'
import {toggleChipValue} from '../utils'
import {Chip} from './Chip'

const styles = StyleSheet.create({
  wrap: {flexDirection: 'row', flexWrap: 'wrap'},
})

type Selection = ChipValue | ChipValue[]

const sameSelection = (a: Selection, b: Selection): boolean => {
  if (Array.isArray(a) && Array.isArray(b)) {
    // Multiple mode compares as sets: a parent may reorder what we emitted.
    // Strict equality throughout, like the rest of the group (a Set or `includes` would use SameValueZero).
    const unique = (list: ChipValue[]) =>
      list.filter((entry, index) => list.findIndex((other) => other === entry) === index)
    const left = unique(a)
    const right = unique(b)

    return (
      left.length === right.length && left.every((entry) => right.some((other) => other === entry))
    )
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
  const previousValuesRef = useRef<ChipValue[]>(items.map((item) => item.value))
  const previousValueRef = useRef<Selection>(value)
  // Set by our own taps; lets us tell our own change from the parent's.
  const emittedRef = useRef<{value: Selection} | null>(null)
  // A scroll waiting for its target's position (the initial one starts unanimated).
  const pendingRef = useRef<{animated: boolean} | null>({animated: false})
  const itemsChangedRef = useRef(false)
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

  // Keep recorded positions for indexes that still exist: a chip whose frame really moved
  // fires onLayout and overwrites its entry; one whose frame did not move keeps a correct x.
  // Only the item values count as a change: an inline `items` array is new on every render.
  useEffect(() => {
    const previous = previousValuesRef.current
    const changed =
      previous.length !== items.length ||
      items.some((item, index) => item.value !== previous[index])
    if (!changed) {
      return
    }
    positionsRef.current = positionsRef.current.slice(0, items.length)
    previousValuesRef.current = items.map((item) => item.value)
    itemsChangedRef.current = true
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
      // Items changed in the same commit: the known x may be stale, so let the target's
      // next layout correct the scroll.
      if (itemsChangedRef.current) {
        pendingRef.current = {animated: true}
      }
    }
  }, [value, scrollable, scrollToSelected])

  useEffect(() => {
    itemsChangedRef.current = false
  })

  const handleLayout = (index: number, event: LayoutChangeEvent) => {
    positionsRef.current[index] = event.nativeEvent.layout.x
    const pending = pendingRef.current
    if (pending && index === firstSelectedIndex(items, value)) {
      scrollToSelected(pending.animated)
    }
  }

  // Kept until the next `value` change, so a parent that applies the tapped value later
  // (asynchronously) is still recognised as our own change.
  const markEmitted = (next: Selection) => {
    emittedRef.current = {value: next}
  }

  const select = (item: ChipGroupItem<T>) => {
    if (multiple) {
      const next = toggleChipValue(value as T[], item.value, items)
      markEmitted(next)
      ;(onChange as (value: T[]) => void)(next)

      return
    }
    if (item.value === value) {
      return
    }
    markEmitted(item.value)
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

  const commonStyle = commonUiStyleProperties(rest)

  if (!scrollable) {
    return (
      <View
        {...rootProps}
        style={[commonStyle, styles.wrap, {gap, paddingHorizontal: contentPaddingHorizontal}]}>
        {chips}
      </View>
    )
  }

  return (
    <View {...rootProps} style={commonStyle}>
      <ScrollView
        ref={scrollRef}
        testID={`${id}-scroll`}
        horizontal
        showsHorizontalScrollIndicator={false}
        // A tap on a chip reaches the chip while the keyboard is up, as in Container.
        keyboardShouldPersistTaps='handled'
        contentContainerStyle={{paddingHorizontal: contentPaddingHorizontal, gap}}>
        {chips}
      </ScrollView>
    </View>
  )
}
