declare const __DEV__: boolean

const warned = new Set<string>()

/**
 * Tells the app's developer about a control that only the app can name for screen readers. Logs
 * once per text, so a list of the same control does not repeat it, and never in a release build.
 */
export const warnUnnamed = (component: string, message: string): void => {
  if (typeof __DEV__ === 'undefined' || !__DEV__) return

  const text = `[rott-ui] ${component}: ${message}`
  if (warned.has(text)) return

  warned.add(text)
  console.warn(text)
}

/** For tests: forgets what was logged. */
export const resetWarnUnnamed = (): void => warned.clear()
