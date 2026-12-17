import type {BaseInputProps} from './baseInputProps.interface'

export interface CVCInputProps extends BaseInputProps {
  type?: 'cvc'
  /**
   * @internal Set by `Input` when it draws the help in its label row; not part of the public API.
   */
  helpInLabelRow?: boolean
}
