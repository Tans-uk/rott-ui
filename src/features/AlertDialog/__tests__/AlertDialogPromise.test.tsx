import React from 'react'

import {Keyboard, Modal as RNModal, ScrollView, Text} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {formatMessage} from '../../../libs'
import {RottProvider} from '../../../providers'
import {ActionMenu} from '../../ActionMenu'
import {Modal} from '../../Modal'
import {AlertDialog, alertDialogRef, useAlertDialog} from '../index'

import {act, fireEvent, renderHook} from '@testing-library/react-native'

const DIALOG = 'alert-dialog-test-id'
const CONFIRM = 'alert-dialog-confirm-button-test-id'
const CANCEL = 'alert-dialog-cancel-button-test-id'
const OUTSIDE = 'outside-tap-area-test-id'
// A scrim that closes nothing is hidden from screen readers, and so from a plain query.
const HIDDEN = {includeHiddenElements: true}
// A dismissible dialog fills Modal's container, so on device its own backdrop is what a tap hits.
const BACKDROP = 'alert-dialog-backdrop-test-id'

const objectButtons = (confirmExtra = {}, onConfirm = jest.fn(), onCancel = jest.fn()) => ({
  cancelButton: {text: 'COMMON.CANCEL' as const, onPress: onCancel},
  confirmButton: {text: 'COMMON.OK' as const, onPress: onConfirm, ...confirmExtra},
})

const track = <T,>(promise: Promise<T>) => {
  const spy = jest.fn()
  promise.then(spy)

  return spy
}

// Waits a frame too: a dialog removed before it reached the stack resolves a frame later.
const flush = async () => {
  await act(async () => {
    await new Promise((resolve) => requestAnimationFrame(resolve))
  })
}

