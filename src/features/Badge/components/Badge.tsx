import React, {type FC} from 'react'

import {resolveTone} from '../../../utils/resolveTone'
import {Icon} from '../../Icon'
import {Item} from '../../Item'
import {Label} from '../../Label'
import type {BadgeProps} from '../models'
import {badgeContainerStyle, badgeMetrics, badgeStyles} from '../styles'

/**
 * Badge - small status label
 *
 * @param label Text shown in the badge
 * @param tone Theme tone (default `neutral`)
 * @param appearance `soft` or `solid` (default `soft`)
 * @param size `sm` or `md` (default `sm`)
 * @param shape `rounded` or `pill` (default `rounded`)
 * @param icon Optional icon on the left, tinted with the tone foreground
 *
 * @returns The rendered badge
 */
export const Badge: FC<BadgeProps> = ({
  label,
  tone = 'neutral',
  appearance = 'soft',
  size = 'sm',
  shape = 'rounded',
  icon,
  testID,
  accessibilityLabel,
  ...props
}) => {
  const {background, foreground} = resolveTone(tone, appearance)
  const {fontSize, iconSize} = badgeMetrics[size]

  return (
    <Item
      {...props}
      testID={testID}
      accessible
      accessibilityRole='text'
      accessibilityLabel={accessibilityLabel ?? label}
      style={[badgeContainerStyle(size, shape), {backgroundColor: background}]}>
      {icon && (
        <Icon
          name={icon}
          width={iconSize}
          height={iconSize}
          color={foreground}
          style={badgeStyles.icon}
          accessible={false}
          importantForAccessibility='no-hide-descendants'
          accessibilityElementsHidden
        />
      )}
      <Label
        flex={0}
        fontSize={fontSize}
        fontWeight={700}
        color={foreground}
        numberOfLines={1}
        ellipsizeMode='tail'>
        {label}
      </Label>
    </Item>
  )
}
