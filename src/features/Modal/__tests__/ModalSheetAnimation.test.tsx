import React from 'react'

import {AccessibilityInfo, Modal as RNModal, StyleSheet, Text} from 'react-native'

import {act, fireEvent, render} from '../../../__tests__/utils/testUtils'
import {themeConfig} from '../../../providers'
import {Content} from '../../Content'
import {Modal, modalRef, type ModalProps} from '../index'

import {useSharedValue, withTiming} from 'react-native-reanimated'

const SCRIM = 'modal-sheet-scrim-test-id'
const BODY = 'modal-sheet-body-test-id'
const OUTSIDE = 'outside-tap-area-test-id'
// A scrim that closes nothing is hidden from screen readers, and so from a plain query.
const HIDDEN = {includeHiddenElements: true}
const SCRIM_COLOR = themeConfig.colors['neutral-alpha-700']

// The global mock hands out a new shared value on every render; here a value lives as long as
// its component, as on device, so what an effect animates is still there on the next render.
function useStableSharedValue<T>(value: T) {
  return React.useRef({value}).current
}

const sheet = (testID: string, extra: Partial<ModalProps> = {}): ModalProps => ({
  visible: true,
  height: 50,
  sheetAnimation: 'slide-fade',
  children: <Text testID={testID}>{testID}</Text>,
  ...extra,
})

const stack = () => modalRef.current?.modals ?? []
const stackIds = () => stack().map((modal) => modal.id)

const flat = (element: any) => StyleSheet.flatten(element.props.style) ?? {}

/** Lets the reduce-motion promise settle and every pending animation callback run. */
const settle = async () => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

/** Re-renders the stack so the animated styles are computed from the current shared values. */
const rerenderStack = () => act(() => Modal.updateModal({}))

const timingCalls = (value: number) =>
  (withTiming as jest.Mock).mock.calls.filter(
    ([target, config]) => target === value && config?.duration === 250
  )

const show = (modal: ModalProps) => act(() => Modal.showModal(modal))

