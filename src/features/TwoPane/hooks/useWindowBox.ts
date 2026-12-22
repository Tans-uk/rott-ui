import {useLayoutEffect, useRef, useState} from 'react'

import type {View} from 'react-native'

import {EDGE_TOLERANCE, type ScreenLayout} from '../../../layout/screenLayout'
import {restingBox, type Box} from '../utils'

/** How long a measurement outside the window is repeated, in milliseconds: well past a transition. */
const RETRY_FOR = 2000

const isSameBox = (a: Box, b: Box) =>
  a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height

/**
 * Where the component is in the window. Measured before the first paint and after each change of
 * the window or of its own layout; assumed to fill its screen until a measurement is accepted. The
 * place a layout event tells is not used: it is the one in the parent.
 */
export const useWindowBox = (layout: ScreenLayout) => {
  const {width, height} = layout.window
  const ref = useRef<View>(null)
  const [measured, setMeasured] = useState<{window: string; box: Box}>()
  // A box belongs to the window it was measured in.
  const window = `${width}x${height}`
  // Only the latest measurement counts, and at most one frame is waited for.
  const latest = useRef(0)
  const frame = useRef<number | null>(null)

  const take = (box: Box) =>
    setMeasured((current) =>
      current?.window === window && isSameBox(current.box, box) ? current : {window, box}
    )

  const stop = () => {
    latest.current += 1
    if (frame.current !== null) cancelAnimationFrame(frame.current)
    frame.current = null
  }

  const measure = () => {
    stop()
    const own = latest.current
    const deadline = Date.now() + RETRY_FOR

    const attempt = () => {
      frame.current = null
      ref.current?.measureInWindow((x, y, boxWidth, boxHeight) => {
        if (own !== latest.current) return

        const isLaidOut = boxWidth > 0 && boxHeight > 0
        // Outside the window: a transition is still moving the screen in.
        const isInWindow =
          x >= -EDGE_TOLERANCE &&
          y >= -EDGE_TOLERANCE &&
          x + boxWidth <= width + EDGE_TOLERANCE &&
          y + boxHeight <= height + EDGE_TOLERANCE

        if (isLaidOut && isInWindow) take({x, y, width: boxWidth, height: boxHeight})
        // No layout event tells that the transition has ended.
        else if (Date.now() < deadline) frame.current = requestAnimationFrame(attempt)
      })
    }
    attempt()
  }

  useLayoutEffect(() => {
    measure()

    return stop
  }, [window])

  return {
    ref,
    onLayout: measure,
    box: measured?.window === window ? measured.box : restingBox(layout),
  }
}
