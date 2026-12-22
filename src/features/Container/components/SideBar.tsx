import React, {Fragment, useState, type FC} from 'react'

import {StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent} from 'react-native'

import type {ScreenLayout} from '../../../layout/screenLayout'
import type {SideStrip} from '../../../layout/sideStrip'
import {formatMessage} from '../../../libs'
import {defaultThemeConfig} from '../../../providers'
import {themeColorOrDefault} from '../../../utils/colorFromVariant'
import {useActionMenu} from '../../ActionMenu/hooks'
import type {InternalActionModel} from '../../ActionMenu/models/internalActionModel'
import {SideBarMenuItem} from '../../BottomMenu/components/SideBarMenuItem'
import type {SideBarItem, SideBarSlot} from '../contexts'
import type {SideBarEntry} from '../hooks'
import {logicalEdge, sideBarMetrics} from '../utils'

interface SideBarProps extends SideStrip {
  entries: SideBarEntry[]
  layout: ScreenLayout
  /** A theme colour name or a colour; undefined: the Container shows through. */
  ground: string | undefined
}

const styles = StyleSheet.create({
  bar: {position: 'absolute', top: 0, bottom: 0, justifyContent: 'space-between'},
  group: {width: '100%', alignItems: 'center'},
})

/** The height of a column of `count` things. */
const columnHeight = (count: number, size: number, gap: number) =>
  count > 0 ? count * size + (count - 1) * gap : 0

/**
 * The `count` items that go behind "More". Its rows are text only, so those with a title go first,
 * the last of them before the others; an item without one goes only when too few have one.
 */
const itemsBehindMore = (menu: SideBarItem[], count: number): Set<SideBarItem> => {
  const isNamed = ({overflow}: SideBarItem) => !!overflow?.title.trim()
  const lastToGo = [...menu.filter((item) => !isNamed(item)), ...menu.filter(isNamed)]

  return new Set(lastToGo.slice(menu.length - count))
}

/**
 * The vertical bar in the strip at the side of a Container: the Header's buttons at the top, the
 * BottomMenu's items at the bottom. It sits in the space the Container keeps free as its border,
 * hence the negative offset. It moves without an animation, along with the window.
 */
export const SideBar: FC<SideBarProps> = ({edge, width, entries, layout, ground}) => {
  const {showActionMenu, hideActionMenu} = useActionMenu()
  // The window's height until the bar is measured, and again when the window changes: the bar is
  // shorter only where something of the app is above or below the Container.
  const [measured, setMeasured] = useState<{window: number; height: number}>()
  const windowHeight = layout.window.height
  const height = measured?.window === windowHeight ? measured.height : windowHeight

  const {topSpace, buttonSize, buttonGap, itemHeight, itemGap, groupGap} = sideBarMetrics
  const paddingTop = Math.max(layout.statusReserve, layout.insets.top) + topSpace()
  const paddingBottom = Math.max(layout.statusReserveBottom, layout.insets.bottom)

  const itemsOf = (slot: SideBarSlot) =>
    entries
      .filter((entry) => entry.slot === slot)
      .flatMap(({owner, items}) => items.map((item) => ({...item, key: `${owner}-${item.key}`})))
  const buttons = [...itemsOf('back'), ...itemsOf('headerLeft'), ...itemsOf('headerRight')]
  const menu = itemsOf('menu')

  const buttonsHeight = columnHeight(buttons.length, buttonSize(), buttonGap())
  const room =
    height - paddingTop - paddingBottom - (buttonsHeight > 0 ? buttonsHeight + groupGap() : 0)
  const capacity = Math.floor((room + itemGap()) / (itemHeight() + itemGap()))
  const shownCount = menu.length <= capacity ? menu.length : Math.max(0, capacity - 1)
  const behindMore = itemsBehindMore(menu, menu.length - shownCount)
  const shown = menu.filter((item) => !behindMore.has(item))
  const hidden = menu.filter((item) => behindMore.has(item)).flatMap(({overflow}) => overflow ?? [])

  // A palette of the app's may lack the name, as the Container's own default colour allows for.
  const backgroundColor =
    ground === undefined
      ? undefined
      : (themeColorOrDefault(ground as keyof typeof defaultThemeConfig.colors) ?? ground)

  return (
    <View
      testID='side-bar'
      onLayout={({nativeEvent}: LayoutChangeEvent) =>
        setMeasured({window: windowHeight, height: nativeEvent.layout.height})
      }
      style={[
        styles.bar,
        {width, paddingTop, paddingBottom, [logicalEdge(edge)]: -width},
        backgroundColor !== undefined && {backgroundColor},
      ]}>
      <View style={[styles.group, {gap: buttonGap()}]}>
        {buttons.map(({key, element}) => (
          <Fragment key={key}>{element}</Fragment>
        ))}
      </View>

      <View style={[styles.group, {gap: itemGap()}]}>
        {shown.map(({key, element}) => (
          <Fragment key={key}>{element}</Fragment>
        ))}

        {hidden.length > 0 && (
          <SideBarMenuItem
            testID='side-bar-more-test-id'
            title={formatMessage('COMMON.MORE')}
            icon={{name: 'menu-dot'}}
            accessibilityState={{selected: hidden.some(({selected}) => selected)}}
            onPress={() =>
              showActionMenu({
                data: hidden.map(
                  ({title, name, action}): InternalActionModel => ({
                    title,
                    name,
                    takesPressEvent: true,
                    action: ((event: GestureResponderEvent) => {
                      hideActionMenu()
                      action(event)
                    }) as InternalActionModel['action'],
                  })
                ),
              })
            }
          />
        )}
      </View>
    </View>
  )
}
