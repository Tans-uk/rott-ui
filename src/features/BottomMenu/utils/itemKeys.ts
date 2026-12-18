import type {BottomMenuItemModel} from '../models'

/**
 * A unique key per item. An item with a testID or a title is keyed by it, so it keeps its key
 * when items are added or moved. An item with neither is keyed by its position: its icon or image
 * may change (an outline icon becoming filled for the current place) and must not remount it.
 * Each source has its own prefix, and a key already taken gets `#2`, `#3`… until it is free, so
 * repeated or look-alike titles never share a key.
 */
export const itemKeys = (items: BottomMenuItemModel[]) => {
  const used = new Set<string>()

  return items.map((item, position) => {
    const base =
      item.testID !== undefined
        ? `testID:${item.testID}`
        : item.title !== undefined
          ? `title:${item.title}`
          : `position:${position}`

    let key = base
    for (let count = 2; used.has(key); count += 1) key = `${base}#${count}`
    used.add(key)

    return {key, item}
  })
}
