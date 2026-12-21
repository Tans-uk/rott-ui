import {sideBarMetrics} from '../features/Container/utils/sideBarMetrics'
import {themeConfig} from '../providers'
import {EDGE_TOLERANCE, isOpen, type ScreenLayout} from './screenLayout'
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

/** Cuts the area at the fold: down to one half when the window spans it. */
const cutAtFold = (area: Edges, layout: ScreenLayout, side: SideStrip | null): Edges => {
  const {fold, window} = layout
  if (!fold) return area

  const vertical = fold.axis === 'vertical'
  const size = vertical ? window.width : window.height
  const before = (end: number): Edges =>
    vertical
      ? {...area, right: Math.min(area.right, end)}
      : {...area, bottom: Math.min(area.bottom, end)}
  const after = (start: number): Edges =>
    vertical
      ? {...area, left: Math.max(area.left, start)}
      : {...area, top: Math.max(area.top, start)}

  if (isOpen(layout)) {
    const middle = size / 2
    // A window spans the fold at its middle. Anywhere else it is the fold of the previous posture.
    if (fold.start > middle || fold.end < middle) return area

    // The half next to the strip, or the lower one. Half open, the fold has a margin.
    return vertical && side?.edge === 'left'
      ? before(fold.active ? fold.start : middle)
      : after(fold.active ? fold.end : middle)
  }

  // Split View: the fold is at the inner edge of the app's window.
  if (fold.active && Math.abs(fold.start) < EDGE_TOLERANCE) return after(fold.end)
  if (fold.active && Math.abs(fold.end - size) < EDGE_TOLERANCE) return before(fold.start)

  return area
}

/**
 * The area of the window that sheets, dialogs, menus and toasts are laid out in on a Duo, so that
 * they neither cross the fold nor sit under the strip at the side. It always reaches the bottom of
 * the window. Null on every other device: the whole window, as before.
 *
 * After a fold or a turn the window and the insets are right at once, while the fold and the bar's
 * edge are those of the previous posture for up to 600 ms. A fold that does not fit the window is
 * left out: overlays then use the window beside the strip until the new values arrive.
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
