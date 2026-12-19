import React, {type FC} from 'react'

import {
  StyleSheet,
  Text,
  TouchableOpacity,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type TouchableOpacityProps,
} from 'react-native'

import {type CommonUiProps, type Variant} from '../../models'
import {TabStyle} from './styles'

interface TabProps extends TouchableOpacityProps, CommonUiProps {
  title?: string
  isSelected?: boolean
  /** The colour of an unselected title. Defaults to `grey-100`. */
  titleVariant?: Variant
  /** The colour of the selected title. Defaults to `grey-900`. */
  selectedTitleVariant?: Variant
  onPress?: (event: GestureResponderEvent) => void
  onLayout?: (event: LayoutChangeEvent) => void
}

export const Tab: FC<TabProps> = ({
  title,
  isSelected,
  titleVariant,
  selectedTitleVariant,
  onPress,
  onLayout,
  ...props
}) => {
  return (
    <TouchableOpacity
      style={TabStyle(props).container}
      onPress={onPress}
      onLayout={onLayout}
      aria-selected={isSelected}
      {...props}>
      <Text
        style={StyleSheet.flatten([
          TabStyle({isSelected, titleVariant, selectedTitleVariant}).textStyle,
        ])}>
        {title}
      </Text>
    </TouchableOpacity>
  )
}
