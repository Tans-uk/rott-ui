import React from 'react'

import {act, render} from '../../../__tests__/utils/testUtils'
import {Item} from '../../Item'
import {Label} from '../../Label'
import {ModalComponent} from '../components'
import type {ModalProps} from '../models'

// The setup mock exports no `default`, so React Native resolves InteractionManager to undefined.
// A recording stand-in lets the test see which handles are created and cleared.
const mockCreated: number[] = []
const mockCleared: number[] = []
let mockNextHandle = 1

jest.mock('react-native/Libraries/Interaction/InteractionManager', () => ({
  __esModule: true,
  default: {
    runAfterInteractions: jest.fn(),
    createInteractionHandle: jest.fn(() => {
      const handle = mockNextHandle++
      mockCreated.push(handle)

      return handle
    }),
    clearInteractionHandle: jest.fn((handle: number) => {
      mockCleared.push(handle)
    }),
  },
}))

const CLOSE_ANIMATION_MS = 250

const props: ModalProps = {height: 50, fullScreen: false, visible: false, onClose: jest.fn()}

const modal = (visible: boolean) => (
  <ModalComponent {...props} visible={visible}>
    <Item>
      <Label>Body</Label>
    </Item>
  </ModalComponent>
)

// RottProvider renders its own hidden modal, which holds a handle of its own; no wrapper keeps
// the recorded handles to the modal under test.
const renderModal = (visible: boolean) =>
  render(modal(visible), {wrapper: ({children}: {children: React.ReactNode}) => <>{children}</>})

describe('Modal -> interaction handle', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    mockCreated.length = 0
    mockCleared.length = 0
    mockNextHandle = 1
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('holds a handle for the close animation, then clears it once', async () => {
    const {unmountAsync} = await renderModal(false)

    expect(mockCreated).toEqual([1])
    expect(mockCleared).toEqual([])

    await act(async () => {
      jest.advanceTimersByTime(CLOSE_ANIMATION_MS)
    })
    expect(mockCleared).toEqual([1])

    await unmountAsync()
    await act(async () => {
      jest.advanceTimersByTime(CLOSE_ANIMATION_MS)
    })
    expect(mockCleared).toEqual([1])
  })

  it('cancels the timer on unmount and clears the handle once', async () => {
    const {unmountAsync} = await renderModal(false)

    await unmountAsync()
    expect(mockCleared).toEqual([1])

    await act(async () => {
      jest.advanceTimersByTime(CLOSE_ANIMATION_MS * 2)
    })
    expect(mockCleared).toEqual([1])
  })

  it('clears the handle once when the modal shows again before the timer ends', async () => {
    const {rerenderAsync, unmountAsync} = await renderModal(false)

    await rerenderAsync(modal(true))
    expect(mockCleared).toEqual([1])

    await act(async () => {
      jest.advanceTimersByTime(CLOSE_ANIMATION_MS * 2)
    })
    expect(mockCleared).toEqual([1])

    await unmountAsync()
    expect(mockCleared).toEqual([1])
  })

  it('clears every handle exactly once across repeated hide and show', async () => {
    const {rerenderAsync, unmountAsync} = await renderModal(true)

    await rerenderAsync(modal(false))
    await rerenderAsync(modal(true))
    await rerenderAsync(modal(false))
    await act(async () => {
      jest.advanceTimersByTime(CLOSE_ANIMATION_MS)
    })
    await rerenderAsync(modal(true))
    await rerenderAsync(modal(false))
    await unmountAsync()
    await act(async () => {
      jest.advanceTimersByTime(CLOSE_ANIMATION_MS * 2)
    })

    expect(mockCreated).toEqual([1, 2, 3])
    expect([...mockCleared].sort()).toEqual([1, 2, 3])
  })
})
