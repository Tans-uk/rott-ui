import {useCallback, useLayoutEffect, useRef, useState} from 'react'

import {
  Dimensions,
  Keyboard,
  Platform,
  TextInput,
  type KeyboardMetrics,
  type View,
} from 'react-native'

export type PaneName = 'first' | 'second'

/** The top of the keyboard in the window; null for one without a height, which covers nothing. */
const topOf = (keyboard: Partial<KeyboardMetrics> | undefined) =>
  keyboard?.height ? (keyboard.screenY ?? Dimensions.get('window').height - keyboard.height) : null

/**
 * The pane with the focused field, and where the keyboard begins, for two stacked panes of which
 * the keyboard can cover the lower one. The pane is null while the keyboard is down, and for a
 * field in neither pane, such as one in a sheet. Listens only while the panes are stacked. Give
 * `onFocus` and `onBlur` to the view around both panes.
 */
export const useKeyboardPane = (isStacked: boolean) => {
  const firstRef = useRef<View>(null)
  const secondRef = useRef<View>(null)
  const [pane, setPane] = useState<PaneName | null>(null)
  const [top, setTop] = useState<number | null>(null)
  const isKeyboardUp = useRef(false)
  // Only the latest search counts.
  const latest = useRef(0)
  const blurred = useRef<ReturnType<typeof setTimeout>>(undefined)

  const settle = useCallback((found: PaneName | null) => {
    latest.current += 1
    setPane(found)
  }, [])

  const search = useCallback(() => {
    latest.current += 1
    const own = latest.current
    const input = TextInput.State.currentlyFocusedInput()

    // measureLayout succeeds only against a view that the field is in.
    const lookIn = (name: PaneName, otherwise: () => void) => {
      const view = (name === 'first' ? firstRef : secondRef).current
      if (!input || !view) return otherwise()

      input.measureLayout(
        view,
        () => own === latest.current && settle(name),
        () => own === latest.current && otherwise()
      )
    }
    lookIn('first', () => lookIn('second', () => settle(null)))
  }, [settle])

  // Nothing can be measured in a hidden pane. So when the focus leaves the visible one, both show
  // again, and before that is painted the search is repeated.
  useLayoutEffect(() => {
    if (pane === null && isKeyboardUp.current) search()
  }, [pane, search])

  useLayoutEffect(() => {
    if (!isStacked) return

    const show = (keyboard: KeyboardMetrics | undefined) => {
      isKeyboardUp.current = true
      setTop(topOf(keyboard))
      search()
    }
    const hide = () => {
      isKeyboardUp.current = false
      setTop(null)
      settle(null)
    }
    if (Keyboard.isVisible?.()) show(Keyboard.metrics?.())
    else hide()

    // iOS announces the keyboard before it moves; Android only once it is there.
    const [showEvent, hideEvent] =
      Platform.OS === 'ios'
        ? (['keyboardWillShow', 'keyboardWillHide'] as const)
        : (['keyboardDidShow', 'keyboardDidHide'] as const)
    const subscriptions = [
      Keyboard.addListener(showEvent, (event) => show(event?.endCoordinates)),
      Keyboard.addListener(hideEvent, hide),
      // Only iOS sends it, also around showing and hiding.
      Keyboard.addListener('keyboardWillChangeFrame', (event) => {
        if (isKeyboardUp.current) setTop(topOf(event?.endCoordinates))
      }),
    ]

    return () => {
      isKeyboardUp.current = false
      latest.current += 1
      clearTimeout(blurred.current)
      // React Native's jest setup mocks addListener without a subscription.
      subscriptions.forEach((subscription) => subscription?.remove())
    }
  }, [isStacked, search, settle])

  // The keyboard can be announced before React Native knows which field has the focus.
  const onFocus = useCallback(() => {
    if (isKeyboardUp.current) search()
  }, [search])

  // The focus of a field outside both panes does not come by here, only the loss of it in a pane.
  // One tick later the next field has the focus.
  const onBlur = useCallback(() => {
    clearTimeout(blurred.current)
    blurred.current = setTimeout(onFocus, 0)
  }, [onFocus])

  return {
    firstRef,
    secondRef,
    pane: isStacked ? pane : null,
    top: isStacked ? top : null,
    onFocus: isStacked ? onFocus : undefined,
    onBlur: isStacked ? onBlur : undefined,
  }
}
