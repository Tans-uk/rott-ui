export type TabViewModule = typeof import('react-native-tab-view')

const TAB_VIEW_MISSING_WARNING =
  'TabWidget: install react-native-tab-view (and react-native-pager-view) for swipeable pages. Falling back to plain tab switching.'

let cached: TabViewModule | null | undefined
let loadError: unknown
let warned = false

/** True when the error says the package is not installed (Node or Metro resolution failure). */
function isModuleNotFound(error: unknown): boolean {
  const {code, message} = (error ?? {}) as {code?: unknown; message?: unknown}
  if (code === 'MODULE_NOT_FOUND') return true

  return typeof message === 'string' && /Unable to resolve module|Cannot find module/.test(message)
}

/**
 * Resolves the optional `react-native-tab-view` peer dependency.
 * Returns `null` when the package is not installed. The result is cached after the first call.
 */
export function loadTabView(): TabViewModule | null {
  if (cached !== undefined) return cached
  try {
    cached = require('react-native-tab-view') as TabViewModule
  } catch (error) {
    cached = null
    loadError = error
  }

  return cached
}

/** Warns (development only, once per module instance) that the optional pager is unavailable. */
export function warnTabViewMissing(): void {
  if (!__DEV__ || warned) return
  warned = true
  // An installed package that throws while loading (e.g. an unlinked native module) is not
  // "missing"; show its error so the cause is not hidden behind the install hint.
  const detail =
    loadError !== undefined && !isModuleNotFound(loadError)
      ? ` (load error: ${(loadError as {message?: unknown})?.message ?? String(loadError)})`
      : ''
  console.warn(TAB_VIEW_MISSING_WARNING + detail)
}

/** Test-only: clears the "already warned" flag so each test starts with a fresh warner. */
export function resetTabViewWarningForTests(): void {
  warned = false
}
