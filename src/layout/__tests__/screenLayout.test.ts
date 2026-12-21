import {layoutOf, plainPhone, postures} from '../__fixtures__/postures'
import {isOpen, toScreenLayout} from '../screenLayout'

const zero = {top: 0, right: 0, bottom: 0, left: 0}

describe('toScreenLayout', () => {
  it('gives the plain layout without native state', () => {
    const {native, window, insets} = plainPhone

    expect(toScreenLayout(native, window, insets)).toEqual({
      isDuo: false,
      window: {width: 390, height: 844},
      insets: {top: 47, right: 0, bottom: 34, left: 0},
      sideBarEdge: null,
      statusReserve: 0,
      fold: null,
    })
    expect(toScreenLayout(null, {width: 390, height: 844}, zero)).toMatchObject({
      isDuo: false,
      sideBarEdge: null,
      fold: null,
    })
  })

  it('names the physical side of the side bar', () => {
    expect(layoutOf('closed').sideBarEdge).toBe('right')
    expect(layoutOf('closedLandscapeLeft').sideBarEdge).toBe('left')
    // The strip does not change sides between the two sideways directions.
    expect(layoutOf('openLeft').sideBarEdge).toBe('right')
    expect(layoutOf('openRight').sideBarEdge).toBe('right')
    expect(layoutOf('upright').sideBarEdge).toBeNull()
    expect(layoutOf('splitLeft').sideBarEdge).toBe('left')
    expect(layoutOf('splitRight').sideBarEdge).toBe('right')
  })

  it('stays a Duo when bars are horizontal', () => {
    expect(layoutOf('upright').isDuo).toBe(true)
  })

  it('passes the status reserve, window and insets through', () => {
    const layout = layoutOf('closed')

    expect(layout.statusReserve).toBe(174)
    expect(layout.window).toEqual(postures.closed.window)
    expect(layout.insets).toEqual(postures.closed.insets)
    // No strip is reserved for the left app in Split View.
    expect(layoutOf('splitLeft').insets.left).toBe(0)
  })

  it('turns the fold rectangle into a range on its axis', () => {
    expect(layoutOf('closed').fold).toBeNull()
    expect(layoutOf('openLeft').fold).toEqual({
      axis: 'vertical',
      start: 455.5,
      end: 495.5,
      active: false,
    })
    expect(layoutOf('halfOpen').fold).toEqual({
      axis: 'vertical',
      start: 455.5,
      end: 495.5,
      active: true,
    })
    expect(layoutOf('upright').fold).toEqual({
      axis: 'horizontal',
      start: 455.5,
      end: 495.5,
      active: false,
    })
  })
})

describe('isOpen', () => {
  it('is true when the window spans the fold', () => {
    expect(isOpen(layoutOf('openLeft'))).toBe(true)
    expect(isOpen(layoutOf('openRight'))).toBe(true)
    expect(isOpen(layoutOf('halfOpen'))).toBe(true)
    expect(isOpen(layoutOf('upright'))).toBe(true)
  })

  it('is false without a fold', () => {
    expect(isOpen(layoutOf('closed'))).toBe(false)
    expect(isOpen(layoutOf('closedLandscapeLeft'))).toBe(false)
  })

  it('is false in Split View, where the fold is at the edge of the window', () => {
    expect(isOpen(layoutOf('splitLeft'))).toBe(false)
    expect(isOpen(layoutOf('splitRight'))).toBe(false)
  })
})
