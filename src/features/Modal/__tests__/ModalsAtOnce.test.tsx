import React from 'react'

import {Platform, Text} from 'react-native'

import {act, render, screen} from '../../../__tests__/utils/testUtils'
import {Modal, type ModalProps} from '../index'

// The real one: Jest's own Modal is no native view that could tell that it is on the screen.
jest.mock('react-native/Libraries/Modal/Modal', () =>
  jest.requireActual('react-native/Libraries/Modal/Modal')
)

const HIDDEN = {includeHiddenElements: true}
const NAMES = ['first', 'second', 'third']

const modal = (name: string, extra: Partial<ModalProps> = {}): ModalProps => ({
  height: 40,
  children: <Text>{name}</Text>,
  ...extra,
})

/** Shows them all in the same tick. */
const show = (...modals: ModalProps[]) =>
  act(() => modals.forEach((props) => Modal.showModal(props)))
const hide = (id?: number) => act(() => void Modal.hideModal(id))

/** React Native tells that the topmost modal is on the screen. */
const present = () => {
  const modals = screen.UNSAFE_root.findAll((node: any) => node.type === 'RCTModalHostView')
  act(() => modals.at(-1)!.props.onShow({nativeEvent: {}}))
}

const rendered = () => NAMES.filter((name) => screen.queryByText(name, HIDDEN))
const pass = (ms: number) => act(() => void jest.advanceTimersByTime(ms))

const originalOS = Platform.OS

beforeEach(async () => {
  jest.useFakeTimers()
  Platform.OS = 'android'
  await render(<Text>page</Text>)
})

afterEach(() => {
  Platform.OS = originalOS
  jest.useRealTimers()
})

// React Native can put the window of a modal below the one it is nested in when both open at once.
describe('modals shown at once on Android', () => {
  it('come one after the other, each once the one below is on the screen', () => {
    show(modal('first'), modal('second'), modal('third'))
    expect(rendered()).toEqual(['first'])
    present()
    expect(rendered()).toEqual(['first', 'second'])
    present()
    expect(rendered()).toEqual(['first', 'second', 'third'])
  })

  it('come after half a second when nothing tells that the one below is on the screen', () => {
    show(modal('first'), modal('second'))
    pass(499)
    expect(rendered()).toEqual(['first'])
    pass(1)
    expect(rendered()).toEqual(['first', 'second'])
  })

  it('counts that half second from when the one below became visible', () => {
    show(modal('first'))
    pass(400)
    show(modal('second'))
    pass(99)
    expect(rendered()).toEqual(['first'])
    pass(1)
    expect(rendered()).toEqual(['first', 'second'])
  })

  it('start anew when the one below is hidden and shown again', () => {
    const first = modal('first', {id: 1})
    show(first, modal('second', {id: 2}))
    present()
    present()
    show({...first, visible: false})
    expect(rendered()).toEqual([])

    show(first)
    expect(rendered()).toEqual(['first'])
    present()
    expect(rendered()).toEqual(['first', 'second'])
  })
})

describe('a modal on Android', () => {
  it('comes at once above one that is on the screen', () => {
    show(modal('first'))
    present()
    show(modal('second'))

    expect(rendered()).toEqual(['first', 'second'])
  })

  it('comes at once above one that has taken over the window of another', () => {
    show(modal('first'))
    present()
    show(modal('second'))
    present()
    // React Native presents nothing anew and tells nothing.
    hide(1)
    show(modal('third'))

    expect(rendered()).toEqual(['second', 'third'])
  })

  it('comes at once in the place of the one below when that goes before it was on the screen', () => {
    show(modal('first'), modal('second'))
    hide(1)

    expect(rendered()).toEqual(['second'])
  })

  it('leaves no timer behind when it goes, and starts none when it is alone', async () => {
    // React's scheduler leaves one of its own, which is due at once.
    const timers = () => {
      pass(0)

      return jest.getTimerCount()
    }
    const before = timers()
    show(modal('first'))
    expect(timers()).toBe(before)

    show(modal('second'))
    expect(timers()).toBe(before + 1)
    hide()
    expect(timers()).toBe(before)

    show(modal('second'))
    hide(1)
    expect(timers()).toBe(before)
    hide()

    show(modal('first'), modal('second'))
    expect(timers()).toBe(before + 1)
    await screen.unmountAsync()
    expect(timers()).toBe(before)
  })
})

it('comes at once on iOS, also with another one', () => {
  Platform.OS = 'ios'
  show(modal('first'), modal('second'), modal('third'))

  expect(rendered()).toEqual(['first', 'second', 'third'])
})
