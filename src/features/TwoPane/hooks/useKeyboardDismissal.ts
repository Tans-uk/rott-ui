import {useLayoutEffect, useRef} from 'react'

import {Keyboard} from 'react-native'

/**
 * Closes the keyboard when the other pane takes over, or typing would go on in a field nobody sees.
 * Not when the window changes: a fold keeps the keyboard and the focus.
 */
export const useKeyboardDismissal = (isOnePane: boolean, isSecondAlone: boolean) => {
  const previous = useRef({isOnePane, isSecondAlone})

  useLayoutEffect(() => {
    const before = previous.current
    previous.current = {isOnePane, isSecondAlone}

    if (isOnePane && before.isOnePane && isSecondAlone !== before.isSecondAlone) Keyboard.dismiss()
  }, [isOnePane, isSecondAlone])
}
