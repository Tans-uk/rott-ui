import React, {useContext} from 'react'

import {Text} from 'react-native'

import {act, render} from '../../../__tests__/utils/testUtils'
import {Modal, ModalContext, modalRef, type ModalContextModel} from '../index'

const plain = (testID: string, id?: number) => ({
  id,
  visible: true,
  height: 100,
  children: <Text testID={testID}>{testID}</Text>,
})

const stackIds = () => (modalRef.current?.modals ?? []).map((modal) => modal.id)

describe('ModalProvider stack updates', () => {
  // The hides used to filter the stack they saw at their last render and set it whole, which
  // dropped every modal shown since in the same tick.
  it('hideModal() right after two showModal calls in the same tick removes only the last', async () => {
    const screen = await render(<></>)
    act(() => {
      Modal.showModal(plain('a'))
    })
    act(() => {
      Modal.showModal(plain('b'))
      Modal.showModal(plain('c'))
      Modal.hideModal()
    })

    expect(stackIds()).toEqual([1, 2])
    expect(screen.getByTestId('b')).toBeTruthy()
    expect(screen.queryByTestId('c')).toBeNull()
  })

  it('hideModal(id) right after showModal in the same tick keeps the new modal', async () => {
    const screen = await render(<></>)
    act(() => {
      Modal.showModal(plain('a'))
    })
    act(() => {
      Modal.showModal(plain('b'))
      Modal.hideModal(1)
    })

    expect(screen.queryByTestId('a')).toBeNull()
    expect(screen.getByTestId('b')).toBeTruthy()
  })

  it('hideAllModal right after showModal in the same tick sees the new modal', async () => {
    const screen = await render(<></>)
    act(() => {
      Modal.showModal(plain('a'))
    })
    act(() => {
      Modal.showModal(plain('b'))
      Modal.hideAllModal((modal) => modal.id !== 1)
    })

    expect(screen.queryByTestId('a')).toBeNull()
    expect(screen.getByTestId('b')).toBeTruthy()
  })

  it('two hides in one tick both apply', async () => {
    await render(<></>)
    act(() => {
      Modal.showModal(plain('a'))
    })
    act(() => {
      Modal.showModal(plain('b'))
    })
    act(() => {
      Modal.showModal(plain('c'))
    })
    act(() => {
      Modal.hideModal()
      Modal.hideModal()
    })

    expect(stackIds()).toEqual([1])
  })

  it('gives a modal without an id one above every id in the stack', async () => {
    const screen = await render(<></>)
    act(() => {
      Modal.showModal(plain('a'))
    })
    act(() => {
      Modal.showModal(plain('b', 3))
    })
    act(() => {
      Modal.showModal(plain('c'))
    })

    // `length + 1` would give the third modal 3 and replace the second one.
    expect(stackIds()).toEqual([1, 3, 4])
    expect(screen.getByTestId('a')).toBeTruthy()
    expect(screen.getByTestId('b')).toBeTruthy()
    expect(screen.getByTestId('c')).toBeTruthy()
  })

  it('gives modals shown in the same tick distinct, rising ids', async () => {
    await render(<></>)
    act(() => {
      Modal.showModal(plain('a'))
      Modal.showModal(plain('b', 7))
      Modal.showModal(plain('c'))
    })

    expect(stackIds()).toEqual([1, 7, 8])
  })

  it('reserveModalId issues ids above the stack and above earlier reservations', async () => {
    let context!: ModalContextModel
    const Probe = () => {
      context = useContext(ModalContext)

      return null
    }
    await render(<Probe />)
    let first = 0
    let second = 0
    act(() => {
      Modal.showModal(plain('a'))
      first = context.reserveModalId()
      Modal.showModal(plain('b'))
      second = context.reserveModalId()
    })

    expect(first).toBe(2)
    expect(stackIds()).toEqual([1, 3])
    expect(second).toBe(4)
  })
})
