import {useCallback, useLayoutEffect, useRef, useState} from 'react'

import {Keyboard, Platform, TextInput, type View} from 'react-native'

export type PaneName = 'first' | 'second'

/**
 * The pane that has to show alone because the keyboard covers the lower of two stacked ones: the
 * one with the focused field. Null while the keyboard is down, and for a field in neither pane, such
 * as one in a sheet. Listens only while the panes are stacked. Give `onFocus` to the view around
 * both panes.
 */
export const useKeyboardPane = (isStacked: boolean) => {
  const firstRef = useRef<View>(null)
  const secondRef = useRef<View>(null)
  const [pane, setPane] = useState<PaneName | null>(null)
  const isKeyboardUp = useRef(false)
  // Only the latest search counts.
  const latest = useRef(0)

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

    const show = () => {
      isKeyboardUp.current = true
      search()
    }
    const hide = () => {
      isKeyboardUp.current = false
      settle(null)
    }
    if (Keyboard.isVisible?.()) show()
    else hide()

    // iOS announces the keyboard before it moves; Android only once it is there.
    const [showEvent, hideEvent] =
      Platform.OS === 'ios'
        ? (['keyboardWillShow', 'keyboardWillHide'] as const)
        : (['keyboardDidShow', 'keyboardDidHide'] as const)
    const subscriptions = [
      Keyboard.addListener(showEvent, show),
      Keyboard.addListener(hideEvent, hide),
    ]

    return () => {
      isKeyboardUp.current = false
      latest.current += 1
      // React Native's jest setup mocks addListener without a subscription.
      subscriptions.forEach((subscription) => subscription?.remove())
    }
  }, [isStacked, search, settle])

  // The keyboard can be announced before React Native knows which field has the focus.
  const onFocus = useCallback(() => {
    if (isKeyboardUp.current) search()
  }, [search])

  return {
    firstRef,
    secondRef,
    pane: isStacked ? pane : null,
    onFocus: isStacked ? onFocus : undefined,
  }
}
