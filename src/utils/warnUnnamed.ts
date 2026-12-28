import {resetWarnOnce, warnOnce} from './warnOnce'

/**
 * Tells the app's developer about a control that only the app can name for screen readers. Logs
 * once per text, so a list of the same control does not repeat it, and never in a release build.
 */
export const warnUnnamed = (component: string, message: string): void =>
  warnOnce(component, message)

/** For tests: forgets what was logged. */
export const resetWarnUnnamed = (): void => resetWarnOnce()
