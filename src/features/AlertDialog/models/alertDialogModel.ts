import type {ReactNode} from 'react'

import {EmptyStateProps} from '../../EmptyState'
import type {IconProps} from '../../Icon'
import type {SheetAnimation} from '../../Modal/models'
import type {AlertDialogButtonProps} from './alertDialogButtonProps'

export interface AlertDialogModel {
  id?: number
  title?: string
  text?: string
  showActivityIndicator?: boolean
  emptyState?: EmptyStateProps
  icon?: IconProps
  buttons?:
    | Nullable<AlertDialogButtonProps>[]
    | {
        cancelButton?: AlertDialogButtonProps
        confirmButton?: AlertDialogButtonProps
      }
    | null

  /**
   * When false, button texts are shown as given: they are not looked up in the translations.
   * Applies to every button form.
   * @default true
   */
  translate?: boolean

  /**
   * Called once when the dialog starts closing without a button press: outside tap, Android back,
   * swipe, `autoClose`, `AlertDialog.hide(id)` and `AlertDialog.hide()`. It is not called after a
   * button press, when a show with the same id replaces the dialog, or when the provider unmounts.
   * The `show` Promise does not change.
   */
  onDismiss?: () => void

  /**
   * Time in milliseconds after which the AlertDialog will automatically close
   * If not provided, the AlertDialog will remain open until manually closed
   */
  autoClose?: number

  /**
   * When true, tapping outside the dialog or pressing the Android back button closes it.
   * By default the dialog can only be closed by its buttons, `autoClose` or `AlertDialog.hide`.
   */
  dismissible?: boolean

  /**
   * How the confirm and cancel buttons of the object form are laid out.
   * `'vertical'` stacks them full width, confirm above cancel. The array form ignores it.
   * @default 'horizontal'
   */
  buttonLayout?: 'horizontal' | 'vertical'

  /**
   * `'dialog'` is the centred card. `'sheet'` anchors the card to the bottom edge, full width,
   * and slides it up (unless the device asks for reduced motion). A sheet shows a drag handle
   * and can be swiped down to close only when `dismissible` is true.
   * @default 'dialog'
   */
  presentation?: 'dialog' | 'sheet'

  /**
   * Only with `presentation: 'sheet'`; ignored for `'dialog'`. `'slide-fade'` lets Modal animate
   * the sheet: the card slides up while the backdrop fades in, and the reverse on every close.
   * A closed-value result (hide, `autoClose`, outside tap, back) resolves when the exit has ended.
   */
  sheetAnimation?: SheetAnimation

  /**
   * Custom content rendered between the text and the buttons, for example an input.
   * It stays interactive and the card rises above the keyboard.
   * Pass an element: a bare string or number is not rendered (wrap text in a `Label`).
   *
   * `content` may remount while the dialog stays open (Modal re-parents a dialog when a modal
   * below it closes), which resets its component state. Keep values in a ref and render inputs
   * from a component that reads it, e.g. with `defaultValue`.
   */
  content?: ReactNode
}
