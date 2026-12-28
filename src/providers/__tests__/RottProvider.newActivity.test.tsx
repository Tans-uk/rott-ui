import React from 'react'

import {AppState, NativeModules, Platform, StatusBar, type AppStateStatus} from 'react-native'

import {act, renderAsync} from '../../__tests__/utils/testUtils'
import {Container} from '../../features'
import {RottProvider} from '../RottProvider'

const {setStyle, setHidden} = NativeModules.StatusBarManager as Record<string, jest.Mock>

/** What the window of the activity in front was told. */
let topBar: {style?: string; hidden?: boolean} = {}
const listeners = new Set<(state: AppStateStatus) => void>()
const {OS} = Platform
const {currentState} = AppState

const turns = async () => {
  for (let count = 0; count < 4; count++) await new Promise<void>((done) => setImmediate(done))
}

/** The app comes to the front in a new window, which knows nothing of what was asked before. */
const openNewActivity = async () => {
  topBar = {}
  AppState.currentState = 'active'
  act(() => [...listeners].forEach((listener) => listener('active')))
  await turns()
}

beforeEach(() => {
  Platform.OS = 'android'
  AppState.currentState = 'background'
  setStyle!.mockImplementation((style) => {
    topBar.style = style
  })
  setHidden!.mockImplementation((hidden) => {
    topBar.hidden = hidden
  })
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => {
    listeners.add(listener)

    return {remove: () => listeners.delete(listener)} as any
  })
})

afterEach(() => {
  Platform.OS = OS
  AppState.currentState = currentState
  jest.restoreAllMocks()
})

it("gives a new activity the status bar of the app's own StatusBar beside it", async () => {
  // The Container hides the bar too, so it changes nothing that React Native would send.
  const app = (withScreen: boolean) => (
    <>
      <StatusBar barStyle='light-content' hidden />
      <RottProvider>{withScreen && <Container />}</RottProvider>
    </>
  )
  const {rerenderAsync, unmountAsync} = await renderAsync(app(false))
  await turns()
  expect(topBar).toEqual({style: 'light-content', hidden: true})

  await openNewActivity()
  expect(topBar).toEqual({style: 'light-content', hidden: true})

  await rerenderAsync(app(true))
  await turns()
  expect(topBar).toEqual({style: 'light-content', hidden: true})

  await unmountAsync()
  expect(listeners.size).toBe(0)
})
