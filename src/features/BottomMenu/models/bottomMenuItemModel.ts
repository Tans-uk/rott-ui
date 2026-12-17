import type {AccessibilityState, GestureResponderEvent, StyleProp, ViewStyle} from 'react-native'

import type {IconProps} from '../../Icon/models'
import type {ImageProps} from '../../Image/models'

export interface BottomMenuItemModel {
  testID?: string
  icon?: IconProps
  image?: ImageProps
  title?: string
  containerStyle?: StyleProp<ViewStyle>
  onPress?: (event: GestureResponderEvent) => void
  url?: string
  phone?: string
  /** The name screen readers announce. Defaults to `title`; an item with only an icon or an image needs one. */
  accessibilityLabel?: string
  /** For example `{selected: true}` on the item for the current place. */
  accessibilityState?: AccessibilityState
}
