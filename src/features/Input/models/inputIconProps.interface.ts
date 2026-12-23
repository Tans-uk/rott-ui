import type {GestureResponderEvent} from 'react-native'

import type {IconProps} from '../../Icon'

/** Icon prop used in InputField slots: IconProps plus an optional onPress. */
export interface InputIconProps extends IconProps {
  /**
   * Called when the icon is pressed. In a `ToggleRow`, a select or a check box a screen reader
   * can also trigger it as an accessibility action: a `ToggleRow` then passes no event, the
   * others one without a touch position, so handlers must not rely on `event`.
   */
  onPress?: (event: GestureResponderEvent) => void
}
