import type {CommonUiProps} from '../../../models'
import type {TThemeTone} from '../../../theme/theme'
import type {IconKeys} from '../../Icon/models'

export type BadgeAppearance = 'soft' | 'solid'
export type BadgeSize = 'sm' | 'md'
export type BadgeShape = 'rounded' | 'pill'

export interface BadgeProps extends CommonUiProps {
  label: string
  /** Theme tone; defaults to `neutral`. */
  tone?: TThemeTone
  /** `soft` (tinted background) or `solid` (strong background). Defaults to `soft`. */
  appearance?: BadgeAppearance
  /** Defaults to `sm`. */
  size?: BadgeSize
  /** Defaults to `rounded`. */
  shape?: BadgeShape
  /** Icon shown to the left of the label, tinted with the tone foreground. */
  icon?: IconKeys
  testID?: string
  /** Accessible name; defaults to `label`. */
  accessibilityLabel?: string
}
