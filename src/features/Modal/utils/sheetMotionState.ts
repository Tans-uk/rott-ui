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

/** The sheet draws and animates its own scrim. */
export const animatesSheet = (modal?: Pick<ModalProps, 'sheetAnimation' | 'fullScreen'>) =>
  modal?.sheetAnimation === 'slide-fade' && !modal.fullScreen
