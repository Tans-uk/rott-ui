import React, {type FC} from 'react'

import {themeConfig} from '../../../providers'
import {barTextLimit} from '../../../utils'
import {Icon} from '../../Icon'
import {Image} from '../../Image'
import {Label, type LabelProps} from '../../Label'
import type {BottomMenuItemModel} from '../models'
import {BottomMenuStyles} from '../styles'

interface BottomMenuItemContentProps extends Pick<BottomMenuItemModel, 'icon' | 'image' | 'title'> {
  titleProps?: LabelProps
}

/** An item's picture above its title, the same in the horizontal bar and in the side bar. */
export const BottomMenuItemContent: FC<BottomMenuItemContentProps> = ({
  icon,
  image,
  title,
  titleProps,
}) => (
  <>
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
      <Label
        style={BottomMenuStyles().textStyle}
        variant='grey-900'
        fontSize='xs'
        fontWeight='bold'
        numberOfLines={1}
        maxFontSizeMultiplier={barTextLimit()}
        {...titleProps}>
        {title}
      </Label>
    )}
  </>
)
