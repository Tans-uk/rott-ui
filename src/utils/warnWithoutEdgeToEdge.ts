// @ts-expect-error The types of React Native 0.81 do not list DeviceInfo.
import {DeviceInfo, Platform} from 'react-native'

import {warnOnce} from './warnOnce'

/**
 * Tells the app's developer when edge to edge is off on Android, which the library measures with.
 * A constant that is missing, as in Jest, says nothing about it.
 */
export const warnWithoutEdgeToEdge = (): void => {
  if (Platform.OS !== 'android') return

  const {isEdgeToEdge}: {isEdgeToEdge?: boolean} = DeviceInfo.getConstants()
  if (isEdgeToEdge !== false) return

  warnOnce(
    'RottProvider',
    'Edge to edge is off. Set edgeToEdgeEnabled=true in android/gradle.properties and rebuild ' +
      'the app. Without it the space beside the keyboard and at the bottom of the screen is ' +
      'measured wrong.'
  )
}
