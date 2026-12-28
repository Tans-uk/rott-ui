import {createContext} from 'react'

import {Platform} from 'react-native'

import {getCutOut} from '../layout/cutOut'
import {RottUiContextModel} from '../models'

export const initialState: RottUiContextModel = {
  language: {
    name: 'en-US',
  },
  ...getCutOut(),
  deviceInfo:
    Platform.OS === 'android'
      ? {operatingSystemVersion: Platform.constants.Release, apiLevel: Platform.Version}
      : {operatingSystemVersion: Platform.Version as string, apiLevel: -1},
}

export const RottUiContext = createContext<RottUiContextModel>(initialState)
