import React, {type FC} from 'react'

import {Platform, type GestureResponderEvent} from 'react-native'

import {useSafeArea} from '../../../hooks'
import {themeConfig} from '../../../providers'
import {useSideBarHost, useSideBarItems, type SideBarItem} from '../../Container/contexts'
import {Content} from '../../Content'
import type {BottomMenuItemModel} from '../models'
import {itemKeys, pressMenuItem} from '../utils'
import {BottomMenuItem} from './BottomMenuItem'
import {SideBarMenuItem} from './SideBarMenuItem'

interface BottomMenuProps {
  menuItems: BottomMenuItemModel[]
}

/** The items as they go into the side bar, or behind "More" there. */
const sideBarItems = (menuItems: BottomMenuItemModel[]): SideBarItem[] =>
  itemKeys(menuItems).map(({key, item}) => ({
    key,
    element: <SideBarMenuItem {...item} />,
    overflow: {
      title: item.title ?? item.accessibilityLabel ?? '',
      name: item.testID ?? key,
      selected: item.accessibilityState?.selected,
      // An ActionMenu passes no event to its actions.
      action: () => pressMenuItem(item, undefined as unknown as GestureResponderEvent),
    },
  }))

export const BottomMenu: FC<BottomMenuProps> = ({menuItems}) => {
  const {bottom} = useSafeArea()
  const inSideBar = useSideBarHost() !== null

  useSideBarItems(
    'menu',
    inSideBar ? sideBarItems(menuItems) : [],
    // By name, so that the bar can tell what is readable on it.
    themeConfig.colors.secondary ? 'secondary' : undefined
  )

  if (inSideBar) return null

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
