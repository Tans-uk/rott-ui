import {
  barOffPostures,
  layoutOf,
  plainPhone,
  postures,
  resetPosture,
  setPosture,
  type PostureName,
} from '../__fixtures__/postures'
import {overlayFrame} from '../overlayFrame'
import {toScreenLayout, type NativeScreenState, type ScreenLayout} from '../screenLayout'
import {setInsets} from '../screenStore'

// The width of a bar without a strip is scaled like other sizes, so the device has to be a Duo.
beforeEach(() => setPosture('upright'))
afterEach(() => resetPosture())

const names = Object.keys(postures) as PostureName[]

/** What JavaScript sees just after a change: the new window and insets, the old native values. */
const stale = (from: PostureName, to: PostureName, active?: boolean) => {
  const native = postures[from].native!
  const fold = native.fold && {...native.fold, active: active ?? native.fold.active}

  return toScreenLayout({...native, fold}, postures[to].window, postures[to].insets)
}

const withActiveFold = (name: PostureName) => stale(name, name, true)

const mirrored = (layout: ScreenLayout): ScreenLayout => ({
  ...layout,
  sideBarEdge: 'left',
  insets: {...layout.insets, left: layout.insets.right, right: 0},
})

describe('overlayFrame in the resting postures', () => {
  it.each([
    ['closed', {left: 0, top: 0, width: 382, height: 678}],
    ['closedLandscapeLeft', {left: 84, top: 0, width: 594, height: 466}],
    ['closedLandscapeRight', {left: 0, top: 0, width: 594, height: 466}],
    ['openLeft', {left: 475.5, top: 0, width: 391.5, height: 669}],
    ['openRight', {left: 475.5, top: 0, width: 391.5, height: 669}],
    ['halfOpen', {left: 495.5, top: 0, width: 371.5, height: 669}],
    ['upright', {left: 0, top: 475.5, width: 669, height: 475.5}],
    ['splitLeft', {left: 84, top: 0, width: 385, height: 669}],
    ['splitRight', {left: 0, top: 0, width: 385, height: 669}],
  ] as const)('%s', (name, frame) => {
    expect(overlayFrame(layoutOf(name))).toEqual(frame)
  })

  it.each([
    ['upright', {left: 0, top: 495.5, width: 669, height: 455.5}],
    ['splitLeft', {left: 84, top: 0, width: 371.5, height: 669}],
    ['splitRight', {left: 13.5, top: 0, width: 371.5, height: 669}],
  ] as const)('%s, half open: clear of the margin of the fold', (name, frame) => {
    expect(overlayFrame(withActiveFold(name))).toEqual(frame)
  })

  it('takes the half next to the strip when the strip is on the left', () => {
    expect(overlayFrame(mirrored(layoutOf('openLeft')))).toEqual({
      left: 84,
      top: 0,
      width: 391.5,
      height: 669,
    })
    expect(overlayFrame(mirrored(layoutOf('halfOpen')))).toEqual({
      left: 84,
      top: 0,
      width: 371.5,
      height: 669,
    })
  })

  it('takes the middle from the window, not from the fold', () => {
    const layout = layoutOf('openLeft')
    const shifted = {...layout, fold: {...layout.fold!, start: 460, end: 480}}

    expect(overlayFrame(shifted)).toMatchObject({left: 475.5, width: 391.5})
  })

  it('leaves the width the strip had when it was last seen for the bar of the left app', () => {
    setPosture('closed')
    setInsets({top: 0, right: 90, bottom: 34, left: 0})
    setPosture('upright')

    expect(overlayFrame(layoutOf('splitLeft'))).toMatchObject({left: 90, width: 379})
  })
})

describe("overlayFrame with the system's vertical bar turned off", () => {
  it.each([
    ['closed', {left: 0, top: 0, width: 466, height: 678}],
    ['openSideways', {left: 475.5, top: 0, width: 475.5, height: 669}],
  ] as const)('%s: reaches both sides, or the fold and the side', (name, frame) => {
    const {native, window, insets} = barOffPostures[name]

    expect(overlayFrame(toScreenLayout(native, window, insets))).toEqual(frame)
  })
})

