import {warnUnnamed} from '../../../utils/warnUnnamed'
import type {BottomMenuItemModel} from '../models'

/** An item with only a picture has a name only if the app gives one. */
export const warnUnnamedItem = ({
  title,
  accessibilityLabel,
}: Pick<BottomMenuItemModel, 'title' | 'accessibilityLabel'>): void => {
  if (title?.trim() || accessibilityLabel != null) return

  warnUnnamed(
    'BottomMenu',
    'an item has neither title nor accessibilityLabel, so a screen reader cannot name it; pass title or accessibilityLabel.'
  )
}
