import React, {useCallback, useEffect, useReducer, useRef, type FC} from 'react'

import {display} from '../../../utils'
import {Item} from '../../Item'
import {useTabIndex} from '../hooks'
import {type TabWidgetProps} from '../models'
import {loadTabView, resolveTabWidgetMode, warnTabViewMissing} from '../utils'
import {PlainTabContent} from './PlainTabContent'
import {SegmentedBar} from './SegmentedBar'
import {TabWidgetItem} from './TabWidgetItem'
import {UnderlineBar} from './UnderlineBar'

import type {SceneRendererProps} from 'react-native-tab-view'

export const TabWidget: FC<TabWidgetProps> = ({
  titles,
  tabs,
  testID = 'tabview-test-id',
  flex = 1,
  onTabChange,
  defaultIndex = 0,
  index: controlledIndex,
  swipeEnabled = true,
  backgroundColor,
  disabled = false,
  variant = 'underline',
  pager = true,
  animationDuration,
  appearance,
  tone,
  fit,
  ...props
}) => {
  const tabView = loadTabView()
  const {current: index, change} = useTabIndex({
    index: controlledIndex,
    defaultIndex,
    count: titles.length,
    onTabChange,
  })
  const {mode, warnMissing} = resolveTabWidgetMode({
    variant,
    pager,
    hasTabs: !!tabs?.length,
    tabViewAvailable: tabView !== null,
  })

  useEffect(() => {
    if (warnMissing) warnTabViewMissing()
  }, [warnMissing])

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

  const segmented = variant === 'segmented'
  const controlled = controlledIndex !== undefined

  // Controlled pager: TabView only moves the pager when navigationState.index changes. After a
  // swipe the parent ignores, the index stays the same, so the pager would stay on the swiped
  // page. Remember the swiped page and send the pager back with TabView's own jumpTo.
  const jumpToRef = useRef<((key: string) => void) | null>(null)
  const swipedIndexRef = useRef<number | null>(null)
  const [swipeCount, onSwipe] = useReducer((count: number) => count + 1, 0)

  const onIndexChange = useCallback(
    (next: number) => {
      change(next)
      if (controlled) {
        swipedIndexRef.current = next
        onSwipe()
      }
    },
    [change, controlled]
  )

  useEffect(() => {
    const swiped = swipedIndexRef.current
    if (swiped === null) return
    swipedIndexRef.current = null
    // TabView.jumpToIndex drops the echoed onIndexChange because the index already matches.
    // Route keys are the tab index as a string (see `routes` above).
    if (swiped !== index) jumpToRef.current?.(String(index))
  }, [swipeCount, index])

  if (mode === 'pager' && tabView) {
    const {TabView} = tabView

    return (
      <Item flex={flex} testID={testID} {...props}>
        {segmented && (
          <SegmentedBar
            testID={testID}
            titles={titles}
            index={index}
            onSelect={change}
            appearance={appearance}
            tone={tone}
            fit={fit}
            animationDuration={animationDuration}
            disabled={disabled}
            backgroundColor={backgroundColor}
          />
        )}
        <TabView
          navigationState={{index, routes}}
          renderScene={renderScene}
          renderTabBar={(tabBarProps) => {
            jumpToRef.current = tabBarProps.jumpTo

            return segmented ? null : (
              <TabWidgetItem
                disabled={disabled}
                backgroundColor={backgroundColor}
                routesLength={routes.length}
                tabBarOnChange={(key) => change(routes.findIndex((route) => route.key === key))}
                {...tabBarProps}
              />
            )
          }}
          onIndexChange={onIndexChange}
          initialLayout={{width: display.percentage(100)}}
          swipeEnabled={swipeEnabled && !disabled}
        />
      </Item>
    )
  }

  return (
    <Item flex={flex} testID={testID} {...props}>
      {segmented ? (
        <SegmentedBar
          testID={testID}
          titles={titles}
          index={index}
          onSelect={change}
          appearance={appearance}
          tone={tone}
          fit={fit}
          animationDuration={animationDuration}
          disabled={disabled}
          backgroundColor={backgroundColor}
        />
      ) : (
        <UnderlineBar
          testID={testID}
          titles={titles}
          index={index}
          onSelect={change}
          animationDuration={animationDuration}
          disabled={disabled}
          backgroundColor={backgroundColor}
        />
      )}
      <PlainTabContent testID={testID} tabs={tabs} index={index} />
    </Item>
  )
}
