import React, {useCallback, useState, type FC} from 'react'

import {display} from '../../../utils'
import {Item} from '../../Item'
import {type TabWidgetProps} from '../models'
import {loadTabView} from '../utils'
import {TabWidgetItem} from './TabWidgetItem'

import type {SceneRendererProps} from 'react-native-tab-view'

export const TabWidget: FC<TabWidgetProps> = ({
  titles,
  tabs,
  testID = 'tabview-test-id',
  flex = 1,
  onTabChange,
  defaultIndex = 0,
  swipeEnabled = true,
  backgroundColor,
  disabled = false,
  ...props
}) => {
  // Temporary non-null bridge: the null (package missing) path is handled in a later task.
  const {TabView} = loadTabView()!
  const [index, setIndex] = useState(defaultIndex)
  const routes = Array.from(titles).map((title, routeIndex) => ({
    key: routeIndex.toString(),
    title,
  }))

  // Render each tab's element directly. SceneMap wraps every tab in a component created on
  // each render, and React remounts a scene whose component type changes.
  const renderScene = useCallback(
    ({route}: SceneRendererProps & {route: {key: string}}) => tabs?.[Number(route.key)] ?? null,
    [tabs]
  )

  const tabBarOnChange = (key: string) => {
    const changedIndex = routes.findIndex((route) => route.key === key)
    !!onTabChange && onTabChange(changedIndex)
    setIndex(changedIndex)
  }

  const handleOnIndexChange = (tabIndex: number) => {
    !!onTabChange && onTabChange(tabIndex)
    setIndex(tabIndex)
  }

  return (
    <Item flex={flex} testID={testID} {...props}>
      <TabView
        navigationState={{index, routes}}
        renderScene={renderScene}
        renderTabBar={(tabBarProps) => (
          <TabWidgetItem
            disabled={disabled}
            backgroundColor={backgroundColor}
            routesLength={routes.length}
            tabBarOnChange={tabBarOnChange}
            {...tabBarProps}
          />
        )}
        onIndexChange={handleOnIndexChange}
        initialLayout={{width: display.percentage(100)}}
        swipeEnabled={swipeEnabled && !disabled}
      />
    </Item>
  )
}
