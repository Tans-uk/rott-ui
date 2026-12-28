/** How far a finger has to move a toast to close it, sideways and up. */
const CLOSE_SIDEWAYS = 50
const CLOSE_UP = 30

const isSideways = (dx: number, dy: number) => Math.abs(dx) > Math.abs(dy)

/** Where a toast leaves to when the finger lifts there; null: it goes back to its place. */
export const swipeOutcome = (dx: number, dy: number): 'left' | 'right' | 'up' | null => {
  if (!isSideways(dx, dy)) return dy < -CLOSE_UP ? 'up' : null
  if (dx > CLOSE_SIDEWAYS) return 'right'

  return dx < -CLOSE_SIDEWAYS ? 'left' : null
}

/** How far a toast follows the finger: along one axis at a time, and never down. */
export const swipeOffset = (dx: number, dy: number): {x: number; y: number} =>
  isSideways(dx, dy) ? {x: dx, y: 0} : {x: 0, y: Math.min(0, dy)}
