import type {ChipGroupItem, ChipValue} from '../models'

const has = (list: ChipValue[], value: ChipValue) => list.some((entry) => entry === value)

/**
 * Toggles `value` in a multi-select chip value list.
 *
 * The result lists the selected values of `items` in `items` order, followed by selected
 * values that are not in `items` in their previous order, so a filter list that changes
 * never drops the values the parent still holds. Values match with `===`.
 */
export function toggleChipValue<T extends ChipValue>(
  current: T[],
  value: T,
  items: ChipGroupItem<T>[]
): T[] {
  const next = has(current, value)
    ? current.filter((entry) => entry !== value)
    : [...current, value]
  const result: T[] = []
  for (const item of items) {
    if (has(next, item.value) && !has(result, item.value)) {
      result.push(item.value)
    }
  }
  const itemValues = items.map((item) => item.value)
  for (const entry of next) {
    if (!has(itemValues, entry) && !has(result, entry)) {
      result.push(entry)
    }
  }

  return result
}
