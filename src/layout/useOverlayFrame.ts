import {useSyncExternalStore} from 'react'

import type {ViewStyle} from 'react-native'

import {logicalEdge} from '../features/Container/utils/logicalEdge'
import {display} from '../utils'
import {overlayFrame, type Frame} from './overlayFrame'
import type {ScreenLayout} from './screenLayout'
import {getScreenLayout, isDuo, subscribe} from './screenStore'

const getDuoLayout = () => (isDuo() ? getScreenLayout() : null)

/** The current layout on a Duo; null on any other device, where it never re-renders anything. */
export const useDuoLayout = (): ScreenLayout | null => useSyncExternalStore(subscribe, getDuoLayout)

/**
 * The area for an overlay; null: the whole window. Follows the layout while the overlay is open.
 * Off a Duo it never re-renders the component, so nothing changes there.
 */
export const useOverlayFrame = (): Frame | null => {
  const layout = useDuoLayout()

  return layout && overlayFrame(layout)
}

/** Places a view at the frame's side of the window; the side is physical, also right to left. */
export const frameColumn = ({left, width}: Frame): ViewStyle => ({
  position: 'absolute',
  [logicalEdge('left')]: left,
  width,
})

/** The style that keeps a width in reference units inside the frame; undefined without one. */
export const widthInFrame = (width: number, frame: Frame | null): ViewStyle | undefined =>
  frame ? {width: Math.min(display.px(width), frame.width)} : undefined
