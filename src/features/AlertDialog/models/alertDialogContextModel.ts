import type {AlertDialogButtonProps} from './alertDialogButtonProps'
import type {AlertDialogModel} from './alertDialogModel'
import type {AlertDialogResult} from './alertDialogResult'

export interface AlertDialogContextModel {
  /**
   * Shows the dialog and resolves once it closes.
   * - Object form (or no buttons): `true` when the confirm button is pressed, `false` otherwise.
   * - Array form: the index of the pressed button in the array you passed (nulls count),
   *   or `undefined` when the dialog closes without a button press.
   * - A model whose form the compiler cannot tell (a value typed `AlertDialogModel`, or
   *   `buttons` that may be an array or undefined) gets the whole union.
   */
  show(
    alertDialogToRender: AlertDialogModel & {buttons: Nullable<AlertDialogButtonProps>[]}
  ): Promise<number | undefined>
  show(
    alertDialogToRender: AlertDialogModel & {
      buttons?: {
        cancelButton?: AlertDialogButtonProps
        confirmButton?: AlertDialogButtonProps
      } | null
    }
  ): Promise<boolean>
  show(alertDialogToRender: AlertDialogModel): Promise<AlertDialogResult>
  hide: (id?: number) => void
  test: () => void
}
