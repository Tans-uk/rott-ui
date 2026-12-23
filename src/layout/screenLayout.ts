import {type EdgeInsets} from 'react-native-safe-area-context'

export type Size = {width: number; height: number}

/** What the native module reports. Null instead of a state means there is no native module. */
export type NativeScreenState = {
  /** Describes the device, not the posture: once true, it stays true while the app runs. */
  isDuo: boolean
  /** The physical side, whatever the writing direction. */
  sideBarEdge: 'left' | 'right' | null
  /** The height of the status area at the top of the strip; 0 when it is not there. */
  statusReserve: number
  /** The same at its bottom: closed, in landscape, with the strip on the right. */
  statusReserveBottom: number
  /** The fold's rectangle in the window; active while the phone is half open. */
  fold: {x: number; y: number; width: number; height: number; active: boolean} | null
}

export type ScreenLayout = {
  isDuo: boolean
  window: Size
  insets: EdgeInsets
  /** Null: bars are horizontal. */
  sideBarEdge: 'left' | 'right' | null
  /** The height kept free at the top of the side bar. */
  statusReserve: number
  /** The height kept free at its bottom. */
  statusReserveBottom: number
  /**
   * Null: no fold in this window. A vertical fold runs top to bottom and start/end are its left
   * and right x; a horizontal one runs side to side and they are its top and bottom y.
   */
  fold: {axis: 'vertical' | 'horizontal'; start: number; end: number; active: boolean} | null
}

const toFold = (fold: NativeScreenState['fold']): ScreenLayout['fold'] => {
  if (!fold) return null

  const {x, y, width, height, active} = fold

  return height > width
    ? {axis: 'vertical', start: x, end: x + width, active}
    : {axis: 'horizontal', start: y, end: y + height, active}
}

export const toScreenLayout = (
  native: NativeScreenState | null,
  window: Size,
  insets: EdgeInsets
): ScreenLayout => ({
  isDuo: native?.isDuo ?? false,
  // Copied field by field: React Native's window also carries scale and fontScale.
  window: {width: window.width, height: window.height},
  insets: {top: insets.top, right: insets.right, bottom: insets.bottom, left: insets.left},
  sideBarEdge: native?.sideBarEdge ?? null,
  statusReserve: native?.statusReserve ?? 0,
  // Missing in a native build from before this value existed.
  statusReserveBottom: native?.statusReserveBottom ?? 0,
  fold: toFold(native?.fold ?? null),
})

/** A fold closer to the window's edge than this, in points, is at the edge: values get rounded. */
export const EDGE_TOLERANCE = 1

/**
 * The least shorter side, in points, of a window with room for two panes. On a Duo it tells the
 * unfolded full window (669) from the closed phone (466) and from an app in Split View (469), at
 * once: the window's size is right while the fold is still the previous posture's.
 */
export const TWO_PANE_MIN_SIDE = 600

/** With that, the least width of a window for two panes side by side on any other device. */
export const TWO_PANE_MIN_WIDTH = 700

/**
 * True when the window spans the fold. In Split View the fold touches the window's edge, so
 * neither app is open.
 */
export const isOpen = ({fold, window}: ScreenLayout): boolean => {
  if (!fold) return false

  const size = fold.axis === 'vertical' ? window.width : window.height

  return fold.start >= EDGE_TOLERANCE && fold.end <= size - EDGE_TOLERANCE
}

/** The reported fold when it crosses the middle of the window; elsewhere it is an old one. */
export const foldAtMiddle = (layout: ScreenLayout): ScreenLayout['fold'] => {
  const {fold, window} = layout
  if (!fold || !isOpen(layout)) return null

  const middle = (fold.axis === 'vertical' ? window.width : window.height) / 2

  return fold.start <= middle && middle <= fold.end ? fold : null
}

const isSameFold = (a: ScreenLayout['fold'], b: ScreenLayout['fold']) =>
  a === b ||
  (a !== null &&
    b !== null &&
    a.axis === b.axis &&
    a.start === b.start &&
    a.end === b.end &&
    a.active === b.active)

export const isSameLayout = (a: ScreenLayout, b: ScreenLayout): boolean =>
  a.isDuo === b.isDuo &&
  a.window.width === b.window.width &&
  a.window.height === b.window.height &&
  a.insets.top === b.insets.top &&
  a.insets.right === b.insets.right &&
  a.insets.bottom === b.insets.bottom &&
  a.insets.left === b.insets.left &&
  a.sideBarEdge === b.sideBarEdge &&
  a.statusReserve === b.statusReserve &&
  a.statusReserveBottom === b.statusReserveBottom &&
  isSameFold(a.fold, b.fold)
