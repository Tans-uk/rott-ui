import type {IconProps} from '../../Icon'

export interface InputLabelIconProps extends IconProps {
  onPress?: () => void
  /** What a screen reader calls the icon. Needed with `onPress`: only the app knows what it does. */
  accessibilityLabel?: string
}
