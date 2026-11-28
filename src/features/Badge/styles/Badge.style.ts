import {StyleSheet} from 'react-native'

import type {BadgeShape, BadgeSize} from '../models'

export const badgeMetrics = {
  sm: {fontSize: 11, height: 20, paddingHorizontal: 6, iconSize: 12},
  md: {fontSize: 12, height: 24, paddingHorizontal: 8, iconSize: 14},
} as const

export const BADGE_ICON_GAP = 4
export const BADGE_ROUNDED_RADIUS = 4

export const BadgeStyles = (size: BadgeSize, shape: BadgeShape, backgroundColor: string) => {
  const {height, paddingHorizontal} = badgeMetrics[size]

  return StyleSheet.create({
    container: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      height,
      paddingHorizontal,
      backgroundColor,
      borderRadius: shape === 'pill' ? height / 2 : BADGE_ROUNDED_RADIUS,
    },
    icon: {marginRight: BADGE_ICON_GAP},
  })
}
