import {useLayoutEffect, useRef, useState} from 'react'

import type {LayoutChangeEvent, View} from 'react-native'

import {EDGE_TOLERANCE, type ScreenLayout} from '../../../layout/screenLayout'
import {restingBox, type Box} from '../utils'

const isSameBox = (a: Box, b: Box) =>
  a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height

/**
 * Where the component is in the window. Measured before the first paint and after each change of
 * the window or of its own layout; assumed to fill its screen until then.
 */
export const useWindowBox = (layout: ScreenLayout) => {
  const {width, height} = layout.window
  const ref = useRef<View>(null)
  const [measured, setMeasured] = useState<{window: string; box: Box}>()
  // A box belongs to the window it was measured in.
  const window = `${width}x${height}`

  const take = (box: Box) =>
    setMeasured((current) =>
      current?.window === window && isSameBox(current.box, box) ? current : {window, box}
    )

  const measure = () => {
    ref.current?.measureInWindow((x, y, boxWidth, boxHeight) => {
      const isLaidOut = boxWidth > 0 && boxHeight > 0
      // Outside the window: a transition is still moving the screen in.
      const isInWindow =
        x >= -EDGE_TOLERANCE &&
        y >= -EDGE_TOLERANCE &&
        x + boxWidth <= width + EDGE_TOLERANCE &&
        y + boxHeight <= height + EDGE_TOLERANCE

      if (isLaidOut && isInWindow) take({x, y, width: boxWidth, height: boxHeight})
    })
  }

  useLayoutEffect(measure, [window])

  const onLayout = ({nativeEvent}: LayoutChangeEvent) => {
    // Its place in its parent, which is the one in the window when the parent is the Container.
    take(nativeEvent.layout)
    measure()
  }

  return {ref, onLayout, box: measured?.window === window ? measured.box : restingBox(layout)}
}
