import {
  layoutOf,
  plainPhone,
  postures,
  type PostureName,
} from '../../../layout/__fixtures__/postures'
import {toScreenLayout, type ScreenLayout, type Size} from '../../../layout/screenLayout'
import {paneArrangement, paneSplit, restingBox} from '../utils/paneLayout'

const none = {top: 0, right: 0, bottom: 0, left: 0}
const other = (width: number, height: number): ScreenLayout =>
  toScreenLayout(null, {width, height}, none)

/** Just after a change: the new window and insets, the native values of the old posture. */
const stale = (from: PostureName, to: PostureName) =>
  toScreenLayout(postures[from].native, postures[to].window, postures[to].insets)

describe('paneArrangement', () => {
  it.each([
    ['closed', 'single'],
    ['closedLandscapeLeft', 'single'],
    ['closedLandscapeRight', 'single'],
    ['openLeft', 'columns'],
    ['openRight', 'columns'],
    ['halfOpen', 'columns'],
    ['upright', 'rows'],
    ['splitLeft', 'single'],
    ['splitRight', 'single'],
  ] as const)('%s: %s', (name, arrangement) => {
    expect(paneArrangement(layoutOf(name))).toBe(arrangement)
  })

  it.each([
    ['closed', 'openLeft', 'columns'],
    ['closed', 'upright', 'rows'],
    ['upright', 'openLeft', 'columns'],
    ['openLeft', 'closed', 'single'],
    ['openLeft', 'splitLeft', 'single'],
  ] as const)('follows the window while the fold is late: %s to %s', (from, to, arrangement) => {
    expect(paneArrangement(stale(from, to))).toBe(arrangement)
  })

  it.each<[string, Size, string]>([
    ['a phone', plainPhone.window, 'single'],
    ['a phone on its side', {width: 844, height: 390}, 'single'],
    ['a tablet on its side', {width: 1024, height: 768}, 'columns'],
    ['a tablet held upright', {width: 768, height: 1024}, 'columns'],
    ['the least window for two', {width: 700, height: 600}, 'columns'],
    ['a narrower one', {width: 699, height: 1000}, 'single'],
    ['a lower one', {width: 1000, height: 599}, 'single'],
    ['a third of a tablet', {width: 320, height: 768}, 'single'],
  ])('%s', (_, {width, height}, arrangement) => {
    expect(paneArrangement(other(width, height))).toBe(arrangement)
  })
})

describe('paneSplit', () => {
  const open = layoutOf('openLeft')
  const half = layoutOf('halfOpen')
  const upright = layoutOf('upright')
  const beside = {x: 0, y: 0, width: 867, height: 669}
  const flat = {firstPadding: 0, secondPadding: 0}

  it('meets at the middle of the window, sideways', () => {
    expect(paneSplit('columns', beside, open, false)).toEqual({firstSize: 475.5, ...flat})
  })

  it('counts from where the component is', () => {
    expect(paneSplit('columns', {...beside, x: 100, width: 767}, open, false).firstSize).toBe(375.5)
    expect(
      paneSplit('rows', {x: 0, y: 138, width: 669, height: 813}, upright, false).firstSize
    ).toBe(337.5)
  })

  it('puts the first pane on the right in a right-to-left language', () => {
    expect(paneSplit('columns', beside, open, true).firstSize).toBe(391.5)
  })

  it.each([
    ['after it', {...beside, x: 500, width: 367}, 183.5],
    ['before it', {...beside, width: 400}, 200],
    ['at its edge', {...beside, x: 475.5, width: 391.5}, 195.75],
  ])('is even when the middle is not inside: %s', (_, box, firstSize) => {
    expect(paneSplit('columns', box, half, false)).toEqual({firstSize, ...flat})
  })

  it('pads both sides of an active fold and keeps the sizes', () => {
    expect(paneSplit('columns', beside, half, false)).toEqual({
      firstSize: 475.5,
      firstPadding: 20,
      secondPadding: 20,
    })
  })

  it('reads each padding from its own side of the fold', () => {
    const uneven = {...half, fold: {...half.fold!, start: 460.5, end: 505.5}}

    expect(paneSplit('columns', beside, uneven, false)).toMatchObject({
      firstPadding: 15,
      secondPadding: 30,
    })
    expect(paneSplit('columns', beside, uneven, true)).toMatchObject({
      firstPadding: 30,
      secondPadding: 15,
    })
  })

  it('pads across a horizontal fold', () => {
    const active = {...upright, fold: {...upright.fold!, active: true}}
    const box = {x: 0, y: 82, width: 669, height: 869}

    expect(paneSplit('rows', box, active, true)).toEqual({
      firstSize: 393.5,
      firstPadding: 20,
      secondPadding: 20,
    })
  })

  it('leaves out a fold of the previous posture', () => {
    expect(
      paneSplit('rows', {x: 0, y: 0, width: 669, height: 951}, stale('halfOpen', 'upright'), false)
    ).toEqual({
      firstSize: 475.5,
      ...flat,
    })
    expect(paneSplit('columns', beside, stale('closed', 'halfOpen'), false)).toEqual({
      firstSize: 475.5,
      ...flat,
    })
  })
})

describe('restingBox', () => {
  it('is the window without the strip and the top inset', () => {
    expect(restingBox(layoutOf('openLeft'))).toEqual({x: 0, y: 0, width: 867, height: 669})
    expect(restingBox(layoutOf('upright'))).toEqual({x: 0, y: 82, width: 669, height: 869})
    expect(restingBox(layoutOf('closedLandscapeLeft'))).toMatchObject({x: 84, width: 594})
    expect(restingBox(other(1024, 768))).toEqual({x: 0, y: 0, width: 1024, height: 768})
  })
})
