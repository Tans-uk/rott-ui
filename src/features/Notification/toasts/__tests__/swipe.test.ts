import {swipeOffset, swipeOutcome} from '../swipe'

describe('swipeOutcome', () => {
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
  ])('%d, %d', (dx, dy, outcome) => expect(swipeOutcome(dx, dy)).toBe(outcome))
})

describe('swipeOffset', () => {
  it.each([
    [30, -10, 30, 0],
    [-30, 10, -30, 0],
    [5, -40, 0, -40],
    [0, 60, 0, 0],
  ])('%d, %d', (dx, dy, x, y) => expect(swipeOffset(dx, dy)).toEqual({x, y}))
})
