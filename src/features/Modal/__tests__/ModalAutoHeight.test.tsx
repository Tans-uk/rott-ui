import React from 'react'

import {AccessibilityInfo, Keyboard, ScrollView, StyleSheet, Text} from 'react-native'

import {act, render} from '../../../__tests__/utils/testUtils'
import {display} from '../../../utils'
import {ModalContentContainer} from '../components'
import {Modal, type ModalProps} from '../index'
import {PanResponderAnimation} from '../utils'

import {KeyboardStickyView} from 'react-native-keyboard-controller'
import {useSharedValue, withTiming} from 'react-native-reanimated'

jest.mock('../utils', () => {
  const actual = jest.requireActual('../utils')

  return {...actual, PanResponderAnimation: jest.fn(actual.PanResponderAnimation)}
})

const BODY = 'modal-sheet-body-test-id'

function useStableSharedValue<T>(value: T) {
  return React.useRef({value}).current
}

const modal = (extra: Partial<ModalProps> = {}): ModalProps => ({
  visible: true,
  height: 'auto',
  children: <Text testID='content'>content</Text>,
  ...extra,
})

const flat = (element: any) => StyleSheet.flatten(element.props.style) ?? {}
const show = (props: ModalProps) => act(() => Modal.showModal(props))

const settle = async () => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

/** The host view of the sheet container: the one that carries the layout handler or the height. */
const containerHost = (screen: any) => {
  let node = screen.UNSAFE_getByType(ScrollView).parent
  while (node && typeof node.type !== 'string') node = node.parent

  return node
}

const lastPanDistance = () => {
  const calls = (PanResponderAnimation as jest.Mock).mock.calls

  return calls[calls.length - 1]![0] as number
}

const layout = (screen: any, height: number) =>
  act(() => containerHost(screen).props.onLayout({nativeEvent: {layout: {height}}}))

const DEVICE_HEIGHT = display.setHeightDevice(100)
const CAP = display.setHeightDevice(90)

describe("Modal height: 'auto'", () => {
  const originalTiming = (withTiming as jest.Mock).getMockImplementation()
  const originalSharedValue = (useSharedValue as jest.Mock).getMockImplementation()

  beforeEach(() => {
    ;(useSharedValue as jest.Mock).mockImplementation(useStableSharedValue)
    ;(withTiming as jest.Mock).mockImplementation((value, _config, callback) => {
      if (callback) setTimeout(() => callback(true), 0)

      return value
    })
    ;(PanResponderAnimation as jest.Mock).mockClear()
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)
  })

  afterEach(() => {
    ;(withTiming as jest.Mock).mockImplementation(originalTiming)
    ;(useSharedValue as jest.Mock).mockImplementation(originalSharedValue)
    jest.restoreAllMocks()
  })

  it('sizes the container to its content, at most 90% of the device, and lets it scroll', async () => {
    const screen = await render(<></>)
    show(modal())

    const container = screen.UNSAFE_getByType(ModalContentContainer)
    expect(container.props.height).toBeUndefined()
    const host = flat(containerHost(screen))
    expect(host.height).toBeUndefined()
    expect(host.maxHeight).toBe(CAP)
    const scroll = screen.UNSAFE_getByType(ScrollView)
    expect(scroll.props.scrollEnabled).toBe(true)
    expect(StyleSheet.flatten(scroll.props.contentContainerStyle).flex).toBeUndefined()
  })

  it('a numeric height keeps the fixed container and no scrolling', async () => {
    const screen = await render(<></>)
    show(modal({height: 50}))

    const container = screen.UNSAFE_getByType(ModalContentContainer)
    // Real pixels: the reference-unit height scaled once, drawn through style.
    expect(container.props.height).toBe(display.normalize(display.setHeight(50)))
    expect(flat(containerHost(screen)).height).toBe(display.normalize(display.setHeight(50)))
    expect(container.props.maxHeight).toBeUndefined()
    expect(containerHost(screen).props.onLayout).toBeUndefined()
    const scroll = screen.UNSAFE_getByType(ScrollView)
    expect(scroll.props.scrollEnabled).toBe(false)
    expect(StyleSheet.flatten(scroll.props.contentContainerStyle).flex).toBe(1)
  })

  it('the swipe distance is the cap until measured, then the measured height', async () => {
    const screen = await render(<></>)
    show(modal({slideToClose: true}))
    expect(lastPanDistance()).toBe(CAP)

    layout(screen, 300)

    expect(lastPanDistance()).toBe(300)
  })

  it('a slide-fade sheet travels the measured height', async () => {
    const screen = await render(<></>)
    show(modal({sheetAnimation: 'slide-fade'}))

    // First frame, before the entrance and the layout: hidden one cap below.
    expect(flat(screen.getByTestId(BODY)).transform[0].translateY).toBe(CAP)

    layout(screen, 300)
    expect(flat(screen.getByTestId(BODY)).transform[0].translateY).toBe(300)

    await settle()
    act(() => Modal.updateModal({}))
    expect(flat(screen.getByTestId(BODY)).transform[0].translateY).toBe(0)
  })

  it('sticks to the keyboard; numeric heights keep the under-50 rule', async () => {
    const screen = await render(<></>)
    const sticky = () =>
      screen.UNSAFE_root.findAll(
        (node: any) => node.type === KeyboardStickyView && 'enabled' in node.props
      )[0]!.props.enabled

    show(modal({sticksToKeyboard: true}))
    expect(sticky()).toBe(true)

    act(() => Modal.hideModal())
    show(modal({height: 60, sticksToKeyboard: true}))
    expect(sticky()).toBe(false)

    act(() => Modal.hideModal())
    show(modal({height: 40, sticksToKeyboard: true}))
    expect(sticky()).toBe(true)
  })

  const captureKeyboard = () => {
    const listeners: Record<string, ((event: any) => void)[]> = {}
    jest.spyOn(Keyboard, 'addListener').mockImplementation((event: any, listener: any) => {
      ;(listeners[event] ??= []).push(listener)

      return {remove: jest.fn()} as any
    })

    return (event: string, height: number) =>
      act(() =>
        (listeners[event] ?? []).forEach((listener) => listener({endCoordinates: {height}}))
      )
  }

  it('with the keyboard open the cap shrinks so the lifted sheet fits on screen', async () => {
    const emit = captureKeyboard()
    const screen = await render(<></>)
    show(modal({sticksToKeyboard: true}))

    emit('keyboardWillShow', 400)
    expect(flat(containerHost(screen)).maxHeight).toBe(Math.min(CAP, DEVICE_HEIGHT - 400))

    emit('keyboardWillHide', 0)
    expect(flat(containerHost(screen)).maxHeight).toBe(CAP)
  })

  it('without sticksToKeyboard the cap ignores the keyboard', async () => {
    const emit = captureKeyboard()
    const screen = await render(<></>)
    show(modal())

    emit('keyboardWillShow', 400)
    expect(flat(containerHost(screen)).maxHeight).toBe(CAP)
  })
})
