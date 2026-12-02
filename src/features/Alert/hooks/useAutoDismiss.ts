import {useEffect, useRef} from 'react'

import {useScreenReaderEnabled} from './useScreenReaderEnabled'

let warnedMissingOnClose = false

/**
 * Calls `onClose` once after `autoDismissMs`.
 *
 * The timer runs only while `autoDismissMs` is a finite number > 0, `onClose` is set and the screen reader is
 * known to be off. It restarts with the full value when `autoDismissMs` changes or the screen reader turns off,
 * and is cancelled when the screen reader turns on or on unmount. A new `onClose` identity does not restart it.
 */
export function useAutoDismiss(
  autoDismissMs: number | undefined,
  onClose: (() => void) | undefined
): void {
  const screenReaderEnabled = useScreenReaderEnabled()
  const onCloseRef = useRef(onClose)
  const hasDuration =
    typeof autoDismissMs === 'number' && Number.isFinite(autoDismissMs) && autoDismissMs > 0
  const hasOnClose = onClose !== undefined

  if (hasDuration && !hasOnClose && __DEV__ && !warnedMissingOnClose) {
    warnedMissingOnClose = true
    console.warn('[rott-ui] Alert: autoDismissMs does nothing without onClose.')
  }

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!hasDuration || !hasOnClose || screenReaderEnabled !== false) return undefined

    const timer = setTimeout(() => onCloseRef.current?.(), autoDismissMs)

    return () => clearTimeout(timer)
  }, [autoDismissMs, hasDuration, hasOnClose, screenReaderEnabled])
}
