/** How far a finger has to move a toast to close it, sideways and up. */
const CLOSE_SIDEWAYS = 50
const CLOSE_UP = 30
/**
 * How fast a finger has to be when it lifts to close a toast over any distance, in points per ms. A
 * short flick, 40 points in 150 ms, has 0.27.
 */
export const FLICK_SPEED = 0.2

/** What a gesture has come to, as PanResponder counts it: the distance and the speed. */
interface Gesture {
  dx: number
  dy: number
  vx: number
  vy: number
}

const isSideways = (x: number, y: number) => Math.abs(x) > Math.abs(y)

/** How far a toast follows the finger: along one axis at a time, and never down. */
export const swipeOffset = (dx: number, dy: number): {x: number; y: number} =>
  isSideways(dx, dy) ? {x: dx, y: 0} : {x: 0, y: Math.min(0, dy)}

/** Where a toast leaves to when the finger lifts there; null: it goes back to its place. */
export const swipeOutcome = ({dx, dy, vx, vy}: Gesture): 'left' | 'right' | 'up' | null => {
  if (Math.max(Math.abs(vx), Math.abs(vy)) > FLICK_SPEED) {
    if (!isSideways(vx, vy)) return vy < 0 ? 'up' : null
    // Back to where the toast came from: the user has thought better of it.
    if (swipeOffset(dx, dy).x * vx < 0) return null

    return vx > 0 ? 'right' : 'left'
  }

  if (!isSideways(dx, dy)) return dy < -CLOSE_UP ? 'up' : null
  if (dx > CLOSE_SIDEWAYS) return 'right'

  return dx < -CLOSE_SIDEWAYS ? 'left' : null
}
