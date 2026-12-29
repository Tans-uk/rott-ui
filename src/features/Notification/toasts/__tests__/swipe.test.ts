import {FLICK_SPEED, swipeOffset, swipeOutcome} from '../swipe'

describe('swipeOutcome', () => {
  describe('of a slow gesture goes by the distance', () => {
    it.each([
      [51, 0, 'right'],
      [-51, 10, 'left'],
      [50, 0, null],
      [-50, 0, null],
      [0, -31, 'up'],
      [0, -30, null],
      [0, 200, null],
      [40, -45, 'up'],
      [60, -40, 'right'],
    ])('%d, %d', (dx, dy, outcome) => {
      expect(swipeOutcome({dx, dy, vx: 0, vy: 0})).toBe(outcome)
      expect(swipeOutcome({dx, dy, vx: dx / 1000, vy: dy / 1000})).toBe(outcome)
    })
  })

  describe('of a flick goes by the speed', () => {
    it.each([
      ['up', 0, -8, 0, -0.8, 'up'],
      ['to the left', -8, 0, -0.8, 0, 'left'],
      ['to the right', 8, 0, 0.8, 0, 'right'],
      ['a little askew', 6, -8, 0.2, -0.6, 'up'],
      ['up whose first move took the gesture, so that no distance is left', 0, 0, 0, -0.8, 'up'],
      ['to the right after a way up that leaned to the left', -5, -20, 0.8, 0, 'right'],
      ['down', 0, 8, 0, 0.8, null],
      ['down after a long way to the right', 60, 5, 0.1, 0.8, null],
      ['back to the left after a pull to the right', 30, 0, -0.8, 0, null],
      ['back to the left after a long pull to the right', 80, 0, -0.8, 0, null],
      ['back down after a pull up', 0, -40, 0, 0.8, null],
      ['up after a pull down, which does not move the toast', 0, 20, 0, -0.8, 'up'],
    ])('%s', (_, dx, dy, vx, vy, outcome) => {
      expect(swipeOutcome({dx, dy, vx, vy})).toBe(outcome)
    })

    it.each([
      [0, -FLICK_SPEED, null],
      [0, -FLICK_SPEED - 0.01, 'up'],
      [FLICK_SPEED, 0, null],
      [FLICK_SPEED + 0.01, 0, 'right'],
      [-FLICK_SPEED, 0, null],
      [-FLICK_SPEED - 0.01, 0, 'left'],
    ])('begins just above the limit: %d, %d', (vx, vy, outcome) => {
      expect(swipeOutcome({dx: vx * 20, dy: vy * 20, vx, vy})).toBe(outcome)
    })
  })
})

describe('swipeOffset', () => {
  it.each([
    [30, -10, 30, 0],
    [-30, 10, -30, 0],
    [5, -40, 0, -40],
    [0, 60, 0, 0],
  ])('%d, %d', (dx, dy, x, y) => expect(swipeOffset(dx, dy)).toEqual({x, y}))
})
