import React from 'react'

import {Keyboard, Modal as RNModal} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {formatMessage} from '../../../libs'
import {Modal, modalRef} from '../../Modal'
import {AlertDialog} from '../index'

import {act, fireEvent} from '@testing-library/react-native'

const CONFIRM = 'alert-dialog-confirm-button-test-id'
const CANCEL = 'alert-dialog-cancel-button-test-id'
const BACKDROP = 'alert-dialog-backdrop-test-id'

const buttons = () => ({
  cancelButton: {text: 'COMMON.CANCEL' as const},
  confirmButton: {text: 'COMMON.OK' as const},
})

describe('AlertDialog translate', () => {
  it('translates button texts by default and shows them as given when translate is false', async () => {
    const screen = await render(<></>)
    act(() => {
      AlertDialog.show({buttons: buttons()})
    })
    expect(screen.getByText(formatMessage('COMMON.OK'))).toBeTruthy()
    expect(screen.queryByText('COMMON.OK')).toBeNull()
    act(() => AlertDialog.hide())

    act(() => {
      AlertDialog.show({translate: false, buttons: buttons()})
    })
    expect(screen.getByText('COMMON.OK')).toBeTruthy()
    expect(screen.getByText('COMMON.CANCEL')).toBeTruthy()
    act(() => AlertDialog.hide())

    act(() => {
      AlertDialog.show({translate: false, buttonLayout: 'vertical', buttons: buttons()})
    })
    expect(screen.getByText('COMMON.OK')).toBeTruthy()
    expect(screen.getByText('COMMON.CANCEL')).toBeTruthy()
    act(() => AlertDialog.hide())

    act(() => {
      // A plain string compiles: `text` accepts any string next to the translation keys.
      const raw = (text: string) => ({text})
      AlertDialog.show({translate: false, buttons: [raw('Raw one'), null, raw('Raw two')]})
    })
    expect(screen.getByText('Raw one')).toBeTruthy()
    expect(screen.getByText('Raw two')).toBeTruthy()
  })
})

describe('AlertDialog buttons: null', () => {
  it('renders no buttons', async () => {
    const screen = await render(<></>)
    // `null` types like the object form: the Promise is boolean.
    let promise!: Promise<boolean>
    act(() => {
      promise = AlertDialog.show({text: 'no buttons', buttons: null})
    })
    promise.catch(() => {})

    expect(screen.getByText('no buttons')).toBeTruthy()
    expect(screen.queryByTestId(CONFIRM)).toBeNull()
    expect(screen.queryByTestId(CANCEL)).toBeNull()
  })
})

describe('AlertDialog onDismiss', () => {
  it('is called once on a backdrop tap', async () => {
    const screen = await render(<></>)
    const onDismiss = jest.fn()
    act(() => {
      AlertDialog.show({dismissible: true, onDismiss, buttons: buttons()})
    })
    fireEvent.press(screen.getByTestId(BACKDROP))

    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('is called once on the back button', async () => {
    const screen = await render(<></>)
    const onDismiss = jest.fn()
    act(() => {
      AlertDialog.show({dismissible: true, onDismiss, buttons: buttons()})
    })
    act(() => screen.UNSAFE_getByType(RNModal).props.onRequestClose())

    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('is called once on hide with and without an id', async () => {
    await render(<></>)
    const byId = jest.fn()
    act(() => {
      AlertDialog.show({id: 700, onDismiss: byId, buttons: buttons()})
    })
    act(() => AlertDialog.hide(700))
    expect(byId).toHaveBeenCalledTimes(1)

    const anonymous = jest.fn()
    act(() => {
      AlertDialog.show({onDismiss: anonymous, buttons: buttons()})
    })
    act(() => AlertDialog.hide())
    expect(anonymous).toHaveBeenCalledTimes(1)
  })

  it('hide without an id dismisses the topmost dialog only', async () => {
    await render(<></>)
    const lower = jest.fn()
    const upper = jest.fn()
    act(() => {
      AlertDialog.show({onDismiss: lower, buttons: buttons()})
    })
    act(() => {
      AlertDialog.show({onDismiss: upper, buttons: buttons()})
    })
    act(() => AlertDialog.hide())

    expect(upper).toHaveBeenCalledTimes(1)
    expect(lower).not.toHaveBeenCalled()
  })

  it('hide without an id closes a plain modal above the dialog, not the dialog', async () => {
    await render(<></>)
    const onDismiss = jest.fn()
    act(() => {
      AlertDialog.show({onDismiss, buttons: buttons()})
    })
    act(() => {
      Modal.showModal({visible: true, height: 50, children: <></>})
    })
    expect(modalRef.current?.modals).toHaveLength(2)

    act(() => AlertDialog.hide())

    expect(onDismiss).not.toHaveBeenCalled()
    expect(modalRef.current?.modals).toHaveLength(1)
  })

  it('is called on autoClose', async () => {
    await render(<></>)
    jest.useFakeTimers()
    try {
      const onDismiss = jest.fn()
      act(() => {
        AlertDialog.show({autoClose: 1000, onDismiss})
      })
      act(() => {
        jest.advanceTimersByTime(1000)
      })

      expect(onDismiss).toHaveBeenCalledTimes(1)
    } finally {
      jest.useRealTimers()
    }
  })

  it('is not called after a button press, even when the dialog is hidden afterwards', async () => {
    const screen = await render(<></>)
    const onDismiss = jest.fn()
    act(() => {
      AlertDialog.show({
        onDismiss,
        buttons: {...buttons(), confirmButton: {text: 'COMMON.OK', closeOnPress: true}},
      })
    })
    fireEvent.press(screen.getByTestId(CONFIRM))
    act(() => AlertDialog.hide())

    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('is not called for a replacement with the same id', async () => {
    await render(<></>)
    const first = jest.fn()
    act(() => {
      AlertDialog.show({id: 710, onDismiss: first, buttons: buttons()})
    })
    act(() => {
      AlertDialog.show({id: 710, dismissible: true, text: 'two', buttons: buttons()})
    })

    expect(first).not.toHaveBeenCalled()
  })

  it('is not called when the provider unmounts', async () => {
    // The Keyboard mock returns no subscription, which Modal's KeyboardAvoidingView removes on unmount.
    jest.spyOn(Keyboard, 'addListener').mockReturnValue({remove: jest.fn()} as any)
    const screen = await render(<></>)
    const onDismiss = jest.fn()
    act(() => {
      AlertDialog.show({onDismiss, buttons: buttons()})
    })
    await screen.unmountAsync()
    await act(async () => {
      await Promise.resolve()
    })

    expect(onDismiss).not.toHaveBeenCalled()
    jest.restoreAllMocks()
  })

  it('does not make a non-dismissible dialog closable by the back button', async () => {
    const screen = await render(<></>)
    const onDismiss = jest.fn()
    act(() => {
      AlertDialog.show({onDismiss, buttons: buttons()})
    })
    act(() => screen.UNSAFE_getByType(RNModal).props.onRequestClose())

    expect(onDismiss).not.toHaveBeenCalled()
  })
})
