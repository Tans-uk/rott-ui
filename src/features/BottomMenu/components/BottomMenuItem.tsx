import React, {type FC} from 'react'

import {Linking} from 'react-native'

import {themeConfig} from '../../../providers'
import {Icon} from '../../Icon'
import {Image} from '../../Image'
import {FittingLabel} from '../../Label/components/FittingLabel'
import {Pressable} from '../../Pressable'
import type {BottomMenuItemModel} from '../models'
import {BottomMenuStyles} from '../styles'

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
  const isPhone = !!phone && !phone.isEmpty()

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
      onPress={async (event) => {
        if (process.env.NODE_ENV === 'development' && isPhone) return
        else if (isPhone) await Linking.openURL(`tel:${phone}`)
        else if (url && (await Linking.canOpenURL(url))) await Linking.openURL(url)
        else if (onPress) onPress(event)
      }}>
      {icon && !image && (
        <Icon
          {...icon}
          name={icon.name}
          width={icon?.width ? icon.width : 24}
          height={icon?.height ? icon.height : 24}
          variant={icon.variant ?? 'grey-900'}
          mode={icon?.mode}
          strokeWidth={icon?.strokeWidth ? icon?.strokeWidth : 2}
          marginBottom={4}
        />
      )}

      {image && !icon && (
        <Image
          {...image}
          width={image?.width ? image?.width : 24}
          height={image?.height ? image.height : 24}
          tintColor={image?.width && image?.height ? undefined : themeConfig.colors['grey-900']}
          resizeMode='contain'
          name={image.name}
        />
      )}

      {title && (
        <FittingLabel
          style={BottomMenuStyles().textStyle}
          variant='grey-900'
          fontSize='xs'
          fontWeight='bold'
          numberOfLines={1}>
          {title}
        </FittingLabel>
      )}
    </Pressable>
  )
}