describe('AlertDialog.show result', () => {
  it('resolves true on confirm and keeps the dialog open', async () => {
    const screen = await render(<></>)
    const onConfirm = jest.fn()
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({buttons: objectButtons({}, onConfirm)})
    })
    fireEvent.press(screen.getByTestId(CONFIRM))

    await expect(promise).resolves.toBe(true)
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId(DIALOG)).toBeTruthy()
  })

  it('closeOnPress closes after confirm', async () => {
    const screen = await render(<></>)
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({buttons: objectButtons({closeOnPress: true})})
    })
    fireEvent.press(screen.getByTestId(CONFIRM))

    await expect(promise).resolves.toBe(true)
    expect(screen.queryByTestId(DIALOG)).toBeNull()
  })

  it('resolves false on cancel', async () => {
    const screen = await render(<></>)
    const onCancel = jest.fn()
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({buttons: objectButtons({}, jest.fn(), onCancel)})
    })
    fireEvent.press(screen.getByTestId(CANCEL))

    await expect(promise).resolves.toBe(false)
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('resolves false on hide and autoClose', async () => {
    await render(<></>)
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({buttons: objectButtons()})
    })
    act(() => AlertDialog.hide())
    await expect(promise).resolves.toBe(false)

    jest.useFakeTimers()
    try {
      let timed!: Promise<boolean>
      act(() => {
        timed = AlertDialog.show({autoClose: 1000})
      })
      const spy = track(timed)
      act(() => {
        jest.advanceTimersByTime(1000)
      })
      jest.useRealTimers()
      await flush()
      expect(spy).toHaveBeenCalledWith(false)
    } finally {
      jest.useRealTimers()
    }
  })

  it('resolves once', async () => {
    const screen = await render(<></>)
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({buttons: objectButtons()})
    })
    const spy = track(promise)
    fireEvent.press(screen.getByTestId(CONFIRM))
    act(() => AlertDialog.hide())
    await flush()

    expect(spy).toHaveBeenCalledTimes(1)
    expect(spy).toHaveBeenCalledWith(true)
  })

  it('array form resolves the pressed index as passed', async () => {
    const screen = await render(<></>)
    let promise!: Promise<number | undefined>
    act(() => {
      promise = AlertDialog.show({
        buttons: [{text: 'COMMON.OK'}, null, {text: 'COMMON.BACK'}],
      })
    })
    fireEvent.press(screen.getByText(formatMessage('COMMON.BACK')))
    await expect(promise).resolves.toBe(2)

    let other!: Promise<number | undefined>
    act(() => {
      other = AlertDialog.show({buttons: [{text: 'COMMON.OK'}]})
    })
    act(() => AlertDialog.hide())
    await expect(other).resolves.toBeUndefined()
  })

  it('stacked dialogs resolve separately', async () => {
    const screen = await render(<></>)
    let bottom!: Promise<boolean>
    let top!: Promise<boolean>
    act(() => {
      bottom = AlertDialog.show({buttons: objectButtons()})
    })
    act(() => {
      top = AlertDialog.show({buttons: objectButtons()})
    })
    const bottomSpy = track(bottom)
    const topSpy = track(top)
    expect(screen.getAllByTestId(CANCEL)).toHaveLength(2)

    fireEvent.press(screen.getAllByTestId(CANCEL)[1])
    await flush()
    expect(topSpy).toHaveBeenCalledWith(false)
    expect(bottomSpy).not.toHaveBeenCalled()
    expect(screen.getAllByTestId(DIALOG)).toHaveLength(1)

    fireEvent.press(screen.getByTestId(CONFIRM))
    await flush()
    expect(bottomSpy).toHaveBeenCalledWith(true)
  })

  it('same id replaces and resolves the first', async () => {
    await render(<></>)
    let first!: Promise<boolean>
    let second!: Promise<boolean>
    act(() => {
      first = AlertDialog.show({id: 900, text: 'one'})
    })
    act(() => {
      second = AlertDialog.show({id: 900, text: 'two'})
    })
    const firstSpy = track(first)
    const secondSpy = track(second)
    await flush()

    expect(firstSpy).toHaveBeenCalledWith(false)
    expect(secondSpy).not.toHaveBeenCalled()
  })

  it('same id with a different dismissible takes the new Modal options', async () => {
    const screen = await render(<></>)
    let first!: Promise<boolean>
    let second!: Promise<boolean>
    act(() => {
      first = AlertDialog.show({id: 900, text: 'one', buttons: objectButtons()})
    })
    await flush()
    act(() => {
      second = AlertDialog.show({id: 900, text: 'two', dismissible: true, buttons: objectButtons()})
    })
    const firstSpy = track(first)
    const secondSpy = track(second)
    await flush()

    expect(firstSpy).toHaveBeenCalledWith(false)
    expect(secondSpy).not.toHaveBeenCalled()
    expect(screen.getByText('two')).toBeTruthy()
    expect(screen.UNSAFE_getAllByType(RNModal)).toHaveLength(1)

    // Back closes it only if Modal got the new disableOutsideClick.
    act(() => screen.UNSAFE_getByType(RNModal).props.onRequestClose())
    await flush()
    expect(secondSpy).toHaveBeenCalledWith(false)
    expect(screen.queryByTestId(DIALOG)).toBeNull()
  })

  it('same id with a different presentation takes the new Modal options', async () => {
    const screen = await render(<></>)
    act(() => {
      AlertDialog.show({id: 900, text: 'one', buttons: objectButtons()})
    })
    await flush()
    let second!: Promise<boolean>
    act(() => {
      second = AlertDialog.show({
        id: 900,
        text: 'two',
        presentation: 'sheet',
        buttons: objectButtons(),
      })
    })
    const secondSpy = track(second)
    await flush()

    expect(screen.getByText('two')).toBeTruthy()
    const scroll = screen.UNSAFE_getByType(ScrollView)
    expect(scroll.props.contentContainerStyle.justifyContent).toBeUndefined()
    expect(secondSpy).not.toHaveBeenCalled()
  })

  it('same id below another modal keeps its place (and its first Modal options)', async () => {
    const screen = await render(<></>)
    act(() => {
      AlertDialog.show({id: 900, text: 'one', buttons: objectButtons()})
    })
    act(() => {
      Modal.showModal({
        visible: true,
        height: 100,
        children: <Text testID='plain-modal-child'>plain</Text>,
      })
    })
    let second!: Promise<boolean>
    act(() => {
      second = AlertDialog.show({id: 900, text: 'two', dismissible: true, buttons: objectButtons()})
    })
    const secondSpy = track(second)
    await flush()

    expect(screen.getByText('two')).toBeTruthy()
    expect(screen.getByTestId('plain-modal-child')).toBeTruthy()
    expect(secondSpy).not.toHaveBeenCalled()
  })

  it('default ignores outside tap and back', async () => {
    const screen = await render(<></>)
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({buttons: objectButtons()})
    })
    const spy = track(promise)

    expect(screen.queryByTestId(BACKDROP)).toBeNull()
    fireEvent.press(screen.getByTestId(OUTSIDE, HIDDEN))
    act(() => screen.UNSAFE_getByType(RNModal).props.onRequestClose())
    await flush()

    expect(screen.getByTestId(DIALOG)).toBeTruthy()
    expect(spy).not.toHaveBeenCalled()
  })

  it('dismissible closes on outside tap and back', async () => {
    const screen = await render(<></>)
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({dismissible: true, buttons: objectButtons()})
    })
    fireEvent.press(screen.getByTestId(BACKDROP))
    await expect(promise).resolves.toBe(false)

    let viaBack!: Promise<boolean>
    act(() => {
      viaBack = AlertDialog.show({dismissible: true, buttons: objectButtons()})
    })
    act(() => screen.UNSAFE_getByType(RNModal).props.onRequestClose())
    await expect(viaBack).resolves.toBe(false)

    let array!: Promise<number | undefined>
    act(() => {
      array = AlertDialog.show({dismissible: true, buttons: [{text: 'COMMON.OK'}]})
    })
    fireEvent.press(screen.getByTestId(BACKDROP))
    await expect(array).resolves.toBeUndefined()
  })

  it('without provider resolves closed', async () => {
    await render(<></>)
    const saved = alertDialogRef.current
    ;(alertDialogRef as {current: unknown}).current = null
    try {
      await expect(AlertDialog.show({})).resolves.toBe(false)
      await expect(AlertDialog.show({buttons: [{text: 'COMMON.OK'}]})).resolves.toBeUndefined()
    } finally {
      ;(alertDialogRef as {current: unknown}).current = saved
    }
  })
})

