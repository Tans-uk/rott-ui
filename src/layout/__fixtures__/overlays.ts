import {Keyboard, StyleSheet} from 'react-native'

import {act, type render} from '../../__tests__/utils/testUtils'
import {ModalContentContainer} from '../../features/Modal/components'
import {useOptionalSafeArea, useSafeArea} from '../../hooks/useSafeArea'
import {getScreenLayout, setNativeState} from '../screenStore'
import {postures, setPosture, type PostureName} from './postures'

import {useSafeAreaInsets} from 'react-native-safe-area-context'

type Rendered = Awaited<ReturnType<typeof render>>

export const flat = (element: {props: {style?: unknown}}) =>
  (StyleSheet.flatten(element.props.style as never) ?? {}) as Record<string, any>

/** The insets hooks, which the Jest setup replaces with zeros, follow the posture. Call per test. */
export const followPostureInsets = () => {
  const insets = () => getScreenLayout().insets

  jest.mocked(useSafeAreaInsets).mockImplementation(insets)
  jest.mocked(useSafeArea).mockImplementation(insets)
  jest.mocked(useOptionalSafeArea).mockImplementation(insets)
}

/** The new window and insets with the native values of the previous posture, as after a fold. */
export const setStalePosture = (from: PostureName, to: PostureName) => {
  setPosture(to)
  setNativeState(postures[from].native)
}

/**
 * The area of the topmost sheet, dialog or menu in the window, from its styles: Jest has no layout.
 * A card stands on the bottom of its area and is as wide as it.
 */
export const cardBox = (view: Rendered) => {
  const frame = flat(view.getAllByTestId('modal-frame-test-id').at(-1)!)
  const [card] = view
    .UNSAFE_getAllByType(ModalContentContainer)
    .at(-1)!
    .findAll((node: any) => typeof node.type === 'string')
  const {height, maxHeight} = flat(card!)

  return {
    position: frame.position,
    left: frame.start,
    right: frame.start + frame.width,
    width: frame.width,
    bottom: frame.bottom,
    height,
    maxHeight,
  }
}

/** Replaces the keyboard's events; returns a function that shows (a height) or hides it (0). */
export const captureKeyboard = () => {
  const listeners: Record<string, Set<(event: any) => void>> = {}
  jest.spyOn(Keyboard, 'addListener').mockImplementation((event: any, listener: any) => {
    const set = (listeners[event] ??= new Set())
    set.add(listener)

    return {remove: () => set.delete(listener)} as any
  })

  return (height: number) =>
    act(async () =>
      listeners[height ? 'keyboardWillShow' : 'keyboardWillHide']?.forEach((listener) =>
        listener({endCoordinates: {height}})
      )
    )
}

/**
 * Opens what holds a FlashList and lets the list finish the updates it schedules with timers. The
 * first act() is synchronous, so it renders the list and no timer can fire before the next one.
 */
export const settleLists = async (open?: () => void) => {
  if (open) {
    act(() => {
      open()
    })
  }
  for (let round = 0; round < 4; round += 1) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
  }
}
