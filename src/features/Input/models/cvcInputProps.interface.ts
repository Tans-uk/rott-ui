import type {BaseInputProps} from './baseInputProps.interface'

export interface CVCInputProps extends BaseInputProps {
  type?: 'cvc'
  /**
   * The most digits the field accepts. Use 4 for 4-digit codes such as American Express.
   * @default 3
   */
  maxLength?: number
}
