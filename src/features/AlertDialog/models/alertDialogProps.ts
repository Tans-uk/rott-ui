import type {ReactNode} from 'react'

import type {EmptyStateProps} from '../../EmptyState/models'
import type {IconProps} from '../../Icon/models'
import type {ModalProps, SheetAnimation} from '../../Modal/models'
import type {AlertDialogButtonProps} from './alertDialogButtonProps'

export interface AlertDialogProps extends Omit<
  ModalProps,
  | 'header'
  | 'headerTitle'
  | 'fullScreen'
  | 'headerLogo'
  | 'closeButton'
  | 'height'
  | 'backgroundColor'
  | 'panResponderBackgroundColor'
  | 'headerBackgroundColor'
  | 'slideToClose'
> {
  id?: number
  title?: string
  text?: string
  emptyState?: EmptyStateProps
  icon?: IconProps
  buttons?:
    | Nullable<AlertDialogButtonProps>[]
    | {
        cancelButton?: AlertDialogButtonProps
        confirmButton?: AlertDialogButtonProps
      }
    | null
  translate?: boolean
  onDismiss?: () => void
  showActivityIndicator?: boolean
  dismissible?: boolean
  buttonLayout?: 'horizontal' | 'vertical'
  presentation?: 'dialog' | 'sheet'
  /** Only with `presentation: 'sheet'`; ignored for `'dialog'`. */
  sheetAnimation?: SheetAnimation
  content?: ReactNode
}
