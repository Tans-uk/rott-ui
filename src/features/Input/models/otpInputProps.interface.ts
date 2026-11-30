import type {Variant} from '../../../models'
import type {BaseInputProps} from './baseInputProps.interface'

export type OtpCharacters = 'numeric' | 'alphanumeric'
export type OtpCellAlign = 'start' | 'center' | 'end'

export interface OtpInputProps extends BaseInputProps {
  type?: 'otp'
  /** Number of cells. Defaults to 6. */
  length?: number
  /** Accepted characters. Defaults to 'numeric'. */
  characters?: OtpCharacters
  /** Called each time user input produces a complete code different from the previous one; not when the parent sets a full value. */
  onComplete?: (value: string) => void
  /** Blurs the input when the code is complete. Defaults to false. */
  blurOnComplete?: boolean
  /** Renders the cells in the error state. Defaults to false. */
  hasError?: boolean
  /** Cell width in px. Without it the cells stretch to fill the row (minimum 44). */
  cellWidth?: number
  /** Cell height in px. Defaults to 52. */
  cellHeight?: number
  /** Gap between cells in px. Defaults to 8. */
  cellGap?: number
  /** Cell border radius in px. Defaults to 8. */
  cellRadius?: number
  /** Horizontal alignment of the cell row. Defaults to 'center'. */
  cellAlign?: OtpCellAlign
  /** Variant of an idle cell. Defaults to 'neutral-alpha-200'. */
  cellVariant?: Variant
  /** Variant of the focused cell. Defaults to 'primary'. */
  focusedVariant?: Variant
  /** Variant of the cells in the error state. Defaults to 'danger'. */
  errorVariant?: Variant
}
