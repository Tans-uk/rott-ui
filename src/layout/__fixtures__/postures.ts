import {Dimensions} from 'react-native'

import {resetCutOut} from '../cutOut'
import {toScreenLayout, type NativeScreenState, type Size} from '../screenLayout'
import {setInsets, setNativeState} from '../screenStore'

import {type EdgeInsets} from 'react-native-safe-area-context'

export type Posture = {native: NativeScreenState | null; window: Size; insets: EdgeInsets}

export type PostureName =
  | 'closed'
  | 'closedLandscapeLeft'
  | 'closedLandscapeRight'
  | 'openLeft'
  | 'openRight'
  | 'upright'
  | 'halfOpen'
  | 'splitLeft'
  | 'splitRight'

const insetsOf = (top: number, right: number, bottom: number, left: number): EdgeInsets => ({
  top,
  right,
  bottom,
  left,
})

const openSideways = (active: boolean): Posture => ({
  native: {
    isDuo: true,
    sideBarEdge: 'right',
    statusReserve: 124,
    statusReserveBottom: 0,
    fold: {x: 455.5, y: 0, width: 40, height: 669, active},
  },
  window: {width: 951, height: 669},
  insets: insetsOf(0, 84, 34, 0),
})

/** What a foldable iPhone reports in each posture, in points, as measured on the simulator. */
export const postures: Record<PostureName, Posture> = {
  closed: {
    native: {
      isDuo: true,
      sideBarEdge: 'right',
      statusReserve: 174,
      statusReserveBottom: 0,
      fold: null,
    },
    window: {width: 466, height: 678},
    insets: insetsOf(0, 84, 34, 0),
  },
  closedLandscapeLeft: {
    native: {
      isDuo: true,
      sideBarEdge: 'left',
      statusReserve: 82,
      statusReserveBottom: 0,
      fold: null,
    },
    window: {width: 678, height: 466},
    insets: insetsOf(0, 0, 34, 84),
  },
  // The one posture where the status area is at the bottom of the strip.
  closedLandscapeRight: {
    native: {
      isDuo: true,
      sideBarEdge: 'right',
      statusReserve: 0,
      statusReserveBottom: 82,
      fold: null,
    },
    window: {width: 678, height: 466},
    insets: insetsOf(0, 84, 34, 0),
  },
  openLeft: openSideways(false),
  openRight: openSideways(false),
  upright: {
    native: {
      isDuo: true,
      sideBarEdge: null,
      statusReserve: 0,
      statusReserveBottom: 0,
      fold: {x: 0, y: 455.5, width: 669, height: 40, active: false},
    },
    window: {width: 669, height: 951},
    insets: insetsOf(82, 0, 34, 0),
  },
  halfOpen: openSideways(true),
  splitLeft: {
    native: {
      isDuo: true,
      sideBarEdge: 'left',
      statusReserve: 0,
      statusReserveBottom: 0,
      fold: {x: 455.5, y: 0, width: 13.5, height: 669, active: false},
    },
    window: {width: 469, height: 669},
    insets: insetsOf(0, 0, 34, 0),
  },
  splitRight: {
    native: {
      isDuo: true,
      sideBarEdge: 'right',
      statusReserve: 124,
      statusReserveBottom: 0,
      fold: {x: 0, y: 0, width: 13.5, height: 669, active: false},
    },
    window: {width: 469, height: 669},
    insets: insetsOf(0, 84, 34, 0),
  },
}

/**
 * With the system's vertical bar turned off (`layout.sideBar: 'off'`), as measured on the
 * simulator: the status area is at the top, and nothing is reserved at a side. Apart from
 * `postures`, whose tests go through every posture with a bar.
 */
export const barOffPostures: Record<'closed' | 'openSideways', Posture> = {
  closed: {
    native: {
      isDuo: true,
      sideBarEdge: null,
      statusReserve: 0,
      statusReserveBottom: 0,
      fold: null,
    },
    window: {width: 466, height: 678},
    insets: insetsOf(82, 0, 34, 0),
  },
  openSideways: {
    native: {
      isDuo: true,
      sideBarEdge: null,
      statusReserve: 0,
      statusReserveBottom: 0,
      fold: {x: 455.5, y: 0, width: 40, height: 669, active: false},
    },
    window: {width: 951, height: 669},
    insets: insetsOf(82, 0, 34, 0),
  },
}

/** An ordinary phone: no native state. */
export const plainPhone: Posture = {
  native: null,
  window: {width: 390, height: 844},
  insets: insetsOf(47, 0, 34, 0),
}

export const layoutOf = (name: PostureName) => {
  const {native, window, insets} = postures[name]

  return toScreenLayout(native, window, insets)
}

/**
 * Puts the store back to how it starts in Jest: no native state, the launch insets, and no cut-out
 * seen in them. The window is always the live one, so a test that sets Dimensions puts those back
 * itself. The store listens to Dimensions only while it has subscribers, so unmounting (or
 * unsubscribing) removes that listener.
 */
export const resetScreenStore = () => {
  setNativeState(null)
  setInsets(null)
  resetCutOut()
}

const initialWindow = Dimensions.get('window')
const initialScreen = Dimensions.get('screen')

/** What `Dimensions.get('screen')` says on a Duo: the outer screen, also after opening. */
const DUO_SCREEN: Size = {width: 466, height: 678}

/**
 * As setPosture, but without the insets: what is known while the page is out of the window, behind
 * a fullScreen modal, and so reports none.
 */
export const setPostureWithoutInsets = (name: PostureName | 'plainPhone') => {
  const {native, window} = name === 'plainPhone' ? plainPhone : postures[name]

  setNativeState(native)
  Dimensions.set({
    window: {...initialWindow, ...window},
    screen: {...initialScreen, ...(native ? DUO_SCREEN : window)},
  })
}

/**
 * Puts the store and Dimensions into a posture. Wrap it in act() while a component is mounted, and
 * call resetPosture() after each test.
 */
export const setPosture = (name: PostureName | 'plainPhone') => {
  setPostureWithoutInsets(name)
  setInsets((name === 'plainPhone' ? plainPhone : postures[name]).insets)
}

/** Undoes setPosture: the store and Dimensions are as they were when this file was loaded. */
export const resetPosture = () => {
  Dimensions.set({window: initialWindow, screen: initialScreen})
  resetScreenStore()
}
