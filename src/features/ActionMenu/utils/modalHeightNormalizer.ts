import {display} from '../../../utils'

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
  const headerHeight = 56
  const cancelButtonHeight = 56
  const cancelButtonMarginTop = 16
  const listBottomPosition = 24

  return (
    ((showItemCount * itemHeight +
      (titleExist || subTitleExist ? headerHeight : 0) +
      cancelButtonHeight +
      cancelButtonMarginTop +
      listBottomPosition +
      separatorTotalHeight) *
      100) /
    display.setHeight(100)
  )
}
