import {useCallback, useEffect, useState} from 'react'

interface UseTabIndexInput {
  index?: number
  defaultIndex: number
  count: number
  onTabChange?: (index: number) => void
}

/** Controlled (`index`) or uncontrolled selected tab index, clamped to the available tabs. */
export function useTabIndex({index, defaultIndex, count, onTabChange}: UseTabIndexInput): {
  current: number
  change: (next: number) => void
} {
  const [internal, setInternal] = useState(defaultIndex)
  const raw = index ?? internal
  const current = count === 0 ? 0 : Math.min(Math.max(raw, 0), count - 1)

  // Uncontrolled only: commit the clamped value so the selection does not jump back when the
  // list grows again, and tell the parent once. Controlled mode stays display-only clamping.
  const outOfRange = index === undefined && count > 0 && (internal < 0 || internal > count - 1)
  useEffect(() => {
    if (!outOfRange) return
    const clamped = Math.min(Math.max(internal, 0), count - 1)
    setInternal(clamped)
    onTabChange?.(clamped)
    // onTabChange is intentionally not a dependency: only a range change should notify.
  }, [outOfRange, internal, count])

  const change = useCallback(
    (next: number) => {
      onTabChange?.(next)
      if (index === undefined) setInternal(next)
    },
    [index, onTabChange]
  )

  return {current, change}
}
