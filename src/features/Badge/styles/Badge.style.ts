import {StyleSheet} from 'react-native'

import {PILL_RADIUS} from '../../../hooks/useLargeText'
import type {BadgeShape, BadgeSize} from '../models'

export const badgeMetrics = {
  sm: {fontSize: 11, height: 20, paddingHorizontal: 6, iconSize: 12},
  md: {fontSize: 12, height: 24, paddingHorizontal: 8, iconSize: 14},
} as const

export const BADGE_ICON_GAP = 4
export const BADGE_ROUNDED_RADIUS = 4

const container = (size: BadgeSize, shape: BadgeShape) => {
  const {height, paddingHorizontal} = badgeMetrics[size]

  return {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height,
    paddingHorizontal,
    borderRadius: shape === 'pill' ? height / 2 : BADGE_ROUNDED_RADIUS,
  } as const
}

// Created once; only the tone background varies per render and is passed inline.
export const badgeStyles = StyleSheet.create({
  smRounded: container('sm', 'rounded'),
  smPill: container('sm', 'pill'),
  mdRounded: container('md', 'rounded'),
  mdPill: container('md', 'pill'),
  icon: {marginRight: BADGE_ICON_GAP},
  // Above the default text size a pill badge can grow taller than the radius above allows for.
  pillGrown: {borderRadius: PILL_RADIUS},
})

export const badgeContainerStyle = (size: BadgeSize, shape: BadgeShape) =>
  badgeStyles[`${size}${shape === 'pill' ? 'Pill' : 'Rounded'}`]
