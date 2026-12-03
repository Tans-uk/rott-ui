import type {ModalProps} from '../models'

// Keyed on the modal's object in the provider's stack, not on component state: Modal re-parents
// the modals above one that is removed (remounting them while they stay on screen), and the root
// component instance takes over the next modal's props when the bottom one is removed. The
// object's identity survives both, and showModal with an existing id mutates it in place.

/** Sheets whose motion component has mounted at least once. */
export const presentedSheets = new WeakSet<ModalProps>()
/** Sheets whose entrance has started; a remount does not replay it. */
export const enteredSheets = new WeakSet<ModalProps>()
/** Sheets that were hidden and are running their exit; they leave the stack when it ends. */
export const closingSheets = new WeakSet<ModalProps>()

/** Closing sheets replaced by a re-show of their id: they leave the stack without being dismissed. */
export const replacedSheets = new WeakSet<ModalProps>()

/** The sheet draws and animates its own scrim. */
export const animatesSheet = (modal?: Pick<ModalProps, 'sheetAnimation' | 'fullScreen'>) =>
  modal?.sheetAnimation === 'slide-fade' && !modal.fullScreen

/** Where a closing sheet's exit had got to when it was last noted; a remount continues from there. */
export const sheetProgress = new WeakMap<ModalProps, number>()
/** The progress shared value of each sheet whose motion is mounted. */
export const liveSheetProgress = new WeakMap<ModalProps, {readonly value: number}>()

/**
 * Notes where each closing sheet's exit has got to. Called before a stack change that can
 * re-parent sheets: the remounted motion renders before the old one unmounts, and a shared value
 * must not be read during a render, so its starting point has to be known beforehand.
 */
export const rememberSheetProgress = (modals: readonly ModalProps[]) => {
  modals.forEach((modal) => {
    const live = closingSheets.has(modal) ? liveSheetProgress.get(modal) : undefined
    if (live) sheetProgress.set(modal, live.value)
  })
}
