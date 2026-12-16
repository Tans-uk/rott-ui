import React from 'react'

import {Text} from 'react-native'

import {act, render} from '../../../__tests__/utils/testUtils'
import {Modal, modalRef} from '../index'

const content = (testID: string) => <Text testID={testID}>{testID}</Text>

const stack = () => modalRef.current?.modals ?? []

describe('Modal.showModal -> visible default', () => {
  it('draws a modal shown without visible', async () => {
    const screen = await render(<></>)
    act(() => {
      Modal.showModal({height: 100, children: content('shown')})
    })

    expect(stack()[0]?.visible).toBe(true)
    expect(screen.getByTestId('shown')).toBeTruthy()
  })

  it('treats an explicit undefined like an absent visible', async () => {
    const screen = await render(<></>)
    act(() => {
      Modal.showModal({visible: undefined, height: 100, children: content('shown')})
    })

    expect(stack()[0]?.visible).toBe(true)
    expect(screen.getByTestId('shown')).toBeTruthy()
  })

  it('respects visible: false', async () => {
    const screen = await render(<></>)
    act(() => {
      Modal.showModal({visible: false, height: 100, children: content('hidden')})
    })

    expect(stack()[0]?.visible).toBe(false)
    expect(screen.queryByTestId('hidden')).toBeNull()
  })

  it('keeps visible: true', async () => {
    await render(<></>)
    act(() => {
      Modal.showModal({visible: true, height: 100, children: content('shown')})
    })

    expect(stack()[0]?.visible).toBe(true)
  })

  it('defaults nothing when no modal is passed', async () => {
    await render(<></>)
    act(() => {
      Modal.showModal(undefined as any)
    })

    expect(stack()).toHaveLength(1)
    expect(stack()[0]).not.toHaveProperty('visible')
  })

  it('keeps a re-shown id visible', async () => {
    await render(<></>)
    act(() => {
      Modal.showModal({id: 7, height: 100, children: content('a')})
    })
    act(() => {
      Modal.showModal({id: 7, height: 100, children: content('b')})
    })

    expect(stack().map((modal) => modal.visible)).toEqual([true])
  })

  it('shows a hidden modal again without visible', async () => {
    const screen = await render(<></>)
    act(() => {
      Modal.showModal({id: 3, visible: false, height: 100, children: content('a')})
    })
    expect(screen.queryByTestId('a')).toBeNull()

    act(() => {
      Modal.showModal({id: 3, height: 100, children: content('b')})
    })

    expect(stack().map((modal) => modal.visible)).toEqual([true])
    expect(screen.getByTestId('b')).toBeTruthy()
  })

  it('shows a hidden modal again with visible: true', async () => {
    const screen = await render(<></>)
    act(() => {
      Modal.showModal({id: 3, visible: false, height: 100, children: content('a')})
    })
    act(() => {
      Modal.showModal({id: 3, visible: true, height: 100, children: content('b')})
    })

    expect(stack().map((modal) => modal.visible)).toEqual([true])
    expect(screen.getByTestId('b')).toBeTruthy()
  })

  it('hides a shown modal when it is shown again with visible: false', async () => {
    const screen = await render(<></>)
    act(() => {
      Modal.showModal({id: 3, height: 100, children: content('a')})
    })
    expect(screen.getByTestId('a')).toBeTruthy()

    act(() => {
      Modal.showModal({id: 3, visible: false, height: 100, children: content('b')})
    })

    expect(stack().map((modal) => modal.visible)).toEqual([false])
    expect(screen.queryByTestId('b')).toBeNull()
  })
})
