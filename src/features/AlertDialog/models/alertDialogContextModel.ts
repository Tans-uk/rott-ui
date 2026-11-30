import type {AlertDialogButtonProps} from './alertDialogButtonProps'
import type {AlertDialogModel} from './alertDialogModel'

export interface AlertDialogContextModel {
  /**
   * Shows the dialog and resolves once it closes.
   * - Object form (or no buttons): `true` when the confirm button is pressed, `false` otherwise.
   * - Array form: the index of the pressed button in the array you passed (nulls count),
   *   or `undefined` when the dialog closes without a button press.
   */
  show(
    alertDialogToRender: AlertDialogModel & {buttons: Nullable<AlertDialogButtonProps>[]}
  ): Promise<number | undefined>
  show(alertDialogToRender: AlertDialogModel): Promise<boolean>
  hide: (id?: number) => void
  test: () => void
}
