import {display} from '../../../utils'
import {heightWithoutRows} from './heightWithoutRows'

/**
 * The modal height as a percentage of the reference device's height. Every size here is a
 * reference unit, as are `itemHeight` and `separatorTotalHeight`: the kit's `height` props scale
 * them to the real device themselves, so nothing is scaled before the percentage is taken.
 */
export const modalHeightNormalizer = (
  dataLength: number,
  titleExist: boolean,
  subTitleExist: boolean,
  separatorTotalHeight: number,
  maxItem: number,
  itemHeight: number
) => {
  const showItemCount = dataLength > maxItem ? maxItem : dataLength

  return (
    ((showItemCount * itemHeight +
      heightWithoutRows(titleExist || subTitleExist) +
      separatorTotalHeight) *
      100) /
    display.setHeight(100)
  )
}
