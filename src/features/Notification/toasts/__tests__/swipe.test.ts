import {swipeOffset, swipeOutcome} from '../swipe'

type Point = [x: number, y: number, at: number]

/** The outcome for a finger that went through these points and lifted at the time of the last one. */
const outcomeOf = (points: Point[], [dx, dy]: [number, number]) =>
  swipeOutcome({
    path: points.map(([pageX, pageY, timestamp]) => ({pageX, pageY, timestamp})),
    liftedAt: points.at(-1)![2],
    dx,
    dy,
  })

/** The same where PanResponder has lost the first 12 points of the way, or all of it. */
const flickOf = (...points: Point[]) => {
  const [[x0, y0], [x, y]] = [points[0]!, points.at(-1)!]
  const less = (way: number) => Math.sign(way) * Math.max(0, Math.abs(way) - 12)

  return outcomeOf(points, [less(x - x0), less(y - y0)])
}

/** A straight way in equal steps of 10 ms. */
const line = (x: number, y: number, ms: number): Point[] =>
  Array.from({length: ms / 10 + 1}, (_, i) => [(x * i * 10) / ms, (y * i * 10) / ms, i * 10])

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
      expect(outcomeOf(line(dx, dy, 2000), [dx, dy])).toBe(outcome)
    })

    it('counts it as PanResponder does, from where it took the gesture', () => {
      expect(outcomeOf(line(0, -40, 2000), [0, -28])).toBeNull()
    })
  })

  describe('of a flick needs less of it', () => {
    it.each([
      ['up', 0, -40, 'up'],
      ['to the left', -40, 0, 'left'],
      ['to the right', 40, 0, 'right'],
      ['down', 0, 40, null],
      ['a little askew', 14, -40, 'up'],
    ])('%s, 40 points in 150 ms and in 100 ms', (_, x, y, outcome) => {
      expect(flickOf(...line(x, y, 150))).toBe(outcome)
      expect(flickOf(...line(x, y, 100))).toBe(outcome)
    })

    it.each([
      ['20 points at 0.2', [0, 0, 0], [0, -20, 100], 'up'],
      ['19 points at 0.2', [0, 0, 0], [0, -19, 95], null],
      ['24 points at less than 0.2', [0, 0, 0], [0, -24, 125], null],
      ['12 points at 0.3, which is a tap that slipped', [0, 0, 0], [12, 0, 40], null],
      ['30 points in one move', [0, 0, 0], [0, -30, 60], 'up'],
    ] as [string, Point, Point, string | null][])('%s', (_, from, to, outcome) => {
      expect(flickOf(from, to)).toBe(outcome)
    })
  })

  describe('takes the speed of the last 100 ms', () => {
    it.each<[string, Point[], string | null]>([
      ['after a slow start', [...line(0, -10, 500), [0, -22, 530], [0, -40, 580]], 'up'],
      [
        'after a rest without a move',
        [
          [0, 0, 0],
          [0, -8, 2030],
          [0, -24, 2060],
          [0, -40, 2090],
        ],
        'up',
      ],
      ['after a jitter of 3 points at the end', [...line(0, -22, 800), [0, -25, 808]], null],
      [
        'after a rest that ends with a jitter',
        [...line(0, -22, 100), [0, -22, 392], [0, -25, 400]],
        null,
      ],
      ['after a rest at the end', [...line(0, -25, 50), [0, -25, 200]], null],
    ])('%s', (_, points, outcome) => {
      expect(flickOf(...points)).toBe(outcome)
    })
  })

  describe('takes the direction of the whole way', () => {
    it.each<[string, Point[], string | null]>([
      ['down 60, then flicked up 40', [...line(0, 60, 300), [0, 40, 350], [0, 20, 400]], null],
      [
        'down 20, then flicked up past the start',
        [...line(0, 20, 300), [0, -10, 340], [0, -40, 400]],
        'up',
      ],
      [
        'down 12, then flicked up to 14 above the start',
        [...line(0, 12, 300), [0, -14, 360]],
        null,
      ],
      [
        'down 20, then flicked up to 10 above the start',
        [...line(0, 20, 300), [0, -10, 360]],
        null,
      ],
      [
        'right 40, then back at a steep angle',
        [...line(40, 0, 300), [32, -12, 330], [26, -24, 360]],
        null,
      ],
      ['right 200, the last sample down', [...line(200, 0, 400), [200, 4, 408]], 'right'],
    ])('%s', (_, points, outcome) => {
      expect(flickOf(...points)).toBe(outcome)
    })
  })

  describe('of a finger that goes back', () => {
    it.each<[string, Point[], string | null]>([
      [
        'quickly after a long pull is none',
        [...line(120, 0, 400), [110, 0, 450], [90, 0, 500]],
        null,
      ],
      [
        'quickly after a long pull up is none',
        [...line(0, -90, 400), [0, -80, 450], [0, -60, 500]],
        null,
      ],
      [
        'slowly after a long pull goes by the distance',
        [...line(120, 0, 400), [110, 0, 500]],
        'right',
      ],
      [
        'quickly and askew after a pull to the right is none',
        [...line(100, 0, 400), [62, -13, 440], [24, -26, 480]],
        null,
      ],
      [
        'quickly and askew after a pull down is none',
        [...line(0, 60, 400), [12, 32, 440], [25, 5, 480]],
        null,
      ],
      [
        'quickly and steeply after a short pull to the right is none',
        [...line(40, 0, 300), [32, -13, 340], [24, -26, 380]],
        null,
      ],
      [
        'past the start and on, up to 40 above it, is a flick',
        [...line(0, 20, 300), [0, -10, 340], [0, -40, 400]],
        'up',
      ],
    ])('%s', (_, points, outcome) => {
      expect(flickOf(...points)).toBe(outcome)
    })
  })

  it('goes down where the way went down, whatever PanResponder counted since', () => {
    // The first move took the gesture 60 points below; since then the finger came 35 back.
    expect(
      outcomeOf(
        [
          [0, 0, 0],
          [0, 60, 200],
          [0, 25, 900],
        ],
        [0, -35]
      )
    ).toBeNull()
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
