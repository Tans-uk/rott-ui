import {I18nManager} from 'react-native'

import type {SideEdge} from '../../../layout/sideStrip'

/**
 * The style name for a physical side. React Native swaps `left` and `right` in a right-to-left
 * layout, and the strip does not change sides there, so its styles use `start` and `end`.
 */
export const logicalEdge = (edge: SideEdge): 'start' | 'end' =>
  (edge === 'left') === I18nManager.isRTL ? 'end' : 'start'