describe('AlertDialog generated ids', () => {
  it('a plain modal opened after a dialog without id still renders', async () => {
    const screen = await render(<></>)
    act(() => {
      AlertDialog.show({buttons: objectButtons()})
    })
    act(() => {
      Modal.showModal({
        visible: true,
        height: 100,
        children: <Text testID='plain-modal-child'>plain</Text>,
      })
    })

    expect(screen.getByTestId(DIALOG)).toBeTruthy()
    expect(screen.getByTestId('plain-modal-child')).toBeTruthy()
  })

  it('a plain modal without an id above a dialog does not replace it', async () => {
    const screen = await render(<></>)
    // [plain 2, dialog 3]: Modal's old `length + 1` gave the next plain modal 3, the dialog's id.
    act(() => {
      Modal.showModal({
        id: 2,
        visible: true,
        height: 100,
        children: <Text testID='plain-below'>below</Text>,
      })
    })
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({buttons: objectButtons()})
    })
    const spy = track(promise)
    act(() => {
      Modal.showModal({
        visible: true,
        height: 100,
        children: <Text testID='plain-above'>above</Text>,
      })
    })
    await flush()

    expect(screen.getByTestId('plain-below')).toBeTruthy()
    expect(screen.getByTestId(DIALOG)).toBeTruthy()
    expect(screen.getByTestId('plain-above')).toBeTruthy()
    expect(spy).not.toHaveBeenCalled()
  })

  it('a plain modal and a dialog shown in the same tick get different ids', async () => {
    const screen = await render(<></>)
    let promise!: Promise<boolean>
    act(() => {
      Modal.showModal({
        visible: true,
        height: 100,
        children: <Text testID='plain-modal-child'>plain</Text>,
      })
      promise = AlertDialog.show({buttons: objectButtons()})
    })
    const spy = track(promise)
    await flush()

    expect(screen.getByTestId('plain-modal-child')).toBeTruthy()
    expect(screen.getByTestId(DIALOG)).toBeTruthy()
    expect(spy).not.toHaveBeenCalled()
  })

  it('two show() calls in one act get different ids and resolve separately', async () => {
    const screen = await render(<></>)
    let first!: Promise<boolean>
    let second!: Promise<boolean>
    act(() => {
      first = AlertDialog.show({buttons: objectButtons()})
      second = AlertDialog.show({buttons: objectButtons()})
    })
    const firstSpy = track(first)
    const secondSpy = track(second)
    expect(screen.getAllByTestId(DIALOG)).toHaveLength(2)

    fireEvent.press(screen.getAllByTestId(CANCEL)[1])
    await flush()
    expect(secondSpy).toHaveBeenCalledWith(false)
    expect(firstSpy).not.toHaveBeenCalled()
    expect(screen.getAllByTestId(DIALOG)).toHaveLength(1)
  })
})

