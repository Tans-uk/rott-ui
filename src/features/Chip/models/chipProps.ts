import type {ReactNode} from 'react'

import type {CommonUiProps} from '../../../models'
import type {TThemeTone} from '../../../theme/theme'
import type {IconKeys} from '../../Icon/models'

/** Value a chip in a group stands for. */
export type ChipValue = string | number | null

export type ChipAppearance = 'outline' | 'soft' | 'solid'
export type ChipSize = 'sm' | 'md'

export interface ChipProps extends CommonUiProps {
  label: string
  /** Whether the chip is selected. Defaults to `false`. */
  selected?: boolean
  onPress?: () => void
  /** Dims the chip and blocks presses. Defaults to `false`. */
  disabled?: boolean
  /** Defaults to `outline`. */
  appearance?: ChipAppearance
  /** Theme tone used when selected. Defaults to `primary`. */
  tone?: TThemeTone
  /** Defaults to `md`. */
  size?: ChipSize
  icon?: IconKeys
  /** Custom leading element; used when `icon` is not set. */
  leading?: ReactNode
  /** Shows a check mark before the label while selected. Defaults to `false`. */
  showCheckmark?: boolean
  /** Count shown after the label; `undefined` hides it. */
  count?: number
  /** Counts above this show as `${maxCount}+`. Defaults to `99`. */
  maxCount?: number
  /** Shows the remove (x) button when set. */
  onRemove?: () => void
  /** Accessible name of the remove button; defaults to the localised "Remove {label}". */
  removeAccessibilityLabel?: string
  /** Defaults to `button` when the chip is used alone. */
  accessibilityRole?: 'button' | 'radio' | 'checkbox'
  /** Accessible name; defaults to `label` (plus ", N" with a count). */
  accessibilityLabel?: string
  testID?: string
}
