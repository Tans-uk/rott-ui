import {toastTop} from '../toastTop'

describe('toastTop', () => {
  it.each([
    ['ios', 0, 0, 30],
    ['ios', 24, 0, 30],
    ['ios', 59, 0, 59],
    ['android', 0, 0, 30],
    ['android', 24, 0, 32],
    ['android', 52, 0, 60],
    ['ios', 20, 400, 430],
    // An iPhone Duo open upright: its frame begins under the fold, far below the status area.
    ['ios', 82, 475.5, 505.5],
    // An iPhone Duo without its side bar: the frame begins at the top, where the status area is.
    ['ios', 82, 0, 82],
  ])('%s, inset %d, frame %d', (os, inset, frameTop, top) => {
    expect(toastTop({os, inset, frameTop})).toBe(top)
  })
})
