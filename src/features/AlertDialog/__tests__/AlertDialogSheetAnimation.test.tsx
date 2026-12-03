import React from 'react'

import {AccessibilityInfo} from 'react-native'

import {act, fireEvent, render} from '../../../__tests__/utils/testUtils'
import {Modal, modalRef} from '../../Modal'
import {AlertDialog, type AlertDialogModel} from '../index'

import {useSharedValue, withTiming} from 'react-native-reanimated'

const DIALOG = 'alert-dialog-test-id'
const CONFIRM = 'alert-dialog-confirm-button-test-id'
const SCRIM = 'modal-sheet-scrim-test-id'

// The global mock hands out a new shared value on every render; here a value lives as long as
// its component, as on device.
function useStableSharedValue<T>(value: T) {
  return React.useRef({value}).current
}

const objectButtons = (confirmExtra = {}) => ({
  cancelButton: {text: 'COMMON.CANCEL' as const},
  confirmButton: {text: 'COMMON.OK' as const, ...confirmExtra},
})

const track = <T,>(promise: Promise<T>) => {
  const spy = jest.fn()
  promise.then(spy)

  return spy
}

/** Lets the reduce-motion promise settle and every pending animation callback run. */
const settle = async () => {
  for (let i = 0; i < 2; i++) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
  }
  await act(async () => {
    await new Promise((resolve) => requestAnimationFrame(resolve))
  })
}

const stack = () => modalRef.current?.modals ?? []

/**
 * Lets settled Promises reach their handlers without a macrotask. An async act() waits with
 * setImmediate, and Node may run the exit's setTimeout(0) before it, ending the exit too early.
 */
const flushPromises = async () => {
  for (let i = 0; i < 3; i++) await Promise.resolve()
}

/** The card's own entrance: its slide from below the screen to 0 over 250 ms. */
const cardSlideCalls = () =>
  (withTiming as jest.Mock).mock.calls.filter(
    ([value, config]) => value === 0 && config?.duration === 250
  )

