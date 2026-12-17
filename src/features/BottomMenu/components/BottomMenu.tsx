import React, {type FC} from 'react'

import {Platform} from 'react-native'

import {useSafeArea} from '../../../hooks'
import {themeConfig} from '../../../providers'
import {Content} from '../../Content'
import type {BottomMenuItemModel} from '../models'
import {BottomMenuItem} from './BottomMenuItem'

/**
 * A unique key per item, from what identifies it: testID, title, label, then its icon or image.
 * Titles may be missing or repeat, so a repeat gets a count.
 */
const itemKeys = (items: BottomMenuItemModel[]) => {
  const seen = new Map<string, number>()

  return items.map((item) => {
    const base =
      item.testID ??
      item.title ??
      item.accessibilityLabel ??
      item.icon?.name ??
      item.image?.name ??
      'item'
    const count = seen.get(base) ?? 0
    seen.set(base, count + 1)

    return {key: count === 0 ? base : `${base}-${count}`, item}
  })
}

interface BottomMenuProps {
  menuItems: BottomMenuItemModel[]
}

export const BottomMenu: FC<BottomMenuProps> = ({menuItems}) => {
  const {bottom} = useSafeArea()

  let absoluteHeight = 72 + bottom // 56dp height + 10dp spacing + bottom inset
  if (Platform.OS === 'ios' && bottom > 0) absoluteHeight -= 16 // The iOS navigation bar is transparent and already spaced, so the 16dp is not needed

  return (
    <Content
      testID='bottom-menu-container'
      row
      absolute
      noPadding
      bottom={0}
      paddingHorizontal={8}
      size='full'
      borderTopStartRadius={24}
      borderTopEndRadius={24}
      justifyContentSpaceAround
      backgroundColor={themeConfig.colors.secondary}
      height={absoluteHeight}
      heightNormalizeBased>
      {itemKeys(menuItems).map(({key, item}) => (
        <BottomMenuItem key={key} {...item} />
      ))}
    </Content>
  )
}
