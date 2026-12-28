import React from 'react'

import {Dimensions, Platform, Text} from 'react-native'

import {useOptionalSafeArea} from '../../../hooks/useSafeArea'
import {flat} from '../../../layout/__fixtures__/overlays'
import {Notification} from '../index'
import {NotificationProvider} from '../providers/NotificationProvider'

import {act, render, screen} from '@testing-library/react-native'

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

const {SafeAreaFrameContext, SafeAreaInsetsContext} = jest.requireActual(
  'react-native-safe-area-context/src/SafeAreaContext'
)

/** Shows a toast and says how far from the top of the window it is drawn. */
const topOfToast = async () => {
  await act(async () => void Notification.info('Title'))

  return flat(screen.getByTestId('toast-outlet-test-id')).top
}

/** An app in a window as large as the screen, so that the insets are used as they are given. */
const Window = ({top}: {top: number}) => {
  const {width, height} = Dimensions.get('screen')

  return (
    <SafeAreaFrameContext.Provider value={{x: 0, y: 0, width, height}}>
      <SafeAreaInsetsContext.Provider value={{top, bottom: 0, left: 0, right: 0}}>
        <NotificationProvider>
          <Text>App</Text>
        </NotificationProvider>
      </SafeAreaInsetsContext.Provider>
    </SafeAreaFrameContext.Provider>
  )
}

describe('NotificationProvider and the safe area', () => {
  const originalOS = Platform.OS

  afterEach(async () => {
    Platform.OS = originalOS
    await screen.unmountAsync()
  })

  it.each(['ios', 'android'] as const)(
    'works without a SafeAreaProvider above it (%s)',
    async (os) => {
      Platform.OS = os

      await render(
        <NotificationProvider>
          <Text>App</Text>
        </NotificationProvider>
      )

      expect(screen.getByText('App')).toBeOnTheScreen()
      expect(await topOfToast()).toBe(30)
    }
  )

  // On Android a small gap below the status bar; on iOS right at the inset.
  it.each([
    ['android', 0, 30],
    ['android', 24, 32],
    ['android', 52, 60],
    ['ios', 0, 30],
    ['ios', 24, 30],
    ['ios', 59, 59],
  ] as const)('on %s with a top inset of %d, draws the toast at %d', async (os, inset, top) => {
    Platform.OS = os
    await render(<Window top={inset} />)

    expect(await topOfToast()).toBe(top)
  })

  it('follows a top inset that changes, as on rotation', async () => {
    Platform.OS = 'android'
    await render(<Window top={52} />)
    expect(await topOfToast()).toBe(60)

    await screen.rerenderAsync(<Window top={0} />)

    expect(flat(screen.getByTestId('toast-outlet-test-id')).top).toBe(30)
  })

  it('useOptionalSafeArea gives the corrected insets when both contexts are provided', async () => {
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
