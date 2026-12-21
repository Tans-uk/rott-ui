import {useContext, useId, useLayoutEffect, useState} from 'react'

import {SideBarContext} from './sideBarContext'

type Press = () => void

/**
 * Lets something in a Container ask the Container's Header for a Back button. Headers with a free
 * left side say so, and the first of them answers the first request. It is not React state of the
 * Container's: a screen where nobody asks is not rendered again for it.
 */
export interface HeaderBack {
  /** A Header has room for the button. Returns the function that takes this back. */
  offer: (header: string) => () => void
  /** Asks for the button. Returns the function that takes this back. */
  request: (asker: string, press: Press) => () => void
  /** What the button of this Header does; null: it shows none. */
  pressFor: (header: string) => Press | null
  /** Whether a Header shows the button this one asked for. */
  isShown: (asker: string) => boolean
  subscribe: (listener: () => void) => () => void
}

export const createHeaderBack = (): HeaderBack => {
  let headers: string[] = []
  let requests: {asker: string; press: Press}[] = []
  const listeners = new Set<() => void>()
  const notify = () => listeners.forEach((listener) => listener())

  return {
    offer: (header) => {
      headers = [...headers, header]
      notify()

      return () => {
        headers = headers.filter((other) => other !== header)
        notify()
      }
    },
    request: (asker, press) => {
      const request = {asker, press}
      requests = [...requests, request]
      notify()

      return () => {
        requests = requests.filter((other) => other !== request)
        notify()
      }
    },
    pressFor: (header) => (headers[0] === header ? (requests[0]?.press ?? null) : null),
    isShown: (asker) => headers.length > 0 && requests[0]?.asker === asker,
    subscribe: (listener) => {
      listeners.add(listener)

      return () => {
        listeners.delete(listener)
      }
    },
  }
}

/**
 * For a Header: what its Back button does when something on the screen asked for one, else null.
 * `hasRoom`: it is a horizontal bar with nothing of its own on the left.
 */
export const useRequestedBack = (hasRoom: boolean): Press | null => {
  const {headerBack} = useContext(SideBarContext)
  const header = useId()
  const [press, setPress] = useState<Press | null>(null)

  // Layout effects here and below, so that the button is in its place in the first frame.
  useLayoutEffect(() => {
    if (!headerBack || !hasRoom) return

    const unsubscribe = headerBack.subscribe(() => setPress(() => headerBack.pressFor(header)))
    const withdraw = headerBack.offer(header)

    return () => {
      unsubscribe()
      withdraw()
    }
  }, [headerBack, hasRoom, header])

  return hasRoom && headerBack ? press : null
}

/**
 * Asks the Header of the enclosing Container for a Back button while `isWanted`. Returns whether
 * one shows it; false: the caller has to.
 */
export const useBackInHeader = (isWanted: boolean, press: Press): boolean => {
  const {headerBack} = useContext(SideBarContext)
  const asker = useId()
  const [isShown, setIsShown] = useState(false)

  useLayoutEffect(() => {
    if (!headerBack || !isWanted) return

    const unsubscribe = headerBack.subscribe(() => setIsShown(headerBack.isShown(asker)))
    const withdraw = headerBack.request(asker, press)

    return () => {
      unsubscribe()
      withdraw()
    }
  }, [headerBack, isWanted, asker, press])

  return isWanted && !!headerBack && isShown
}
