import type {NativeTouchEvent} from 'react-native'

/** How far a finger has to move a toast to close it, sideways and up. */
const CLOSE_SIDEWAYS = 50
const CLOSE_UP = 30
/**
 * A flick closes it over less: this many points in the last moment before the finger lifts, and not
 * nearer than that to where it came down. That is more than a tap that slips and more than the jitter
 * of a finger that lifts. A short quick flick, 40 points in 150 ms, has 27 in it.
 */
const FLICK_DISTANCE = 20
const FLICK_MS = 100

/** Where a finger was, and when. */
export type FingerPoint = Pick<NativeTouchEvent, 'pageX' | 'pageY' | 'timestamp'>

interface Gesture {
  /** The points the finger went through since it came down. */
  path: readonly FingerPoint[]
  liftedAt: number
  /** The way as PanResponder counts it: from where it took the gesture. */
  dx: number
  dy: number
}

interface Way {
  x: number
  y: number
}

const isSideways = (x: number, y: number) => Math.abs(x) > Math.abs(y)

/** How far a toast follows the finger: along one axis at a time, and never down. */
export const swipeOffset = (dx: number, dy: number): Way =>
  isSideways(dx, dy) ? {x: dx, y: 0} : {x: 0, y: Math.min(0, dy)}

/** The way of the finger from then on; between two of its points it moved evenly. */
const wayFrom = (at: number, path: readonly FingerPoint[]): Way => {
  const end = path[path.length - 1]
  const next = path.findIndex(({timestamp}) => timestamp > at)
  const after = path[next]
  const before = path[next - 1] ?? after
  if (!end || !after || !before) return {x: 0, y: 0}

  const part = after === before ? 0 : (at - before.timestamp) / (after.timestamp - before.timestamp)

  return {
    x: end.pageX - before.pageX - (after.pageX - before.pageX) * part,
    y: end.pageY - before.pageY - (after.pageY - before.pageY) * part,
  }
}

/** Where a toast leaves to when the finger lifts there; null: it goes back to its place. */
export const swipeOutcome = ({path, liftedAt, dx, dy}: Gesture): 'left' | 'right' | 'up' | null => {
  const way = wayFrom(-Infinity, path)
  const direction = isSideways(way.x, way.y) ? (way.x > 0 ? 'right' : 'left') : 'up'
  /** How far something goes in the direction of the whole way. */
  const along = ({x, y}: Way) => (direction === 'up' ? -y : direction === 'right' ? x : -x)
  const last = wayFrom(liftedAt - FLICK_MS, path)
  const cameNearer = Math.hypot(way.x - last.x, way.y - last.y) - Math.hypot(way.x, way.y)
  // Down, or on its way back to where it came down: the user has thought better of it.
  if (along(way) <= 0 || cameNearer >= FLICK_DISTANCE) return null

  const isFlick = cameNearer <= 0 && along(last) >= FLICK_DISTANCE && along(way) >= FLICK_DISTANCE
  const isFar = along({x: dx, y: dy}) > (direction === 'up' ? CLOSE_UP : CLOSE_SIDEWAYS)

  return isFlick || isFar ? direction : null
}
