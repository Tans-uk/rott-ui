import React from 'react'

import {plainPhone, postures, resetScreenStore} from '../__fixtures__/postures'
import {ScreenInsetsFeed} from '../ScreenInsetsFeed'
import {getScreenLayout} from '../screenStore'
import {useScreenLayout} from '../useScreenLayout'

import {act, renderAsync} from '@testing-library/react-native'

import {SafeAreaInsetsContext} from 'react-native-safe-area-context'

// Like the real package: the context and the launch metrics are exported, and the hook throws
// without a provider above.
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaInsetsContext: require('react').createContext(null),
  initialWindowMetrics: {
    frame: {x: 0, y: 0, width: 466, height: 678},
    insets: {top: 0, right: 84, bottom: 34, left: 0},
  },
  useSafeAreaInsets: () => {
    throw new Error('No safe area value available.')
  },
}))

afterEach(async () => {
  await act(async () => resetScreenStore())
})

describe('ScreenInsetsFeed with the package contexts', () => {
  it('takes the insets of the provider above', async () => {
    await renderAsync(
      <SafeAreaInsetsContext.Provider value={plainPhone.insets}>
        <ScreenInsetsFeed />
      </SafeAreaInsetsContext.Provider>
    )

    expect(getScreenLayout().insets).toEqual(plainPhone.insets)
  })

  it('keeps the launch insets without a provider instead of throwing', async () => {
    await renderAsync(<ScreenInsetsFeed />)

    expect(getScreenLayout().insets).toEqual(postures.closed.insets)
  })

  it("gives the first render the launch insets, then the provider's", async () => {
    const insets: unknown[] = []
    const Probe = () => {
      insets.push(useScreenLayout().insets)

      return null
    }
    await renderAsync(
      <SafeAreaInsetsContext.Provider value={plainPhone.insets}>
        <ScreenInsetsFeed />
        <Probe />
      </SafeAreaInsetsContext.Provider>
    )

    expect(insets).toEqual([postures.closed.insets, plainPhone.insets])
  })
})
