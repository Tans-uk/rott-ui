import type {TranslationLanguageTypes} from '../../../libs'
import type {Variant} from '../../../models'

export interface AlertDialogButtonProps {
  testID?: string
  variant?: Variant
  /** A translation key, or any string: with `translate: false` the text is shown as given. */
  text: TranslationLanguageTypes | (string & {})
  onPress?: () => void
  /**
   * Confirm button only. When true, the dialog closes after the button is pressed.
   * By default the confirm button leaves the dialog open (the caller closes it).
   */
  closeOnPress?: boolean
}