describe('Modal sheetAnimation slide-fade', () => {
  const originalTiming = (withTiming as jest.Mock).getMockImplementation()
  const originalSharedValue = (useSharedValue as jest.Mock).getMockImplementation()

  beforeEach(() => {
    ;(useSharedValue as jest.Mock).mockImplementation(useStableSharedValue)
    // Reanimated reports whether the animation ran to its end.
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

  it('without sheetAnimation keeps the native animation, the old scrim and the same-update removal', async () => {
    const screen = await render(<></>)
    show({visible: true, height: 50, animationType: 'slide', children: <Text testID='a'>a</Text>})

    expect(screen.UNSAFE_getByType(RNModal).props.animationType).toBe('slide')
    expect(flat(screen.getByTestId(OUTSIDE, HIDDEN)).backgroundColor).toBe(SCRIM_COLOR)
    expect(screen.UNSAFE_getByType(Content).props.backgroundColor).toBe(SCRIM_COLOR)
    expect(screen.queryByTestId(SCRIM)).toBeNull()
    expect(screen.queryByTestId(BODY)).toBeNull()

    act(() => Modal.hideModal(1))
    expect(stackIds()).toEqual([])
    expect(screen.queryByTestId('a')).toBeNull()
  })

  it('opens the native Modal without animation and draws the scrim itself', async () => {
    const screen = await render(<></>)
    show(sheet('a', {animationType: 'fade'}))

    expect(screen.UNSAFE_getByType(RNModal).props.animationType).toBe('none')
    const scrim = screen.getByTestId(SCRIM)
    expect(flat(scrim).backgroundColor).toBe(SCRIM_COLOR)
    expect(scrim.props.pointerEvents).toBe('none')
    expect(flat(screen.getByTestId(OUTSIDE, HIDDEN)).backgroundColor).toBe('transparent')
    expect(screen.UNSAFE_getByType(Content).props.backgroundColor).toBe('transparent')
  })

  it('starts hidden and animates progress to 1 over 250 ms once reduce motion is known', async () => {
    const screen = await render(<></>)
    show(sheet('a'))

    // First frame: no scrim, card below its resting place.
    expect(flat(screen.getByTestId(SCRIM)).opacity).toBe(0)
    expect(flat(screen.getByTestId(BODY)).transform[0].translateY).toBeGreaterThan(0)

    await settle()
    expect(timingCalls(1)).toHaveLength(1)

    rerenderStack()
    expect(flat(screen.getByTestId(SCRIM)).opacity).toBe(1)
    expect(flat(screen.getByTestId(BODY)).transform[0].translateY).toBe(0)
  })

  it('with reduce motion only fades: progress is animated, the card is not translated', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
    const screen = await render(<></>)
    show(sheet('a'))
    await settle()

    expect(timingCalls(1)).toHaveLength(1)
    rerenderStack()
    const body = flat(screen.getByTestId(BODY))
    expect(body.transform[0].translateY).toBe(0)
    expect(body.opacity).toBe(1)
  })

  it('a rejected reduce-motion query counts as off', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockRejectedValue(new Error('x'))
    await render(<></>)
    show(sheet('a'))
    await settle()

    expect(timingCalls(1)).toHaveLength(1)
  })

  it('Modal.hideModal(id) keeps the sheet until its exit has finished', async () => {
    const screen = await render(<></>)
    show({visible: true, height: 100, children: <Text testID='below'>below</Text>})
    show(sheet('a'))
    await settle()

    act(() => Modal.hideModal(2))

    // Closing: still drawn, but logically gone.
    expect(stackIds()).toEqual([1, 2])
    expect(screen.getByTestId('a')).toBeTruthy()
    expect(Modal.hasModalById(2)).toBe(false)
    expect(timingCalls(0)).toHaveLength(1)

    // A second hide of the closing sheet does nothing; a hide without id skips it.
    act(() => Modal.hideModal(2))
    expect(stackIds()).toEqual([1, 2])
    act(() => Modal.hideModal())
    expect(stackIds()).toEqual([2])

    await settle()
    expect(stackIds()).toEqual([])
    expect(screen.queryByTestId('a')).toBeNull()
  })

  it('a cancelled exit does not remove the sheet', async () => {
    await render(<></>)
    show(sheet('a'))
    await settle()
    ;(withTiming as jest.Mock).mockImplementation((value, _config, callback) => {
      if (callback) setTimeout(() => callback(false), 0)

      return value
    })

    act(() => Modal.hideModal(1))
    await settle()

    expect(stackIds()).toEqual([1])
  })

  it('an outside tap calls onClose once and removes the sheet after the exit', async () => {
    const onClose = jest.fn()
    const screen = await render(<></>)
    show(sheet('a', {onClose}))
    await settle()

    fireEvent.press(screen.getByTestId(OUTSIDE))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(stackIds()).toEqual([1])
    expect(screen.getByTestId('a')).toBeTruthy()

    await settle()
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(stackIds()).toEqual([])
  })

  it('the Android back button closes through the same exit', async () => {
    const onClose = jest.fn()
    const screen = await render(<></>)
    show(sheet('a', {onClose}))
    await settle()

    act(() => screen.UNSAFE_getByType(RNModal).props.onRequestClose())
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(stackIds()).toEqual([1])

    await settle()
    expect(stackIds()).toEqual([])
  })

  it('showing the id again while it closes keeps the sheet and does not replay the entrance', async () => {
    const screen = await render(<></>)
    show(sheet('a', {id: 5}))
    await settle()
    const queries = (AccessibilityInfo.isReduceMotionEnabled as jest.Mock).mock.calls.length
    expect(timingCalls(1)).toHaveLength(1)

    act(() => Modal.hideModal(5))
    show(sheet('b', {id: 5}))
    await settle()

    expect(stackIds()).toEqual([5])
    expect(Modal.hasModalById(5)).toBe(true)
    expect(screen.getByTestId('b')).toBeTruthy()
    // Not remounted, so no new entrance from 0: only the reversal back to shown.
    expect(AccessibilityInfo.isReduceMotionEnabled).toHaveBeenCalledTimes(queries)
    expect(timingCalls(1)).toHaveLength(2)
    rerenderStack()
    expect(flat(screen.getByTestId(SCRIM)).opacity).toBe(1)
  })

  it('showing the id of a closing sheet without visible draws the replacement', async () => {
    const screen = await render(<></>)
    show(sheet('a', {id: 5}))
    await settle()

    act(() => Modal.hideModal(5))
    // No visible: the replacement must still be visible, not left undefined.
    const {visible: _visible, ...withoutVisible} = sheet('b', {id: 5})
    show(withoutVisible)
    await settle()

    expect(stack()).toHaveLength(1)
    expect(stack()[0]?.visible).toBe(true)
    expect(Modal.hasModalById(5)).toBe(true)
    expect(screen.getByTestId('b')).toBeTruthy()
  })

  it('a sheet re-parented when the one below it closes does not enter again', async () => {
    const screen = await render(<></>)
    show(sheet('a'))
    show(sheet('b'))
    await settle()
    expect(timingCalls(1)).toHaveLength(2)

    act(() => Modal.hideModal(1))
    await settle()

    expect(stackIds()).toEqual([2])
    expect(screen.getByTestId('b')).toBeTruthy()
    expect(timingCalls(1)).toHaveLength(2)
    expect(flat(screen.getByTestId(SCRIM)).opacity).toBe(1)
    expect(flat(screen.getByTestId(BODY)).transform[0].translateY).toBe(0)
  })

  it('with height 0 the sheet only fades and still runs its exit', async () => {
    const screen = await render(<></>)
    show(sheet('a', {height: 0}))

    expect(Number.isFinite(flat(screen.getByTestId(SCRIM)).opacity)).toBe(true)
    await settle()
    expect(timingCalls(1)).toHaveLength(1)

    rerenderStack()
    const scrimOpacity = flat(screen.getByTestId(SCRIM)).opacity
    expect(Number.isFinite(scrimOpacity)).toBe(true)
    expect(scrimOpacity).toBe(1)
    const body = flat(screen.getByTestId(BODY))
    expect(body.transform[0].translateY).toBe(0)
    expect(body.opacity).toBe(1)

    act(() => Modal.hideModal(1))
    // The exit animates instead of being skipped as if a drag had already moved the card out.
    expect(timingCalls(0)).toHaveLength(1)
    expect(stackIds()).toEqual([1])
    expect(screen.getByTestId('a')).toBeTruthy()

    await settle()
    expect(stackIds()).toEqual([])
  })

  it('a closing sheet re-parented by the exit below it continues from where its exit got to', async () => {
    // Exits stop part-way (progress 0.4) until the test finishes them, like a frame mid-animation.
    const exits: ((finished: boolean) => void)[] = []
    ;(withTiming as jest.Mock).mockImplementation((value, _config, callback) => {
      if (value === 0) {
        exits.push(callback)

        return 0.4
      }
      if (callback) setTimeout(() => callback(true), 0)

      return value
    })

    const screen = await render(<></>)
    show(sheet('a'))
    show(sheet('b'))
    await settle()

    act(() => Modal.hideModal(2))
    act(() => Modal.hideModal(1))
    expect(exits).toHaveLength(2)

    // A's exit ends: B is remounted under the root instance while it is still closing.
    act(() => exits[1]!(true))

    expect(stackIds()).toEqual([2])
    // The first frame of the remount draws B where its exit was, not fully shown.
    expect(flat(screen.getByTestId(SCRIM)).opacity).toBeCloseTo(0.4)
    // One new exit, continuing from there; no entrance.
    expect(timingCalls(0)).toHaveLength(3)
    expect(timingCalls(1)).toHaveLength(2)

    // useSharedValue cancels the unmounted instance's exit, so it reports an unfinished end.
    act(() => exits[0]!(false))
    expect(stackIds()).toEqual([2])

    act(() => exits[2]!(true))
    expect(stackIds()).toEqual([])
  })

  it('is ignored for a fullScreen modal', async () => {
    const screen = await render(<></>)
    show(sheet('a', {fullScreen: true, animationType: 'slide'}))
    await settle()

    expect(screen.UNSAFE_getByType(RNModal).props.animationType).toBe('slide')
    expect(screen.queryByTestId(SCRIM)).toBeNull()
    expect(timingCalls(1)).toHaveLength(0)

    act(() => Modal.hideModal(1))
    expect(stackIds()).toEqual([])
  })

  it('a sheet hidden before it ever mounted is removed at once', async () => {
    await render(<></>)
    act(() => {
      Modal.showModal(sheet('a'))
      Modal.hideModal(1)
    })

    expect(stackIds()).toEqual([])
  })
})
