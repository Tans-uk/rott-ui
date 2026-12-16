import type {ActionModel} from './actionModel'

export interface ActionMenuProps {
  title?: Nullable<string>
  subTitle?: Nullable<string>
  data?: ActionModel[]
  testID?: string
  /** @deprecated Has no effect and will be removed in a future release. */
  visible?: boolean
  /** @deprecated Has no effect and will be removed in a future release. */
  maxVisibleItemCount?: number
  itemHeight?: number
  maxItem?: number
  separatorTotalHeight?: number
}
