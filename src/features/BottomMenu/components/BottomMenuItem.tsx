import React, {type FC} from 'react'

import {Pressable} from '../../Pressable'
import type {BottomMenuItemModel} from '../models'
import {pressMenuItem, warnUnnamedItem} from '../utils'
import {BottomMenuItemContent} from './BottomMenuItemContent'

export const BottomMenuItem: FC<BottomMenuItemModel> = ({
  testID,
  title,
  icon,
  image,
  containerStyle,
  onPress,
  url,
  phone,
  accessibilityLabel,
  accessibilityState,
}) => {
  warnUnnamedItem({title, accessibilityLabel})

  return (
    <Pressable
      testID={testID}
      alignItemsCenter
      justifyContentCenter
      height={56}
      width={containerStyle ? 56 : undefined}
      style={containerStyle}
      accessibilityRole='button'
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={accessibilityState}
      onPress={(event) => pressMenuItem({phone, url, onPress}, event)}>
      <BottomMenuItemContent icon={icon} image={image} title={title} />
    </Pressable>
  )
}
