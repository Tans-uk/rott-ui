import {useLayoutEffect} from 'react'

import {AppState, Platform, StatusBar, type NativeEventSubscription} from 'react-native'

/** One entry per component that mounted while the app was not in front, and is still there. */
const waiting = new Set<object>()

/** Listens for the app to come to the front while a component waits for that. */
let subscription: NativeEventSubscription | undefined

const stopWaiting = () => {
  waiting.clear()
  subscription?.remove()
  subscription = undefined
}

/**
 * Makes React Native send again what its stack asks for. It sends `hidden` only when that changes,
 * and nobody can ask it for the value it has, so an entry on top asks for both in turn. Each step
 * waits for the setImmediate in which React Native sends the one before.
 */
const sendAgain = () => {
  const hiding = StatusBar.pushStackEntry({hidden: true})
  setImmediate(() => {
    const showing = StatusBar.replaceStackEntry(hiding, {hidden: false})
    setImmediate(() => StatusBar.popStackEntry(showing))
  })
}

/**
 * Gives a new Android activity the status bar that the screens ask for. The app can mount in it
 * before it is in front, for example after the font size was changed. React Native has no activity
 * then: it drops what every StatusBar asks for, and does not send it later.
 */
export const useTopBarOnceInFront = (): void => {
  useLayoutEffect(() => {
    if (Platform.OS !== 'android' || AppState.currentState === 'active') return undefined

    const entry = {}
    waiting.add(entry)
    subscription ??= AppState.addEventListener('change', (state) => {
      if (state !== 'active') return
      stopWaiting()
      sendAgain()
    })

    return () => {
      waiting.delete(entry)
      if (waiting.size === 0) stopWaiting()
    }
  }, [])
}
