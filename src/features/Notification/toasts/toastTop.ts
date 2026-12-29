/** The least distance from the top of a toast's area to the first toast. */
const MIN_TOP = 30
/** On Android, the gap between the status bar and the first toast. */
const ANDROID_GAP = 8

interface ToastTopOptions {
  /** `Platform.OS`. */
  os: string
  /** What the status area takes from the top of the window. */
  inset: number
  /** Where the area that toasts appear in begins: 0, or the top of the frame on an iPhone Duo. */
  frameTop: number
}

/** The distance from the top of the window to the first toast. */
export const toastTop = ({os, inset, frameTop}: ToastTopOptions): number =>
  Math.max(frameTop + MIN_TOP, os === 'android' ? inset + ANDROID_GAP : inset)
