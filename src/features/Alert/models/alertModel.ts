import type {Size, Variant} from '../../../models'
import type {TThemeTone} from '../../../theme/theme'
import type {IconProps} from '../../Icon'
import type {LabelProps} from '../../Label'

export type AlertAppearance = 'solid' | 'soft'

export interface AlertAction {
  text: string
  onPress: () => void
  testID?: string
}

export interface AlertModel {
  text: string | LabelProps
  size: Size
  variant?: Variant
  leftIcon?: IconProps
  rightIcon?: IconProps
  title?: string
  action?: AlertAction
  onClose?: () => void
  autoDismissMs?: number
  appearance?: AlertAppearance
  tone?: TThemeTone
  announce?: boolean
  closeAccessibilityLabel?: string
}
