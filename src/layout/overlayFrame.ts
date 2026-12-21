import {sideBarMetrics} from '../features/Container/utils/sideBarMetrics'
import {themeConfig} from '../providers'
import {EDGE_TOLERANCE, isOpen, TWO_PANE_MIN_SIDE, type ScreenLayout} from './screenLayout'
import {getLastStripWidth} from './screenStore'
import {barEdgeOf, stripOf, type SideStrip} from './sideStrip'

/** A rectangle in the window, in points. */
export type Frame = {left: number; top: number; width: number; height: number}

type Edges = {left: number; top: number; right: number; bottom: number}

/** The left app in Split View gets a bar but no strip, so its bar's width is what it covers. */
const reservedSide = (layout: ScreenLayout): SideStrip | null => {
  const strip = stripOf(layout)
  if (strip) return strip

  const edge = themeConfig.layout?.sideBar === 'off' ? null : barEdgeOf(layout)

  return edge && {edge, width: getLastStripWidth() ?? sideBarMetrics.defaultWidth()}
}

/** The reported fold when it crosses the middle of the window; elsewhere it is an old one. */
const foldAtMiddle = (layout: ScreenLayout) => {
  const {fold, window} = layout
  if (!fold || !isOpen(layout)) return null

  const middle = (fold.axis === 'vertical' ? window.width : window.height) / 2

  return fold.start <= middle && middle <= fold.end ? fold : null
}

/** Functions that cut the area across an axis and keep what is before or after a point on it. */
const cutters = (area: Edges, vertical: boolean) => ({
  before: (end: number): Edges =>
    vertical
      ? {...area, right: Math.min(area.right, end)}
      : {...area, bottom: Math.min(area.bottom, end)},
  after: (start: number): Edges =>
    vertical
      ? {...area, left: Math.max(area.left, start)}
      : {...area, top: Math.max(area.top, start)},
})

/** Cuts the area at the fold: down to one half when the window spans it. */
const cutAtFold = (area: Edges, layout: ScreenLayout, side: SideStrip | null): Edges => {
  const {
    fold,
    window: {width, height},
  } = layout
  const crossing = foldAtMiddle(layout)

  if (crossing || Math.min(width, height) >= TWO_PANE_MIN_SIDE) {
    // The fold crosses the longer side, also while it is not reported yet.
    const vertical = crossing ? crossing.axis === 'vertical' : width > height
    const {before, after} = cutters(area, vertical)
    const middle = (vertical ? width : height) / 2

    // The half next to the strip, or the lower one. Half open, the fold has a margin.
    return vertical && side?.edge === 'left'
      ? before(crossing?.active ? crossing.start : middle)
      : after(crossing?.active ? crossing.end : middle)
  }

  if (!fold?.active) return area

  // Split View: the fold is at the inner edge of the app's window.
  const vertical = fold.axis === 'vertical'
  const {before, after} = cutters(area, vertical)
  if (Math.abs(fold.start) < EDGE_TOLERANCE) return after(fold.end)
  if (Math.abs(fold.end - (vertical ? width : height)) < EDGE_TOLERANCE) return before(fold.start)

  return area
}

/**
 * The area of the window that sheets, dialogs, menus and toasts are laid out in on a Duo, so that
 * they neither cross the fold nor sit under the strip at the side. It always reaches the bottom of
 * the window. Null on every other device: the whole window, as before.
 *
 * After a fold or a turn the window and the insets are right at once, while the fold and the bar's
 * edge are those of the previous posture for up to 600 ms. A fold that does not fit the window is
 * left out. An unfolded window is cut at its own middle all the same; only the margin of a half
 * open fold arrives late. Any other window is used beside the strip.
 */
export const overlayFrame = (layout: ScreenLayout): Frame | null => {
  if (!layout.isDuo) return null

  const {width, height} = layout.window
  const side = reservedSide(layout)
  const whole: Edges = {left: 0, top: 0, right: width, bottom: height}
  const beside: Edges = {
    ...whole,
    ...(side?.edge === 'left' ? {left: side.width} : undefined),
    ...(side?.edge === 'right' ? {right: width - side.width} : undefined),
  }
  const {left, top, right, bottom} =
    [cutAtFold(beside, layout, side), beside].find(
      (area) => area.right > area.left && area.bottom > area.top
    ) ?? whole

  return {left, top, width: right - left, height: bottom - top}
}