describe('AlertDialog result follows the modal stack', () => {
  it('stays pending when a plain modal below the dialog is removed', async () => {
    const screen = await render(<></>)
    act(() => {
      Modal.showModal({
        visible: true,
        height: 100,
        children: <Text testID='plain-modal-child'>plain</Text>,
      })
    })
    // Modal gives a modal without an id one above the stack: 1 on an empty stack.
    const plainId = 1
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({buttons: objectButtons()})
    })
    const spy = track(promise)

    act(() => Modal.hideModal(plainId))
    await flush()

    expect(screen.queryByTestId('plain-modal-child')).toBeNull()
    expect(screen.getByTestId(DIALOG)).toBeTruthy()
    expect(spy).not.toHaveBeenCalled()

    fireEvent.press(screen.getByTestId(CANCEL))
    await flush()
    expect(spy).toHaveBeenCalledTimes(1)
    expect(spy).toHaveBeenCalledWith(false)
  })

  it('stays pending when a dialog below it is hidden', async () => {
    const screen = await render(<></>)
    let lower!: Promise<boolean>
    let upper!: Promise<boolean>
    act(() => {
      lower = AlertDialog.show({id: 10, text: 'lower', buttons: objectButtons()})
    })
    act(() => {
      upper = AlertDialog.show({id: 11, text: 'upper', buttons: objectButtons()})
    })
    const lowerSpy = track(lower)
    const upperSpy = track(upper)

    act(() => AlertDialog.hide(10))
    await flush()

    expect(lowerSpy).toHaveBeenCalledWith(false)
    expect(screen.getAllByTestId(DIALOG)).toHaveLength(1)
    expect(screen.getByText('upper')).toBeTruthy()
    expect(upperSpy).not.toHaveBeenCalled()

    fireEvent.press(screen.getByTestId(CONFIRM))
    await flush()
    expect(upperSpy).toHaveBeenCalledTimes(1)
    expect(upperSpy).toHaveBeenCalledWith(true)
  })

  it('resolves closed when the dialog is removed before it ever rendered', async () => {
    const screen = await render(<></>)
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({id: 20, buttons: objectButtons()})
      AlertDialog.hide(20)
    })
    const spy = track(promise)
    await flush()

    expect(screen.queryByTestId(DIALOG)).toBeNull()
    expect(spy).toHaveBeenCalledWith(false)
  })
})

describe('AlertDialog shown and hidden in the same tick', () => {
  it.each([
    ['AlertDialog.hide()', () => AlertDialog.hide()],
    ['Modal.hideModal()', () => Modal.hideModal()],
    ['Modal.hideAllModal(() => false)', () => Modal.hideAllModal(() => false)],
    ['ActionMenu.hideActionMenu()', () => ActionMenu.hideActionMenu()],
  ])('resolves the closed value after %s', async (_label, hide) => {
    const screen = await render(<></>)
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({buttons: objectButtons()})
      hide()
    })
    const spy = track(promise)
    await flush()

    expect(screen.queryByTestId(DIALOG)).toBeNull()
    expect(spy).toHaveBeenCalledWith(false)
  })

  it('removes only the dialog when a modal sits below it', async () => {
    const screen = await render(<></>)
    act(() => {
      Modal.showModal({
        visible: true,
        height: 100,
        children: <Text testID='plain-modal-child'>plain</Text>,
      })
    })
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({buttons: objectButtons()})
      AlertDialog.hide()
    })
    const spy = track(promise)
    await flush()

    expect(screen.getByTestId('plain-modal-child')).toBeTruthy()
    expect(spy).toHaveBeenCalledWith(false)
  })
})

