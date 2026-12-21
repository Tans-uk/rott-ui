import React from 'react'

import {plainPhone, resetScreenStore} from '../__fixtures__/postures'
import {ScreenMetricsFeed} from '../ScreenMetricsFeed'
import {getScreenLayout} from '../screenStore'

import {act, renderAsync} from '@testing-library/react-native'

import {SafeAreaInsetsContext} from 'react-native-safe-area-context'

// Like the real package: the context is exported, and the hook throws without a provider above.
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaInsetsContext: require('react').createContext(null),
  useSafeAreaInsets: () => {
    throw new Error('No safe area value available.')
  },
}))

afterEach(async () => {
  await act(async () => resetScreenStore())
})

describe('ScreenMetricsFeed with the package contexts', () => {
  it('takes the insets of the provider above', async () => {
    await renderAsync(
      <SafeAreaInsetsContext.Provider value={plainPhone.insets}>
        <ScreenMetricsFeed />
      </SafeAreaInsetsContext.Provider>
    )

    expect(getScreenLayout().insets).toEqual(plainPhone.insets)
  })

  it('feeds zero insets without a provider instead of throwing', async () => {
    await renderAsync(<ScreenMetricsFeed />)

    expect(getScreenLayout().insets).toEqual({top: 0, right: 0, bottom: 0, left: 0})
  })
})
