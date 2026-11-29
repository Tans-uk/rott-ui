import type {ImageSourcePropType} from 'react-native'

import type {CommonUiProps, Size} from '../../../models'
import type {TThemeTone} from '../../../theme/theme'
import type {IconKeys} from '../../Icon/models'

export interface AvatarProps extends Omit<CommonUiProps, 'size'> {
  /** Person name; its initials are shown when there is no photo or the photo fails. */
  name?: string
  /** Photo source. A failed photo falls back to the initials, then the icon. */
  source?: ImageSourcePropType
  /** Preset or a diameter in design pixels. Defaults to `md`. */
  size?: Size | number
  /** Theme tone for the soft background and the glyph colour. Defaults to `primary`. */
  tone?: TThemeTone
  /** Placeholder icon when there is no photo and no name. Defaults to `user`. */
  icon?: IconKeys
  testID?: string
  /** Accessible name; defaults to `name`. */
  accessibilityLabel?: string
}
