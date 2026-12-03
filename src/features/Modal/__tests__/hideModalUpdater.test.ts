import type {ModalProps} from '../models'
import {createHideModalUpdater} from '../utils/hideModalUpdater'
import {closingSheets, presentedSheets} from '../utils/sheetMotionState'

/** A slide-fade sheet that has mounted, so a hide marks it as closing instead of removing it. */
const presentedSheet = (id: number): ModalProps => {
  const modal: ModalProps = {id, visible: true, sheetAnimation: 'slide-fade'}
  presentedSheets.add(modal)

  return modal
}

describe('createHideModalUpdater', () => {
  it('a repeated run on the same state (StrictMode) gives the same result', () => {
    const a = presentedSheet(1)
    const b = presentedSheet(2)
    const update = createHideModalUpdater()

    expect(update([a, b])).toEqual([a, b])
    expect(update([a, b])).toEqual([a, b])

    expect(closingSheets.has(b)).toBe(true)
    expect(closingSheets.has(a)).toBe(false)
  })

  it('a rerun on another state that picks another sheet unmarks the first one', () => {
    const a = presentedSheet(1)
    const b = presentedSheet(2)
    const update = createHideModalUpdater()

    update([a, b])
    // React rebased the update onto a state without b: the hide now closes a.
    expect(update([a])).toEqual([a])

    expect(closingSheets.has(a)).toBe(true)
    expect(closingSheets.has(b)).toBe(false)
  })

  it('a rerun that removes a plain modal instead unmarks the sheet', () => {
    const plain: ModalProps = {id: 1, visible: true}
    const b = presentedSheet(2)
    const update = createHideModalUpdater()

    update([plain, b])
    expect(update([plain])).toEqual([])

    expect(closingSheets.has(b)).toBe(false)
  })

  it('a rerun that finds nothing to hide unmarks the sheet', () => {
    const b = presentedSheet(2)
    const update = createHideModalUpdater(2)

    update([b])
    expect(update([])).toEqual([])

    expect(closingSheets.has(b)).toBe(false)
  })

  it('does not unmark a sheet another call is closing', () => {
    const a = presentedSheet(1)
    const b = presentedSheet(2)
    createHideModalUpdater(2)([a, b])
    const update = createHideModalUpdater()

    // b is closing through the other call, so this hide closes a.
    expect(update([a, b])).toEqual([a, b])
    expect(update([a, b])).toEqual([a, b])

    expect(closingSheets.has(a)).toBe(true)
    expect(closingSheets.has(b)).toBe(true)
  })
})