describe('overlayFrame on any other device', () => {
  const other = (native: NativeScreenState | null, name?: PostureName) => {
    const {window, insets} = name ? postures[name] : plainPhone

    return toScreenLayout(native, window, insets)
  }

  it('is null without a native state, whatever the window and insets', () => {
    expect(overlayFrame(other(null))).toBeNull()
    names.forEach((name) => expect(overlayFrame(other(null, name))).toBeNull())
  })

  it('is null when the native module says it is not a Duo', () => {
    names.forEach((name) =>
      expect(overlayFrame(other({...postures[name].native!, isDuo: false}, name))).toBeNull()
    )
  })
})

describe('overlayFrame while the native values are those of the previous posture', () => {
  const pairs = names.flatMap((from) =>
    names.flatMap((to) => [false, true].map((active) => [from, to, active] as const))
  )

  it.each(pairs)('%s to %s, fold active %s: inside the window', (from, to, active) => {
    const {window} = postures[to]
    const {left, top, width, height} = overlayFrame(stale(from, to, active))!

    expect(left).toBeGreaterThanOrEqual(0)
    expect(top).toBeGreaterThanOrEqual(0)
    expect(width).toBeGreaterThan(300)
    expect(height).toBeGreaterThan(400)
    expect(left + width).toBeLessThanOrEqual(window.width)
    expect(top + height).toBe(window.height)
  })

  // Unfolded, the window alone says where its middle is, so the first step is already the half.
  // Folded or in Split View it is the window beside the strip.
  it.each([
    ['closed', 'openLeft', {left: 475.5, top: 0, width: 391.5, height: 669}],
    ['closed', 'upright', {left: 0, top: 475.5, width: 669, height: 475.5}],
    ['halfOpen', 'closed', {left: 0, top: 0, width: 382, height: 678}],
    ['halfOpen', 'closedLandscapeLeft', {left: 84, top: 0, width: 594, height: 466}],
    ['halfOpen', 'upright', {left: 0, top: 475.5, width: 669, height: 475.5}],
    ['upright', 'openLeft', {left: 475.5, top: 0, width: 391.5, height: 669}],
    ['openLeft', 'splitLeft', {left: 0, top: 0, width: 469, height: 669}],
    ['openLeft', 'splitRight', {left: 0, top: 0, width: 385, height: 669}],
    ['splitLeft', 'openLeft', {left: 475.5, top: 0, width: 391.5, height: 669}],
    ['splitLeft', 'upright', {left: 0, top: 475.5, width: 669, height: 475.5}],
    ['splitLeft', 'closed', {left: 0, top: 0, width: 382, height: 678}],
  ] as const)('%s to %s', (from, to, frame) => {
    expect(overlayFrame(stale(from, to))).toEqual(frame)
  })

  it('unfolded with the strip on the left, takes the left half before the fold is known', () => {
    expect(overlayFrame(mirrored(stale('closed', 'openLeft')))).toMatchObject({
      left: 84,
      width: 391.5,
    })
  })

  it.each(['closed', 'closedLandscapeLeft', 'splitLeft', 'splitRight'] as const)(
    '%s: is not cut when no fold is known',
    (name) => {
      const {left, width, height} = overlayFrame({...layoutOf(name), fold: null})!
      const {window, insets} = postures[name]

      expect({left, width, height}).toEqual({
        left: insets.left,
        width: window.width - insets.left - insets.right,
        height: window.height,
      })
    }
  )

  it('ignores rounding: half open, a fold that ends a fraction of a point from the edge', () => {
    const layout = withActiveFold('splitLeft')
    const rounded = {...layout, fold: {...layout.fold!, end: 468.67}}

    expect(overlayFrame(rounded)).toMatchObject({left: 84, width: 371.5})
  })

  it('uses the whole window when even the strip does not fit it', () => {
    const layout = {...layoutOf('closed'), window: {width: 80, height: 100}}

    expect(overlayFrame(layout)).toEqual({left: 0, top: 0, width: 80, height: 100})
  })
})
