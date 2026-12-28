import type {GestureResponderEvent} from 'react-native'

import type {IconProps} from '../../Icon'

/** Icon prop used in InputField slots: IconProps plus an optional onPress. */
export interface InputIconProps extends IconProps {
  /**
   * Called when the icon is pressed. In a `ToggleRow`, a select or a check box a screen reader
   * can also trigger it as an accessibility action. The event then has no touch position, so
   * handlers must not rely on it.
   */
  onPress?: (event: GestureResponderEvent) => void
  /**
   * Disables the icon's button: a press does nothing, a screen reader calls it disabled, and a row
   * does not offer it as an action. Without `onPress` there is no button and this does nothing.
   */
  disabled?: boolean
}
