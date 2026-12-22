/* eslint-disable react-native/no-inline-styles */
import React, {type FC} from 'react'

import {isDuo} from '../../../layout/screenStore'
import {themeConfig} from '../../../providers'
import {barTextLimit, display} from '../../../utils'
import {Item} from '../../Item'
import {Label} from '../../Label'
import {Pressable} from '../../Pressable'
import {loadTabView} from '../utils'

import type {NavigationState, SceneRendererProps} from 'react-native-tab-view'

interface TabWidgetItemProps {
  testID?: string
  routesLength: number
  tabBarOnChange: (key: string) => void
  backgroundColor?: string
  disabled?: boolean
}

export const TabWidgetItem: FC<
  TabWidgetItemProps &
    SceneRendererProps & {
      navigationState: NavigationState<{
        key: string
        title: string
      }>
    }
> = ({
  testID,
  routesLength,
  tabBarOnChange,
  backgroundColor = themeConfig.colors['grey-800'],
  disabled,
  ...props
}) => {
  // TabWidget renders this only in pager mode, which requires the package; a direct use needs it too.
  const tabView = loadTabView()
  if (!tabView) {
    throw new Error(
      'TabWidgetItem requires react-native-tab-view. Install it, or render TabWidget instead.'
    )
  }
  const {TabBar} = tabView

  // On a Duo the bar may be narrower than the window: beside the side strip, or in a TwoPane.
  const barWidth = isDuo() ? props.layout.width : 0
  const tabWidth = barWidth > 0 ? barWidth / routesLength : display.percentage(100 / routesLength)

  return (
    <TabBar
      {...props}
      indicatorStyle={{backgroundColor: themeConfig.colors.primary, height: 3}}
      tabStyle={{
        alignContent: 'center',
        height: 56,
        borderBottomWidth: display.px(1),
      }}
      testID={testID}
      style={{
        marginTop: 0,
        backgroundColor: backgroundColor,
        borderBottomColor: themeConfig.colors['neutral-grey-alpha-200'],
        borderBottomWidth: display.px(1),
      }}
      renderTabBarItem={({route}) => (
        <Pressable onPress={() => !disabled && tabBarOnChange(route.key)}>
          <Item
            style={{flex: 1, width: tabWidth}}
            height={56}
            justifyContentCenter
            alignItemsCenter>
            <Label
              fontSize='sm'
              fontWeight={700}
              fontFamily='bold'
              numberOfLines={1}
              maxFontSizeMultiplier={barTextLimit()}
              color={themeConfig.colors.white}>
              {route.title}
            </Label>
          </Item>
        </Pressable>
      )}
      activeColor={themeConfig.colors.white}
      inactiveColor={themeConfig.colors['neutral-blue-alpha']}
    />
  )
}