describe('AlertDialog shown while another modal is removed in the same tick', () => {
  it('stays pending and on screen when Modal.hideModal(other) follows show()', async () => {
    const screen = await render(<></>)
    act(() => {
      Modal.showModal({
        id: 900,
        visible: true,
        height: 100,
        children: <Text testID='plain-modal-child'>plain</Text>,
      })
    })
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({buttons: objectButtons()})
      Modal.hideModal(900)
    })
    const spy = track(promise)
    await flush()

    expect(screen.queryByTestId('plain-modal-child')).toBeNull()
    expect(screen.getByTestId(DIALOG)).toBeTruthy()
    expect(spy).not.toHaveBeenCalled()
  })

  it('a dialog opened from another dialog button appears and stays pending', async () => {
    const screen = await render(<></>)
    let second!: Promise<boolean>
    let first!: Promise<boolean>
    act(() => {
      first = AlertDialog.show({
        text: 'first',
        buttons: {
          cancelButton: {
            text: 'COMMON.CANCEL',
            onPress: () => {
              second = AlertDialog.show({text: 'second', buttons: objectButtons()})
            },
          },
        },
      })
    })
    const firstSpy = track(first)
    // The library's handler hides the first dialog by id right after this onPress.
    fireEvent.press(screen.getByTestId(CANCEL))
    const secondSpy = track(second)
    await flush()

    expect(firstSpy).toHaveBeenCalledWith(false)
    expect(screen.queryByText('first')).toBeNull()
    expect(screen.getByText('second')).toBeTruthy()
    expect(secondSpy).not.toHaveBeenCalled()
  })
})

describe('AlertDialog double hide from a cancel handler', () => {
  // CVCInput's cancel onPress calls AlertDialog.hide(), then the dialog hides itself by id.
  it('removes the dialog and leaves the modal below it', async () => {
    const screen = await render(<></>)
    act(() => {
      Modal.showModal({
        visible: true,
        height: 100,
        children: <Text testID='plain-modal-child'>plain</Text>,
      })
    })
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({
        buttons: {cancelButton: {text: 'COMMON.OK', onPress: () => AlertDialog.hide()}},
      })
    })
    const spy = track(promise)
    fireEvent.press(screen.getByTestId(CANCEL))
    await flush()

    expect(screen.queryByTestId(DIALOG)).toBeNull()
    expect(screen.getByTestId('plain-modal-child')).toBeTruthy()
    expect(spy).toHaveBeenCalledWith(false)
  })
})

describe('AlertDialog under React.StrictMode', () => {
  const strictWrapper = ({children}: {children: React.ReactNode}) => (
    <React.StrictMode>
      <RottProvider>{children}</RottProvider>
    </React.StrictMode>
  )

  it('keeps the result pending after mount and resolves true on confirm', async () => {
    const screen = await render(<></>, {wrapper: strictWrapper})
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({buttons: objectButtons()})
    })
    const spy = track(promise)
    await flush()

    expect(screen.getByTestId(DIALOG)).toBeTruthy()
    expect(spy).not.toHaveBeenCalled()

    fireEvent.press(screen.getByTestId(CONFIRM))
    await flush()
    expect(spy).toHaveBeenCalledTimes(1)
    expect(spy).toHaveBeenCalledWith(true)
  })

  it('still resolves false on hide', async () => {
    await render(<></>, {wrapper: strictWrapper})
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({buttons: objectButtons()})
    })
    await flush()
    act(() => AlertDialog.hide())

    await expect(promise).resolves.toBe(false)
  })
})

describe('AlertDialog provider unmount', () => {
  // React Native's jest mock of Keyboard.addListener returns no subscription, which
  // KeyboardAvoidingView (inside Modal) calls remove() on when it unmounts.
  beforeEach(() => {
    jest.spyOn(Keyboard, 'addListener').mockReturnValue({remove: jest.fn()} as any)
  })
  afterEach(() => jest.restoreAllMocks())

  it('resolves every pending dialog with its closed value', async () => {
    const screen = await render(<></>)
    let object!: Promise<boolean>
    let array!: Promise<number | undefined>
    act(() => {
      object = AlertDialog.show({buttons: objectButtons()})
    })
    act(() => {
      array = AlertDialog.show({buttons: [{text: 'COMMON.OK'}]})
    })
    const objectSpy = track(object)
    const arraySpy = track(array)

    await screen.unmountAsync()
    await Promise.resolve()
    await Promise.resolve()

    expect(objectSpy).toHaveBeenCalledWith(false)
    expect(arraySpy).toHaveBeenCalledWith(undefined)
  })
})

describe('useAlertDialog().show outside a provider', () => {
  it('resolves the closed value of each form', async () => {
    const {result} = renderHook(() => useAlertDialog())

    await expect(result.current.show({buttons: objectButtons()})).resolves.toBe(false)
    await expect(result.current.show({title: 'x'})).resolves.toBe(false)
    await expect(
      result.current.show({buttons: [{text: 'COMMON.OK' as const}, null]})
    ).resolves.toBeUndefined()
  })
})
