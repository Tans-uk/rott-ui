import React, {type FC} from 'react'

import {useLargeText} from '../../../hooks/useLargeText'
import {commonUiStyleProperties} from '../../../utils'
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
  const {fontSize, iconSize, height} = badgeMetrics[size]
  // Above the default text size the badge grows with its label: the fixed height becomes a
  // minimum, never below the app's own `minHeight`, and a pill keeps round ends. An app `height`
  // or `maxHeight` keeps the badge as at the default size. The label is the same at every text
  // size (one line, "..." when it does not fit); at the default size nothing changes.
  const {canGrow, boxHeight} = useLargeText()
  const appBox = commonUiStyleProperties(props)
  const grows = canGrow(appBox)

  return (
    <Item
      {...props}
      testID={testID}
      accessible
      accessibilityRole='text'
      accessibilityLabel={accessibilityLabel ?? label}
      style={[
        badgeContainerStyle(size, shape),
        grows && boxHeight(height, appBox.minHeight),
        grows && shape === 'pill' && badgeStyles.pillGrown,
        {backgroundColor: background},
      ]}>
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
