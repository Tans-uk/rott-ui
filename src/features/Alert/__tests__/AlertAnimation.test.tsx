import React from 'react'

import {AccessibilityInfo, Platform} from 'react-native'

import {act, render} from '../../../__tests__/utils/testUtils'
import {Alert} from '../components'

import {ReduceMotion} from 'react-native-reanimated'

const base = {
  text: 'The record could not be sent.',
  size: 'full' as const,
  variant: 'warning' as const,
}
// restoreAllMocks does not reset this spy's calls here, so start every test from an empty one.
const mockAnnounce = () => {
  const spy = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation()

  spy.mockClear()

  return spy
}
const flush = () => act(async () => {})

describe('Alert animation', () => {
  const originalOS = Platform.OS

  beforeEach(() => {
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(false)
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)
  })

  afterEach(() => {
    Platform.OS = originalOS
    jest.restoreAllMocks()
  })

  it('animates the root only when onClose is set', async () => {
    const view = await render(<Alert {...base} title='T' onClose={jest.fn()} />)

    await flush()
    expect(view.getByTestId('alert-test-id').props.entering).toBeDefined()
    expect(view.getByTestId('alert-test-id').props.exiting).toBeDefined()
    // The root keeps its role and layout props.
    expect(view.getByTestId('alert-test-id').props.accessibilityRole).toBe('alert')

    await view.rerenderAsync(<Alert {...base} title='T' />)
    expect(view.getByTestId('alert-test-id').props.entering).toBeUndefined()
    expect(view.getByTestId('alert-test-id').props.exiting).toBeUndefined()
  })

  it('hands reduce motion to Reanimated on the first render', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
    const view = await render(<Alert {...base} onClose={jest.fn()} />)

    // No flush: the JS-side setting has not been read yet, so Reanimated itself must apply it.
    const root = view.getByTestId('alert-test-id')

    expect(root.props.entering.reduceMotion).toBe(ReduceMotion.System)
    expect(root.props.exiting.reduceMotion).toBe(ReduceMotion.System)
  })
})

describe('Alert announcement', () => {
  const originalOS = Platform.OS

  beforeEach(() => {
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(false)
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)
  })

  afterEach(() => {
    Platform.OS = originalOS
    jest.restoreAllMocks()
  })

  it('announces title and message once on iOS', async () => {
    Platform.OS = 'ios'
    const announce = mockAnnounce()
    const view = await render(<Alert {...base} title='Connection lost' announce />)

    await flush()
    expect(announce).toHaveBeenCalledTimes(1)
    expect(announce).toHaveBeenCalledWith('Connection lost. The record could not be sent.')

    await view.rerenderAsync(<Alert {...base} title='Another title' announce />)
    await flush()
    expect(announce).toHaveBeenCalledTimes(1)
  })

  it('announces only the message when there is no title, reading text.text', async () => {
    Platform.OS = 'ios'
    const announce = mockAnnounce()

    await render(<Alert {...base} text={{text: 'Label message'}} announce />)
    await flush()
    expect(announce).toHaveBeenCalledWith('Label message')
  })

  it('does not announce without announce', async () => {
    Platform.OS = 'ios'
    const announce = mockAnnounce()

    await render(<Alert {...base} title='T' />)
    await flush()
    expect(announce).not.toHaveBeenCalled()
  })

  it('announces once on Android too and sets no live region', async () => {
    Platform.OS = 'android'
    const announce = mockAnnounce()
    const view = await render(<Alert {...base} title='T' announce />)

    await flush()
    expect(announce).toHaveBeenCalledTimes(1)
    expect(announce).toHaveBeenCalledWith('T. The record could not be sent.')
    expect(view.getByTestId('alert-test-id').props.accessibilityLiveRegion).toBeUndefined()
  })

  it('does not announce on Android without announce', async () => {
    Platform.OS = 'android'
    const announce = mockAnnounce()

    await render(<Alert {...base} title='T' />)
    await flush()
    expect(announce).not.toHaveBeenCalled()
  })
})
