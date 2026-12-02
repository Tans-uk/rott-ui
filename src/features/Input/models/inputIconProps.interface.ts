import type {GestureResponderEvent} from 'react-native'

import type {IconProps} from '../../Icon'

/** Icon prop used in InputField slots: IconProps plus an optional onPress. */
export interface InputIconProps extends IconProps {
  /**
   * Called when the icon is pressed. When a `ToggleRow` triggers it from a screen-reader
   * accessibility action there is no event, so handlers must not rely on `event`.
   */
  onPress?: (event: GestureResponderEvent) => void
}
