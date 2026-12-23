import {
  barOffPostures,
  layoutOf,
  plainPhone,
  postures,
  resetPosture,
  setPosture,
  type PostureName,
} from '../__fixtures__/postures'
import {toScreenLayout} from '../screenLayout'
import {getLastStripWidth, setInsets} from '../screenStore'
import {barEdgeOf, isBarEdgeUnreserved, stripOf} from '../sideStrip'

afterEach(() => resetPosture())

/** What JavaScript sees just after a change: the new window and insets, the old native values. */
const stale = (from: PostureName, to: PostureName) =>
  toScreenLayout(postures[from].native, postures[to].window, postures[to].insets)

describe('stripOf and barEdgeOf in the resting postures', () => {
  it.each([
    ['closed', {edge: 'right', width: 84}, 'right'],
    ['closedLandscapeLeft', {edge: 'left', width: 84}, 'left'],
    ['closedLandscapeRight', {edge: 'right', width: 84}, 'right'],
    ['openLeft', {edge: 'right', width: 84}, 'right'],
    ['openRight', {edge: 'right', width: 84}, 'right'],
    ['halfOpen', {edge: 'right', width: 84}, 'right'],
    ['upright', null, null],
    ['splitLeft', null, 'left'],
    ['splitRight', {edge: 'right', width: 84}, 'right'],
  ] as const)('%s', (name, strip, edge) => {
    expect(stripOf(layoutOf(name))).toEqual(strip)
    expect(barEdgeOf(layoutOf(name))).toBe(edge)
  })

  it.each(['closed', 'openSideways'] as const)(
    "%s with the system's vertical bar turned off: no strip and no bar",
    (name) => {
      const {native, window, insets} = barOffPostures[name]
      const layout = toScreenLayout(native, window, insets)

      expect(stripOf(layout)).toBeNull()
      expect(barEdgeOf(layout)).toBeNull()
    }
  )

  it('ignores side insets on any other device', () => {
    const landscapePhone = toScreenLayout(
      null,
      {width: 844, height: 390},
      {top: 0, right: 47, bottom: 21, left: 47}
    )

    expect(stripOf(landscapePhone)).toBeNull()
    expect(barEdgeOf(landscapePhone)).toBeNull()
  })
})

describe('barEdgeOf while the native values are still those of the previous posture', () => {
  it.each([
    // Nothing is reserved any more: no bar.
    ['openLeft', 'upright', null],
    ['closed', 'upright', null],
    ['closedLandscapeLeft', 'upright', null],
    ['splitLeft', 'upright', null],
    ['splitRight', 'upright', null],
    ['openLeft', 'splitLeft', null],
    ['splitRight', 'splitLeft', null],
    // The strip changed sides: the bar goes where the strip is.
    ['closedLandscapeLeft', 'closedLandscapeRight', 'right'],
    ['closedLandscapeRight', 'closedLandscapeLeft', 'left'],
    ['splitLeft', 'openLeft', 'right'],
    ['splitLeft', 'splitRight', 'right'],
    ['splitLeft', 'closed', 'right'],
    // The system has not asked for a bar at the side yet.
    ['upright', 'openLeft', null],
    ['upright', 'closed', null],
  ] as const)('%s to %s', (from, to, edge) => {
    expect(barEdgeOf(stale(from, to))).toBe(edge)
  })
})

describe('isBarEdgeUnreserved', () => {
  // Keyed by every posture, so a new one does not compile until it is decided here.
  const expected: Record<PostureName, boolean> = {
    closed: false,
    closedLandscapeLeft: false,
    closedLandscapeRight: false,
    openLeft: false,
    openRight: false,
    upright: false,
    halfOpen: false,
    splitLeft: true,
    splitRight: false,
  }

  it.each(Object.keys(expected) as PostureName[])('%s', (name) => {
    expect(isBarEdgeUnreserved(layoutOf(name))).toBe(expected[name])
  })

  it.each([
    ["closed with the system's vertical bar turned off", barOffPostures.closed],
    ["open sideways with the system's vertical bar turned off", barOffPostures.openSideways],
    ['an ordinary phone', plainPhone],
  ])('is false for %s', (_name, {native, window, insets}) => {
    expect(isBarEdgeUnreserved(toScreenLayout(native, window, insets))).toBe(false)
  })
})

describe('getLastStripWidth', () => {
  it('is null until a strip was seen, and then keeps its width', () => {
    setPosture('splitLeft')
    expect(getLastStripWidth()).toBeNull()

    setPosture('closed')
    setInsets({top: 0, right: 90, bottom: 34, left: 0})
    setPosture('upright')
    expect(getLastStripWidth()).toBe(90)

    setPosture('closedLandscapeLeft')
    setPosture('splitLeft')
    expect(getLastStripWidth()).toBe(84)
  })

  it('does not take the side insets of another device', () => {
    setInsets({top: 0, right: 47, bottom: 21, left: 47})

    expect(getLastStripWidth()).toBeNull()
  })
})
