import React from 'react'

import {Text} from 'react-native'

import {useOptionalSafeArea} from '../useSafeArea'

import {render, screen} from '@testing-library/react-native'

// The setup replaces this hook with a stand-in; this file needs the real one.
jest.unmock('../useSafeArea')

// A hand-written mock of the package, as an app's own tests often have: the hooks and the
// provider, but neither of the two contexts.
jest.mock('react-native-safe-area-context', () => {
  const inset = {top: 10, right: 0, bottom: 20, left: 0}
  const frame = {height: 800, width: 340, x: 0, y: 0}

  return {
    SafeAreaProvider: ({children}: {children: React.ReactNode}) => children,
    useSafeAreaInsets: () => inset,
    useSafeAreaFrame: () => frame,
  }
})

const Probe = () => <Text testID='insets'>{JSON.stringify(useOptionalSafeArea())}</Text>

describe('useOptionalSafeArea with a mock that has no contexts', () => {
  it('gives no insets instead of throwing', async () => {
    await render(<Probe />)

    expect(JSON.parse(screen.getByTestId('insets').props.children)).toEqual({
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
    })
  })
})
