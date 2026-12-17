import React from 'react'

import {Platform} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {useSafeArea} from '../../../hooks/useSafeArea'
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
  (useSafeArea as jest.Mock).mockReturnValue({top, bottom: 0, left: 0, right: 0})

describe('Toast top offset', () => {
  const originalOS = Platform.OS

  afterEach(() => {
    Platform.OS = originalOS
    ;(useSafeArea as jest.Mock).mockReset()
    mockContainerProps.length = 0
  })

  it('on Android, sits the same 30 below the status bar when the app draws under it', async () => {
    Platform.OS = 'android'
    withTopInset(24)

    await render(<ToasterNotificationProvider />, {wrapper: undefined})

    expect(lastOffsetTop()).toBe(24 + 30)
  })

  it('on Android without edge to edge (no top inset), stays 30 from the top of the window', async () => {
    Platform.OS = 'android'
    withTopInset(0)

    await render(<ToasterNotificationProvider />, {wrapper: undefined})

    expect(lastOffsetTop()).toBe(30)
  })

  it("on iOS, keeps 30: the toast library's SafeAreaView adds the inset there", async () => {
    Platform.OS = 'ios'
    withTopInset(59)

    await render(<ToasterNotificationProvider />, {wrapper: undefined})

    expect(lastOffsetTop()).toBe(30)
  })
})
