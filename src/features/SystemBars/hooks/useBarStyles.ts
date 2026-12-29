import {useLayoutEffect, useState} from 'react'

import {Appearance, Platform, StatusBar} from 'react-native'

import NativeRottSystemBars from '../../../specs/NativeRottSystemBars'
import {isEdgeToEdge} from '../../../utils/isEdgeToEdge'
import {type SystemBarStyle} from '../models'

interface BarStyles {
  statusBar: SystemBarStyle | undefined
  navigationBar: SystemBarStyle | undefined
}

/** One entry per mounted SystemBars, in the order they mounted. */
const mounted: BarStyles[] = []

/** An entry came, changed or went, or the theme changed, and the bars were not told yet. */
let changed = false

/**
 * What the navigation bar has now: the system's own colour until a screen asks for one. Null when
 * that colour can be the one of another theme.
 */
let navigationBarStyle: SystemBarStyle | 'default' | null = 'default'

/** Listens to the system's theme while an entry is mounted. */
let themeSubscription: {remove: () => void} | null = null

/** React Native was told that the status bar lets the app show through. */
let isSeeThrough = false

/** The style of the last mounted entry that names one for this bar. */
const namedStyle = (bar: keyof BarStyles): SystemBarStyle | undefined => {
  for (let index = mounted.length - 1; index >= 0; index--) {
    const style = mounted[index]?.[bar]
    if (style) return style
  }

  return undefined
}

/**
 * Gives the status bar the icons that suit the system's theme, below every StatusBar on screen.
 * React Native's own default is light icons, which cannot be read on a white screen.
 */
const followTheme = () => {
  StatusBar.setBarStyle(Appearance.getColorScheme() === 'dark' ? 'light-content' : 'dark-content')
  // setBarStyle also puts its style on screen, over a StatusBar of the app's own. A change of the
  // stack, even one that comes to nothing, makes React Native send what the stack asks for.
  StatusBar.popStackEntry(StatusBar.pushStackEntry({}))
}

/**
 * Makes "translucent" and "no colour" the defaults below every StatusBar, and says so at once in
 * case one was there before. Up to 0.86 React Native sends its own defaults, "not translucent" and
 * opaque black, also with edge to edge on. Its own module ignores them then, but older versions of
 * react-native-keyboard-controller put theirs in its place, and that one draws an empty strip above
 * the app and, on Android 14 and below, a black bar. Since 0.87 React Native has neither method and
 * sends neither value.
 */
const keepStatusBarSeeThrough = () => {
  if (isSeeThrough || !isEdgeToEdge()) return

  isSeeThrough = true
  StatusBar.setTranslucent?.(true)
  StatusBar.setBackgroundColor?.('transparent')
}

/**
 * Tells the bars what the entries ask for once this turn of the event loop is over. Of several
 * calls in one turn the first to run does it all. None is cancelled: clearImmediate on Node 20
 * miscounts a handle that Jest's fake clock made.
 */
const update = () => {
  changed = true
  setImmediate(() => {
    if (!changed) return
    changed = false

    const style = namedStyle('navigationBar') ?? 'default'
    if (style !== navigationBarStyle) {
      navigationBarStyle = style
      NativeRottSystemBars?.setNavigationBarStyle(style)
    }

    // A colour that is named reaches the status bar through the StatusBar that SystemBars renders.
    if (!namedStyle('statusBar')) followTheme()
  })
}

/**
 * Brings the bars whose colour nobody names up to date with the theme. The native module reads the
 * theme only when it is told a style, so it has to hear the default again.
 */
const onTheme = () => {
  if (navigationBarStyle === 'default') navigationBarStyle = null
  update()
}

/**
 * Keeps the styles of the mounted SystemBars on Android, where React Native cannot colour the
 * navigation bar and its default for the status bar ignores the theme. The last mounted one that
 * gives a style wins. Layout effects, as React Native's StatusBar joins its own stack in the same
 * phase, so the two bars agree on which one is last.
 */
export const useBarStyles = (
  statusBar: SystemBarStyle | undefined,
  navigationBar: SystemBarStyle | undefined
): void => {
  const [entry] = useState<BarStyles>(() => ({statusBar, navigationBar}))

  useLayoutEffect(() => {
    if (Platform.OS !== 'android') return undefined

    keepStatusBarSeeThrough()
    mounted.push(entry)
    if (!themeSubscription) {
      themeSubscription = Appearance.addChangeListener(onTheme)
      // The theme may have changed while nobody listened.
      onTheme()
    }
    update()

    return () => {
      mounted.splice(mounted.indexOf(entry), 1)
      if (mounted.length === 0) {
        themeSubscription?.remove()
        themeSubscription = null
      }
      update()
    }
  }, [entry])

  // Changes the entry where it stands, so an update does not bring a screen to the front.
  useLayoutEffect(() => {
    if (Platform.OS !== 'android') return
    if (entry.statusBar === statusBar && entry.navigationBar === navigationBar) return

    entry.statusBar = statusBar
    entry.navigationBar = navigationBar
    update()
  }, [entry, statusBar, navigationBar])
}
