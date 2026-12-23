import {Linking, type GestureResponderEvent} from 'react-native'

import type {BottomMenuItemModel} from '../models'

/** What pressing an item does: call its phone number, open its url, or run its onPress. */
export const pressMenuItem = async (
  {phone, url, onPress}: Pick<BottomMenuItemModel, 'phone' | 'url' | 'onPress'>,
  event: GestureResponderEvent
) => {
  const isPhone = !!phone && !phone.isEmpty()

  if (process.env.NODE_ENV === 'development' && isPhone) return
  else if (isPhone) await Linking.openURL(`tel:${phone}`)
  else if (url && (await Linking.canOpenURL(url))) await Linking.openURL(url)
  else if (onPress) onPress(event)
}
