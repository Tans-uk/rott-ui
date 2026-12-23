import {useContext, useId, useLayoutEffect, useState} from 'react'

import {SideBarContext} from './sideBarContext'

type Press = () => void

/**
 * Who shows the Back button that was asked for. `header`: a Header does. `asker`: no Header can, the
 * asker has to. `nobody`: something opened later has the one Back of the screen for now.
 */
export type BackPlace = 'header' | 'asker' | 'nobody'

/**
 * Lets a part of a screen, a TwoPane, take over the Back button of the Container it is in. There is
 * one at a time, for what asked last; Android's back button asks its listeners in that order too. A
 * Header with a back button of its own lends it, else the first with a free left side shows one. It
 * is not React state of the Container's: a screen where nobody asks is not rendered again for it.
 */
export interface HeaderBack {
  /**
   * A Header can show the button, in the place of its `own` or on its free left side. Returns the
   * function that takes this back.
   */
  offer: (header: string, own: boolean) => () => void
  /** Asks for the button. Returns the function that takes this back. */
  request: (asker: string, press: Press) => () => void
  /** What the button of this Header does; null: it was not asked. */
  pressFor: (header: string) => Press | null
  placeFor: (asker: string) => BackPlace
  subscribe: (listener: () => void) => () => void
}

export const createHeaderBack = (): HeaderBack => {
  let headers: {header: string; own: boolean}[] = []
  let requests: {asker: string; press: Press}[] = []
  const listeners = new Set<() => void>()
  const notify = () => listeners.forEach((listener) => listener())
  const chosen = () => headers.find(({own}) => own) ?? headers[0]
  const current = () => requests[requests.length - 1]

  return {
    offer: (header, own) => {
      const offered = {header, own}
      headers = [...headers, offered]
      notify()

      return () => {
        headers = headers.filter((other) => other !== offered)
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
    pressFor: (header) => (chosen()?.header === header ? (current()?.press ?? null) : null),
    placeFor: (asker) => {
      if (current()?.asker !== asker) return 'nobody'

      return chosen() ? 'header' : 'asker'
    },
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
 * `room`: `own`, its own back button; `free`, nothing on its left side; null, neither.
 */
export const useRequestedBack = (room: 'own' | 'free' | null): Press | null => {
  const {headerBack} = useContext(SideBarContext)
  const header = useId()
  const [press, setPress] = useState<Press | null>(null)

  // Layout effects here and below, so that the button is in its place in the first frame.
  useLayoutEffect(() => {
    if (!headerBack || !room) return

    const unsubscribe = headerBack.subscribe(() => setPress(() => headerBack.pressFor(header)))
    const withdraw = headerBack.offer(header, room === 'own')

    return () => {
      unsubscribe()
      withdraw()
    }
  }, [headerBack, room, header])

  return room && headerBack ? press : null
}

/**
 * Asks for the Back button of the enclosing Container while `isWanted`. Without a Container the
 * caller has to show it.
 */
export const useBackPlace = (isWanted: boolean, press: Press): BackPlace => {
  const {headerBack} = useContext(SideBarContext)
  const asker = useId()
  const [place, setPlace] = useState<BackPlace>('nobody')

  useLayoutEffect(() => {
    if (!headerBack || !isWanted) return

    const unsubscribe = headerBack.subscribe(() => setPlace(headerBack.placeFor(asker)))
    const withdraw = headerBack.request(asker, press)

    return () => {
      unsubscribe()
      withdraw()
    }
  }, [headerBack, isWanted, asker, press])

  if (!isWanted) return 'nobody'

  return headerBack ? place : 'asker'
}
