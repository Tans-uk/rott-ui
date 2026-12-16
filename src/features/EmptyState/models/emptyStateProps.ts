import type {ReactNode} from 'react'

import type {CommonUiProps, Size, Variant} from '../../../models'
import type {TThemeTone} from '../../../theme/theme'
import type {IconKeys} from '../../Icon'
import type {ImageProps, ImageTypes} from '../../Image/models'
import type {FontFamily, FontWeight} from '../../Label/models'

interface EmptyStateLabelProps {
  testID?: string
  fontSize?: Size
  fontFamily?: FontFamily
  fontWeight?: FontWeight
  variant?: Variant
  text?: string
}

export type EmptyStateIconRender = (p: {color: string; size: number}) => ReactNode

export interface EmptyStateAction {
  text: string
  onPress: () => void
  variant?: Variant
  testID?: string
}

export interface EmptyStateLinkAction {
  text: string
  onPress: () => void
  /**
   * Colour of the link. Without it the link is `secondary` when the empty state shows its own
   * white title or description, set by default or by the app (a dark surface) and `primary` otherwise.
   */
  variant?: Variant
  testID?: string
}

export interface EmptyStateProps extends Omit<CommonUiProps, 'size'> {
  description?: string | EmptyStateLabelProps | ReactNode
  title?: string | EmptyStateLabelProps | ReactNode
  name?: ImageTypes
  imageProps?: ImageProps
  testID?: string
  background?: string
  backgroundColor?: string
  width?: number
  height?: number
  /** Icon key or render function; draws a tone-tinted circle instead of the image. */
  icon?: IconKeys | EmptyStateIconRender
  /** Theme tone of the icon circle (default `primary`). */
  tone?: TThemeTone
  /** Circle diameter (default 72 for `full`, 56 for `inline`). */
  iconSize?: number
  action?: EmptyStateAction
  secondaryAction?: EmptyStateLinkAction
  /** Shared width preset; `inline` instead switches to the compact layout. */
  size?: Size | 'inline'
}
