import React, {type FC} from 'react'

import {StyleSheet, type ViewStyle} from 'react-native'

import {sideBarTextLimit} from '../../../utils'
import {sideBarMetrics} from '../../Container/utils'
import {Pressable} from '../../Pressable'
import type {BottomMenuItemModel} from '../models'
import {pressMenuItem, warnUnnamedItem} from '../utils'
import {BottomMenuItemContent} from './BottomMenuItemContent'

/** What raises an item above the horizontal bar, or moves it there; in a column it stays in line. */
const IN_LINE: ViewStyle = {
  position: 'relative',
  top: undefined,
  right: undefined,
  bottom: undefined,
  left: undefined,
  start: undefined,
  end: undefined,
  margin: undefined,
  marginTop: undefined,
  marginBottom: undefined,
  marginVertical: undefined,
}

/** A BottomMenu item in the side bar of a Container. */
export const SideBarMenuItem: FC<BottomMenuItemModel> = ({
  testID,
  title,
  icon,
  image,
  containerStyle,
  accessibilityLabel,
  accessibilityState,
  ...press
}) => {
  warnUnnamedItem({title, accessibilityLabel})

  const height = sideBarMetrics.itemHeight()
  // Always limited, also when the app removes the limit: an item's height is fixed, so a title
  // more than twice its size would run into the next item.
  const titleProps = {fontSize: 11, maxFontSizeMultiplier: sideBarTextLimit()}

  return (
    <Pressable
      testID={testID}
      alignItemsCenter
      justifyContentCenter
      style={StyleSheet.flatten([
        {borderRadius: sideBarMetrics.itemRadius()},
        containerStyle,
        IN_LINE,
        {
          flex: 0,
          width: sideBarMetrics.itemWidth(),
          maxWidth: '100%',
          minWidth: 0,
          height,
          minHeight: height,
          maxHeight: height,
        },
      ])}
      accessibilityRole='button'
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={accessibilityState}
      onPress={(event) => pressMenuItem(press, event)}>
      <BottomMenuItemContent icon={icon} image={image} title={title} titleProps={titleProps} />
    </Pressable>
  )
}
