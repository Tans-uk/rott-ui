import type {ModalProps} from '../models'
import {animatesSheet, closingSheets, presentedSheets} from './sheetMotionState'

/**
 * The state updater of one `hideModal(id)` call. It is created per call because React may run an
 * updater more than once (StrictMode runs it twice on the same state) and the run has to know
 * which sheet the call itself marked as closing.
 * @internal
 */
export const createHideModalUpdater = (id?: number) => {
  // The sheet this call marked as closing, so a repeated run of the updater (StrictMode)
  // reaches the same result instead of treating it as closed by someone else.
  let marked: ModalProps | undefined

  return (prevState: ModalProps[]): ModalProps[] => {
    const isClosing = (modal: ModalProps) => modal !== marked && closingSheets.has(modal)
    const live = prevState.filter((modal) => !isClosing(modal))
    const target = id ? live.find((modal) => modal.id === id) : live.at(-1)

    // React can also rerun the updater on another state (an update of a higher priority rebased
    // under it). If that run closes something else, or nothing, the sheet an earlier run marked
    // must not stay closing: it would animate out although this call no longer hides it.
    if (marked && target !== marked) {
      closingSheets.delete(marked)
      marked = undefined
    }

    // A sheet on screen stays in the stack while it animates out; it removes itself at the end.
    // One that never mounted has nothing to animate.
    if (target && animatesSheet(target) && presentedSheets.has(target)) {
      closingSheets.add(target)
      marked = target

      return [...prevState]
    }

    if (live.length === prevState.length) {
      return id
        ? prevState.filter((modal) => modal.id !== id)
        : prevState.slice(0, prevState.length - 1)
    }

    // A closing sheet is not a target: hiding it again does nothing, and a hide without an id
    // closes the last modal that is still open.
    return target ? prevState.filter((modal) => modal !== target) : prevState
  }
}
