import {
  foldAtMiddle,
  TWO_PANE_MIN_SIDE,
  TWO_PANE_MIN_WIDTH,
  type ScreenLayout,
} from '../../../layout/screenLayout'
import {stripOf} from '../../../layout/sideStrip'

/** `columns`: side by side. `rows`: the first above the second. `single`: one at a time. */
export type PaneArrangement = 'single' | 'columns' | 'rows'

/** The component in the window, in points; x is from the left in every writing direction. */
export type Box = {x: number; y: number; width: number; height: number}

/** With less than this of the lower pane above the keyboard, in points, a form has no room. */
export const MIN_ABOVE_KEYBOARD = 200

export type PaneSplit = {
  /** The width of the first pane in columns, its height in rows. The second takes the rest. */
  firstSize: number
  /** Inner space beside the fold while the phone is half open, else 0. */
  firstPadding: number
  secondPadding: number
}

/**
 * How many panes the window has room for. Read from the window alone: it is right at once when a
 * Duo unfolds, while the fold arrives later.
 */
export const paneArrangement = ({isDuo, window}: ScreenLayout): PaneArrangement => {
  const {width, height} = window
  if (Math.min(width, height) < TWO_PANE_MIN_SIDE) return 'single'
  if (isDuo) return width > height ? 'columns' : 'rows'

  return width >= TWO_PANE_MIN_WIDTH ? 'columns' : 'single'
}

/**
 * Where a component that fills its screen is, until it is measured: the window without the side
 * strip and the top inset, which a Container keeps free.
 */
export const restingBox = (layout: ScreenLayout): Box => {
  const {window, insets} = layout
  const strip = stripOf(layout)

  return {
    x: strip?.edge === 'left' ? strip.width : 0,
    y: insets.top,
    width: window.width - (strip?.width ?? 0),
    height: window.height - insets.top,
  }
}

/**
 * Where two visible panes meet: at the middle of the window, which is where a Duo folds, or at
 * the middle of the component when the window's is not inside it.
 */
export const paneSplit = (
  arrangement: 'columns' | 'rows',
  box: Box,
  layout: ScreenLayout,
  isRTL: boolean
): PaneSplit => {
  const columns = arrangement === 'columns'
  const middle = (columns ? layout.window.width : layout.window.height) / 2
  const [start, size] = columns ? [box.x, box.width] : [box.y, box.height]
  const before = middle - start

  if (before <= 0 || before >= size) {
    return {firstSize: size / 2, firstPadding: 0, secondPadding: 0}
  }

  const fold = foldAtMiddle(layout)
  const isActive = fold?.active && fold.axis === (columns ? 'vertical' : 'horizontal')
  // What lies left of the middle, or above it, and what lies on the other side.
  const near = {size: before, padding: isActive ? middle - fold.start : 0}
  const far = {size: size - before, padding: isActive ? fold.end - middle : 0}
  // A row starts at the right in a right-to-left layout.
  const [first, second] = columns && isRTL ? [far, near] : [near, far]

  return {firstSize: first.size, firstPadding: first.padding, secondPadding: second.padding}
}

/** Whether the keyboard, by its top in the window, takes the lower of two stacked panes. */
export const takesLowerPane = (keyboardTop: number, box: Box, {firstSize}: PaneSplit): boolean =>
  keyboardTop - (box.y + firstSize) < MIN_ABOVE_KEYBOARD
