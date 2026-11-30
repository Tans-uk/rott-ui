import React, {useEffect} from 'react'

import {AccessibilityInfo, Text} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {Input} from '../../Input'
import {Modal} from '../../Modal'
import {PanResponderAnimation} from '../../Modal/utils'
import {AlertDialog} from '../index'

import {act, fireEvent} from '@testing-library/react-native'

import {withTiming} from 'react-native-reanimated'

jest.mock('../../Modal/utils', () => {
  const actual = jest.requireActual('../../Modal/utils')

  return {...actual, PanResponderAnimation: jest.fn(actual.PanResponderAnimation)}
})

const DIALOG = 'alert-dialog-test-id'

const objectButtons = () => ({
  cancelButton: {text: 'COMMON.CANCEL' as const},
  confirmButton: {text: 'COMMON.OK' as const},
})

const flush = async () => {
  await act(async () => {
    await new Promise((resolve) => requestAnimationFrame(resolve))
  })
}

const track = <T,>(promise: Promise<T>) => {
  const spy = jest.fn()
  promise.then(spy)

  return spy
}

const showPlainModal = () => {
  act(() => {
    Modal.showModal({
      id: 1,
      visible: true,
      height: 100,
      children: <Text testID='plain-modal-child'>plain</Text>,
    })
  })
}

// Removing the modal below a dialog makes Modal render the dialog at the root instead of nested
// inside that modal, which remounts the dialog component.
const removePlainModal = () => act(() => Modal.hideModal(1))

const slideCalls = () =>
  (withTiming as jest.Mock).mock.calls.filter(
    ([value, config]) => value === 0 && config?.duration === 250
  )

describe('AlertDialog remounted while it stays open', () => {
  afterEach(() => jest.restoreAllMocks())

  it('does not replay the sheet entrance', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)
    ;(withTiming as jest.Mock).mockClear()
    let mounts = 0
    const MountCounter = () => {
      useEffect(() => {
        mounts += 1
      }, [])

      return <Text>content</Text>
    }
    const screen = await render(<></>)
    showPlainModal()
    act(() => {
      AlertDialog.show({
        text: 'x',
        presentation: 'sheet',
        content: <MountCounter />,
        buttons: objectButtons(),
      })
    })
    await flush()
    expect(slideCalls()).toHaveLength(1)
    const mountsBefore = mounts

    removePlainModal()
    await flush()

    expect(screen.queryByTestId('plain-modal-child')).toBeNull()
    expect(screen.getByTestId(DIALOG)).toBeTruthy()
    // The remount still happens (content state does not survive it, see the docs)...
    expect(mounts).toBeGreaterThan(mountsBefore)
    // ...but the sheet does not slide in again from below the screen.
    expect(slideCalls()).toHaveLength(1)
  })

  it('the docs content pattern shows the typed text after a remount', async () => {
    const ReasonInput = ({textRef}: {textRef: {current: string}}) => (
      <Input
        name='reason'
        type='default'
        placeholder='Reason'
        defaultValue={textRef.current}
        onChangeText={(text) => {
          textRef.current = text
        }}
      />
    )
    const reasonRef = {current: ''}
    const screen = await render(<></>)
    showPlainModal()
    act(() => {
      AlertDialog.show({content: <ReasonInput textRef={reasonRef} />, buttons: objectButtons()})
    })
    await flush()
    fireEvent.changeText(screen.getByTestId('default-input-test-id'), 'late delivery')

    removePlainModal()
    await flush()

    expect(reasonRef.current).toBe('late delivery')
    expect(screen.getByTestId('default-input-test-id').props.defaultValue).toBe('late delivery')
  })

  it('keeps the autoClose deadline of the first mount', async () => {
    await render(<></>)
    showPlainModal()
    jest.useFakeTimers()
    try {
      let promise!: Promise<boolean>
      act(() => {
        promise = AlertDialog.show({text: 'x', autoClose: 1000})
      })
      const spy = track(promise)
      act(() => {
        jest.advanceTimersByTime(600)
      })
      removePlainModal()
      act(() => {
        jest.advanceTimersByTime(500)
      })
      jest.useRealTimers()
      await flush()

      expect(spy).toHaveBeenCalledWith(false)
    } finally {
      jest.useRealTimers()
    }
  })
})

describe('AlertDialog sheet swipe-to-close', () => {
  it('travels the measured height of the sheet', async () => {
    const screen = await render(<></>)
    act(() => {
      AlertDialog.show({
        text: 'x',
        presentation: 'sheet',
        dismissible: true,
        buttons: objectButtons(),
      })
    })
    await flush()

    fireEvent(screen.getByTestId(DIALOG), 'layout', {
      nativeEvent: {layout: {x: 0, y: 0, width: 390, height: 312}},
    })
    await flush()

    const calls = (PanResponderAnimation as jest.Mock).mock.calls
    expect(calls[calls.length - 1][0]).toBe(312)
  })
})
