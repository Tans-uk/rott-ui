import {useSyncExternalStore} from 'react'

import {type ScreenLayout} from './screenLayout'
import {getScreenLayout, subscribe} from './screenStore'

/** The current screen layout; re-renders the component when it changes. */
export const useScreenLayout = (): ScreenLayout => useSyncExternalStore(subscribe, getScreenLayout)
