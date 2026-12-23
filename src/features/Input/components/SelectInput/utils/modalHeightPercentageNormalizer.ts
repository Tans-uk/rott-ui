import {isDuo} from '../../../../../layout/screenStore'
import {display} from '../../../../../utils'
import {HEADER_HEIGHT, LIST_BOTTOM_MARGIN} from '../constants'
import {listHeightNormalizer} from './listHeightNormalizer'

/**
 * Modal Yuksekligini Eleman Sayisina Gore Yuzde (%) Olarak Hesaplar
 * @param itemCount eleman sayisi
 * @returns Modal Yukseklik Yuzdesi
 */
export const modalHeightPercentageNormalizer = (
  itemCount: number,
  searchable: boolean,
  showDescription: boolean,
  itemHeight: number = 56
) => {
  const listHeight = listHeightNormalizer(itemCount, showDescription, itemHeight)

  const modalHeightPX = display.normalize(
    listHeight + HEADER_HEIGHT(searchable) + LIST_BOTTOM_MARGIN,
    'height'
  )

  // What the percentage is of when Modal turns it back into points. On an ordinary phone that is
  // the window; on a Duo sizes are those of an ordinary iPhone, whatever the window.
  const wholeHeightPX = isDuo()
    ? display.heightPixel(display.setHeight(100))
    : display.percentage(100, 'height')

  return (modalHeightPX * 100) / wholeHeightPX + 1
}
