import {useLayoutEffect, useState} from 'react'

import {Platform} from 'react-native'

import NativeRottSystemBars from '../../../specs/NativeRottSystemBars'
import {type SystemBarStyle} from '../models'

interface MountedStyle {
  style: SystemBarStyle | undefined
}

/** One entry per mounted SystemBars, in the order they mounted. */
const mounted: MountedStyle[] = []

/** What the navigation bar has now: the system's own colour until a screen asks for one. */
let current: SystemBarStyle | 'default' = 'default'

/** The style of the last mounted entry that names one. */
const wantedStyle = (): SystemBarStyle | 'default' => {
  for (let index = mounted.length - 1; index >= 0; index--) {
    const style = mounted[index]?.style
    if (style) return style
  }

  return 'default'
}

/**
 * Tells the module what the entries ask for once this turn of the event loop is over. Several calls
 * in one turn need no cancelling: the first to run sends the outcome, the others find it unchanged.
 * Cancelling would also break Jest on Node 20, whose clearImmediate miscounts a handle that a fake
 * clock made.
 */
const update = () => {
  setImmediate(() => {
    const style = wantedStyle()
    if (style === current) return

    current = style
    NativeRottSystemBars?.setNavigationBarStyle(style)
  })
}

/**
 * Asks for a colour of the buttons in Android's navigation bar while the component is mounted. The
 * last mounted one that gives a style wins. Layout effects, as React Native's StatusBar joins its
 * own stack in the same phase, so the two bars agree on which one is last.
 */
export const useNavigationBarStyle = (style: SystemBarStyle | undefined): void => {
  const [entry] = useState<MountedStyle>(() => ({style}))

  useLayoutEffect(() => {
    if (Platform.OS !== 'android') return undefined

    mounted.push(entry)
    update()

    return () => {
      mounted.splice(mounted.indexOf(entry), 1)
      update()
    }
  }, [entry])

  // Changes the entry where it stands, so an update does not bring a screen to the front.
  useLayoutEffect(() => {
    if (Platform.OS !== 'android' || entry.style === style) return

    entry.style = style
    update()
  }, [entry, style])
}
