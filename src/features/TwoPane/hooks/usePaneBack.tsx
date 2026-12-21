import React, {useCallback, useContext, useEffect, useLayoutEffect, useRef} from 'react'

import {BackHandler} from 'react-native'

import {SideBarContext, useBackPlace, useSideBarItems} from '../../Container/contexts'
import {PaneBackButton} from '../components/PaneBackButton'

/**
 * Offers Back while `onBack` is given: in the Header of the Container when that has a back button or
 * room for one, else in the side bar, and with Android's back button. Returns what the row above the
 * pane has to do when neither of the two shows it, else null.
 */
export const usePaneBack = (onBack: (() => void) | undefined): (() => void) | null => {
  const {host, iconVariant} = useContext(SideBarContext)
  const isOffered = onBack !== undefined

  // The same function for as long as the component lives, so a new onBack registers nothing again.
  const latest = useRef(onBack)
  useLayoutEffect(() => {
    latest.current = onBack
  })
  const press = useCallback(() => latest.current?.(), [])

  const isOurs = useBackPlace(isOffered, press) === 'asker'

  useSideBarItems(
    'back',
    isOurs && host
      ? [
          {
            key: 'back',
            element: (
              <PaneBackButton
                testID='two-pane-side-bar-back'
                iconVariant={iconVariant ?? 'white'}
                onPress={press}
              />
            ),
          },
        ]
      : []
  )

  useEffect(() => {
    if (!isOffered) return

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      press()

      return true
    })

    return () => subscription.remove()
  }, [isOffered, press])

  return isOurs && !host ? press : null
}
