import React from 'react'

import {Platform, Text} from 'react-native'

import {useOptionalSafeArea} from '../../../hooks/useSafeArea'
import {NotificationProvider} from '../providers/NotificationProvider'
import {ToasterNotificationProvider} from '../providers/ToasterNotificationProvider'

import {render, screen} from '@testing-library/react-native'

// The setup replaces the safe area hook and the safe area package with stand-ins that never
// throw. This file needs the real ones: without a SafeAreaProvider the package's hooks throw.
jest.unmock('../../../hooks/useSafeArea')
jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context/src/SafeAreaContext')

  return {
    SafeAreaInsetsContext: actual.SafeAreaInsetsContext,
    SafeAreaFrameContext: actual.SafeAreaFrameContext,
    useSafeAreaInsets: actual.useSafeAreaInsets,
    useSafeAreaFrame: actual.useSafeAreaFrame,
  }
})

/** Records the props the toast container receives; it renders nothing. */
const mockContainerProps: {offsetTop?: number}[] = []

jest.mock('react-native-toast-notifications', () => {
  const {Component} = require('react')

  return {
    __esModule: true,
    default: class MockToastContainer extends Component<any, {toasts: unknown[]}> {
      state = {toasts: []}

      render() {
        mockContainerProps.push(this.props)

        return null
      }
    },
  }
})

const {SafeAreaFrameContext, SafeAreaInsetsContext} = jest.requireActual(
  'react-native-safe-area-context/src/SafeAreaContext'
)

const lastOffsetTop = () => mockContainerProps[mockContainerProps.length - 1]?.offsetTop

describe('Notification providers and the safe area', () => {
  const originalOS = Platform.OS

  afterEach(() => {
    Platform.OS = originalOS
    mockContainerProps.length = 0
  })

  it.each(['ios', 'android'] as const)(
    'NotificationProvider works without a SafeAreaProvider above it (%s)',
    async (os) => {
      Platform.OS = os

      await render(
        <NotificationProvider>
          <Text>App</Text>
        </NotificationProvider>
      )

      expect(screen.getByText('App')).toBeOnTheScreen()
      expect(lastOffsetTop()).toBe(30)
    }
  )

  it('ToasterNotificationProvider works without a SafeAreaProvider above it', async () => {
    Platform.OS = 'android'

    await render(
      <ToasterNotificationProvider>
        <Text>App</Text>
      </ToasterNotificationProvider>
    )

    expect(screen.getByText('App')).toBeOnTheScreen()
    expect(lastOffsetTop()).toBe(30)
  })

  it('on Android, still places the toast below the status bar inside a SafeAreaProvider', async () => {
    Platform.OS = 'android'
    const {width, height} = require('react-native').Dimensions.get('screen')

    await render(
      <SafeAreaFrameContext.Provider value={{x: 0, y: 0, width, height}}>
        <SafeAreaInsetsContext.Provider value={{top: 52, bottom: 0, left: 0, right: 0}}>
          <NotificationProvider>
            <Text>App</Text>
          </NotificationProvider>
        </SafeAreaInsetsContext.Provider>
      </SafeAreaFrameContext.Provider>
    )

    expect(lastOffsetTop()).toBe(60)
  })

  it('useOptionalSafeArea gives the corrected insets when both contexts are provided', async () => {
    const {Dimensions} = require('react-native')
    const {width, height} = Dimensions.get('screen')
    const Probe = () => <Text testID='insets'>{JSON.stringify(useOptionalSafeArea())}</Text>

    // A frame shorter than the screen: the insets come from the frame and the screen.
    await render(
      <SafeAreaFrameContext.Provider value={{x: 0, y: 40, width, height: height - 60}}>
        <SafeAreaInsetsContext.Provider value={{top: 0, bottom: 0, left: 0, right: 0}}>
          <Probe />
        </SafeAreaInsetsContext.Provider>
      </SafeAreaFrameContext.Provider>
    )

    expect(JSON.parse(screen.getByTestId('insets').props.children)).toEqual({
      top: 40,
      bottom: 20,
      left: 0,
      right: 0,
    })
  })
})
