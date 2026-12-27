declare const __DEV__: boolean

const warned = new Set<string>()

/**
 * Tells the app's developer about something only the app can fix. Logs once per text, and never in
 * a release build.
 */
export const warnOnce = (component: string, message: string): void => {
  if (typeof __DEV__ === 'undefined' || !__DEV__) return

  const text = `[rott-ui] ${component}: ${message}`
  if (warned.has(text)) return

  warned.add(text)
  console.warn(text)
}

/** For tests: forgets what was logged. */
export const resetWarnOnce = (): void => warned.clear()
