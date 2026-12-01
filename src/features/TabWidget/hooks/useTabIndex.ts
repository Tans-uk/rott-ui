import {useCallback, useState} from 'react'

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

  const change = useCallback(
    (next: number) => {
      onTabChange?.(next)
      if (index === undefined) setInternal(next)
    },
    [index, onTabChange]
  )

  return {current, change}
}
