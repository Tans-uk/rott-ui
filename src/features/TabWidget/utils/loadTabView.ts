export type TabViewModule = typeof import('react-native-tab-view')

const TAB_VIEW_MISSING_WARNING =
  'TabWidget: install react-native-tab-view (and react-native-pager-view) for swipeable pages. Falling back to plain tab switching.'

let cached: TabViewModule | null | undefined
let warned = false

/**
 * Resolves the optional `react-native-tab-view` peer dependency.
 * Returns `null` when the package is not installed. The result is cached after the first call.
 */
export function loadTabView(): TabViewModule | null {
  if (cached !== undefined) return cached
  try {
    cached = require('react-native-tab-view') as TabViewModule
  } catch {
    cached = null
  }

  return cached
}

/** Warns (development only, once per module instance) that the optional pager is unavailable. */
export function warnTabViewMissing(): void {
  if (!__DEV__ || warned) return
  warned = true
  console.warn(TAB_VIEW_MISSING_WARNING)
}

/** Test-only: clears the "already warned" flag so each test starts with a fresh warner. */
export function resetTabViewWarningForTests(): void {
  warned = false
}
