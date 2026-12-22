import {isOpen, type ScreenLayout} from './screenLayout'

export type SideEdge = 'left' | 'right'

/** The side is physical: the strip stays where it is in a right-to-left language. */
export type SideStrip = {edge: SideEdge; width: number}

/**
 * The strip the system reserves at a side of a Duo's window. Read from the insets, which are right
 * at once after a fold or a turn, while the native values are the previous posture's for up to
 * 600 ms.
 */
export const stripOf = ({isDuo, insets}: ScreenLayout): SideStrip | null => {
  if (!isDuo) return null
  if (insets.right > 0) return {edge: 'right', width: insets.right}
  if (insets.left > 0) return {edge: 'left', width: insets.left}

  return null
}

/**
 * The side for a vertical bar; null: bars are horizontal. The system says whether there is one,
 * and the strip says where, so a side that is not up to date yet draws no bar in the wrong place.
 *
 * The left app in Split View is told to put a bar on its left but gets no strip. A turn to upright
 * gives the same two values for a moment. The fold tells them apart: it touches the edge of an
 * app's window in Split View, lies inside an upright window, and is missing when the phone was
 * closed before.
 */
export const barEdgeOf = (layout: ScreenLayout): SideEdge | null => {
  if (!layout.isDuo || !layout.sideBarEdge) return null

  const strip = stripOf(layout)
  if (strip) return strip.edge

  return layout.sideBarEdge === 'left' && layout.fold !== null && !isOpen(layout) ? 'left' : null
}

/**
 * Whether the system names an edge for a vertical bar but reserves no strip there: the left app in
 * Split View. The window's insets are 0 at that side, but UIKit still pushes the content of a
 * scroll view that touches the edge in by the width of a bar, when its
 * `contentInsetAdjustmentBehavior` is 'always'.
 */
export const isBarEdgeUnreserved = (layout: ScreenLayout): boolean =>
  barEdgeOf(layout) !== null && stripOf(layout) === null
