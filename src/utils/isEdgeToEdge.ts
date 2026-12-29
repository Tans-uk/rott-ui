// @ts-expect-error The types of React Native 0.81 do not list DeviceInfo.
import {DeviceInfo, Platform} from 'react-native'

/** Whether the app runs edge to edge on Android; undefined where React Native does not say. */
export const isEdgeToEdge = (): boolean | undefined =>
  Platform.OS === 'android' ? DeviceInfo.getConstants().isEdgeToEdge : undefined
