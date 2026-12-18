import React from 'react'

import {Platform} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {useOptionalSafeArea} from '../../../hooks/useSafeArea'
import {ToasterNotificationProvider} from '../providers/ToasterNotificationProvider'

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

const lastOffsetTop = () => mockContainerProps[mockContainerProps.length - 1]?.offsetTop

const withTopInset = (top: number) =>
  (useOptionalSafeArea as jest.Mock).mockReturnValue({top, bottom: 0, left: 0, right: 0})

describe('Toast top offset', () => {
  const originalOS = Platform.OS

  afterEach(() => {
    Platform.OS = originalOS
    ;(useOptionalSafeArea as jest.Mock).mockReset()
    mockContainerProps.length = 0
  })

  // iOS: the toast library's SafeAreaView pads only where the toast overlaps the inset, so a
  // toast 30 from the top ends up at max(30, inset). Android has no such padding; the provider
  // gives it max(30, inset + 8), a small gap below the status bar.
  it.each([
    [0, 30],
    [24, 32],
    [52, 60],
  ])('on Android with a top inset of %d, offsets the toast by %d', async (inset, offset) => {
    Platform.OS = 'android'
    withTopInset(inset)

    await render(<ToasterNotificationProvider />, {wrapper: undefined})

    expect(lastOffsetTop()).toBe(offset)
  })

  it('on Android, follows a top inset that changes, as on rotation', async () => {
    Platform.OS = 'android'
    withTopInset(52)
    const view = await render(<ToasterNotificationProvider />, {wrapper: undefined})
    expect(lastOffsetTop()).toBe(60)

    withTopInset(0)
    await view.rerenderAsync(<ToasterNotificationProvider />)

    expect(lastOffsetTop()).toBe(30)
  })

  it.each([0, 24, 59])(
    "on iOS with a top inset of %d, passes 30: the library's SafeAreaView handles the inset",
    async (inset) => {
      Platform.OS = 'ios'
      withTopInset(inset)

      await render(<ToasterNotificationProvider />, {wrapper: undefined})

      expect(lastOffsetTop()).toBe(30)
    }
  )
})