describe('AlertDialog sheetAnimation slide-fade', () => {
  const originalTiming = (withTiming as jest.Mock).getMockImplementation()
  const originalSharedValue = (useSharedValue as jest.Mock).getMockImplementation()

  beforeEach(() => {
    ;(useSharedValue as jest.Mock).mockImplementation(useStableSharedValue)
    ;(withTiming as jest.Mock).mockImplementation((value, _config, callback) => {
      if (callback) setTimeout(() => callback(true), 0)

      return value
    })
    ;(withTiming as jest.Mock).mockClear()
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)
  })

  afterEach(() => {
    ;(withTiming as jest.Mock).mockImplementation(originalTiming)
    ;(useSharedValue as jest.Mock).mockImplementation(originalSharedValue)
    jest.restoreAllMocks()
  })

  /** What the provider passed to showModal, as Modal keeps it in its stack. */
  const lastShowModalArg = () => stack().at(-1)!

  it('hands the animation to Modal and skips the card entrance', async () => {
    const screen = await render(<></>)
    act(() => {
      AlertDialog.show({
        text: 'x',
        presentation: 'sheet',
        sheetAnimation: 'slide-fade',
        buttons: objectButtons(),
      })
    })
    await settle()

    expect(lastShowModalArg().sheetAnimation).toBe('slide-fade')
    expect(screen.getByTestId(SCRIM)).toBeTruthy()
    // Modal runs the entrance (progress to 1); the card's own slide to 0 does not run.
    expect(cardSlideCalls()).toHaveLength(0)
    expect(
      (withTiming as jest.Mock).mock.calls.filter(([value]) => value === 1).length
    ).toBeGreaterThan(0)
  })

  it('a button that closes the dialog removes it only after the exit', async () => {
    const screen = await render(<></>)
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({
        text: 'x',
        presentation: 'sheet',
        sheetAnimation: 'slide-fade',
        buttons: objectButtons({closeOnPress: true}),
      })
    })
    await settle()
    const spy = track(promise)

    act(() => fireEvent.press(screen.getByTestId(CONFIRM)))
    // The pressed value resolves at the press, as without the option...
    await flushPromises()
    expect(spy).toHaveBeenCalledWith(true)
    // ...while the sheet stays drawn until its exit has run.
    expect(screen.getByTestId(DIALOG)).toBeTruthy()
    expect(stack()).toHaveLength(1)

    await settle()
    expect(screen.queryByTestId(DIALOG)).toBeNull()
    expect(stack()).toHaveLength(0)
  })

  it('AlertDialog.hide resolves the closed value once the exit has finished', async () => {
    const screen = await render(<></>)
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({
        id: 40,
        text: 'x',
        presentation: 'sheet',
        sheetAnimation: 'slide-fade',
        buttons: objectButtons(),
      })
    })
    await settle()
    const spy = track(promise)

    act(() => AlertDialog.hide(40))
    await flushPromises()
    expect(spy).not.toHaveBeenCalled()
    expect(screen.getByTestId(DIALOG)).toBeTruthy()

    await settle()
    expect(spy).toHaveBeenCalledWith(false)
    expect(screen.queryByTestId(DIALOG)).toBeNull()
  })

  it('hide without an id skips a dialog that is already closing', async () => {
    await render(<></>)
    const lower = jest.fn()
    const upper = jest.fn()
    const sheet = (onDismiss: () => void): AlertDialogModel => ({
      text: 'x',
      presentation: 'sheet',
      sheetAnimation: 'slide-fade',
      onDismiss,
      buttons: objectButtons(),
    })
    act(() => {
      AlertDialog.show(sheet(lower))
    })
    act(() => {
      AlertDialog.show(sheet(upper))
    })
    await settle()

    act(() => AlertDialog.hide())
    expect(upper).toHaveBeenCalledTimes(1)
    // The upper sheet is running its exit and still in the stack; the next hide closes the lower.
    expect(stack()).toHaveLength(2)

    act(() => AlertDialog.hide())
    expect(lower).toHaveBeenCalledTimes(1)
    expect(upper).toHaveBeenCalledTimes(1)

    await settle()
    expect(stack()).toHaveLength(0)
  })

  it('is ignored for the dialog presentation', async () => {
    const screen = await render(<></>)
    act(() => {
      AlertDialog.show({
        text: 'x',
        sheetAnimation: 'slide-fade',
        buttons: objectButtons(),
      } as AlertDialogModel)
    })
    await settle()

    expect('sheetAnimation' in lastShowModalArg()).toBe(false)
    expect(screen.queryByTestId(SCRIM)).toBeNull()

    act(() => Modal.hideModal())
    expect(stack()).toHaveLength(0)
  })

  it('without the option the sheet keeps its own slide and Modal gets no sheetAnimation', async () => {
    const screen = await render(<></>)
    act(() => {
      AlertDialog.show({text: 'x', presentation: 'sheet', buttons: objectButtons()})
    })
    await settle()

    expect('sheetAnimation' in lastShowModalArg()).toBe(false)
    expect(screen.queryByTestId(SCRIM)).toBeNull()
    expect(cardSlideCalls()).toHaveLength(1)
  })

  it('a replacement without the option does not slide the card in again', async () => {
    await render(<></>)
    act(() => {
      AlertDialog.show({
        id: 42,
        text: 'x',
        presentation: 'sheet',
        sheetAnimation: 'slide-fade',
        buttons: objectButtons(),
      })
    })
    await settle()

    act(() => {
      AlertDialog.show({id: 42, text: 'y', presentation: 'sheet', buttons: objectButtons()})
    })
    await settle()

    expect(stack()).toHaveLength(1)
    expect(stack()[0]?.sheetAnimation).toBeUndefined()
    // The sheet is already on screen: the replacement card starts in place and does not slide.
    expect(cardSlideCalls()).toHaveLength(0)
  })

  it('a replacement that changes sheetAnimation takes the new Modal options', async () => {
    await render(<></>)
    act(() => {
      AlertDialog.show({id: 41, text: 'x', presentation: 'sheet', buttons: objectButtons()})
    })
    await settle()
    act(() => {
      AlertDialog.show({
        id: 41,
        text: 'y',
        presentation: 'sheet',
        sheetAnimation: 'slide-fade',
        buttons: objectButtons(),
      })
    })
    await settle()

    expect(stack()).toHaveLength(1)
    expect(stack()[0]?.sheetAnimation).toBe('slide-fade')
  })
})
