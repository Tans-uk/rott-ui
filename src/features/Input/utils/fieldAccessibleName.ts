import {warnUnnamed} from '../../../utils/warnUnnamed'
import type {BaseInputProps, InputType} from '../models'

type NamingProps = Pick<BaseInputProps, 'label' | 'accessibilityLabel' | 'placeholder'>

/**
 * The name of a text field for screen readers: the app's own `accessibilityLabel`, also an empty
 * one, else the text of the visible label as the app wrote it.
 *
 * `placeholder` is the one the app passed. A screen reader reads it on an empty field, so such a
 * field is left alone; the library's own patterns ('****', '0') say nothing and are not passed.
 */
export const fieldAccessibleName = (
  type: InputType,
  {label, accessibilityLabel, placeholder}: NamingProps
): string | undefined => {
  const name =
    accessibilityLabel ?? ((typeof label === 'string' ? label : label?.text) || undefined)

  if (name === undefined && !placeholder) {
    warnUnnamed(
      'Input',
      `a field of type "${type}" has no name for screen readers; pass label or accessibilityLabel.`
    )
  }

  return name
}
