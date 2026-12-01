import {StyleSheet} from 'react-native'

import type {ChipSize} from '../models'

export const chipMetrics = {
  sm: {fontSize: 12, height: 32, paddingHorizontal: 10, iconSize: 14, removeWidth: 28},
  md: {fontSize: 14, height: 40, paddingHorizontal: 12, iconSize: 16, removeWidth: 32},
} as const

/** Minimum touch target (points) the chip body and the remove button reach through `hitSlop`. */
export const CHIP_MIN_TARGET = 44
export const CHIP_BORDER_WIDTH = 1
export const CHIP_DISABLED_OPACITY = 0.3
export const CHIP_ITEM_GAP = 6

const root = (size: ChipSize) => {
  const {height} = chipMetrics[size]

  return {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    height,
    borderRadius: height / 2,
    borderWidth: CHIP_BORDER_WIDTH,
  } as const
}

// Created once; only the colours and the disabled opacity vary per render and are passed inline.
export const chipStyles = StyleSheet.create({
  smRoot: root('sm'),
  mdRoot: root('md'),
  smBodyPadding: {
    paddingLeft: chipMetrics.sm.paddingHorizontal,
    paddingRight: chipMetrics.sm.paddingHorizontal,
  },
  mdBodyPadding: {
    paddingLeft: chipMetrics.md.paddingHorizontal,
    paddingRight: chipMetrics.md.paddingHorizontal,
  },
  // With a remove button the right side is owned by the button.
  smBodyPaddingRemovable: {paddingLeft: chipMetrics.sm.paddingHorizontal, paddingRight: 0},
  mdBodyPaddingRemovable: {paddingLeft: chipMetrics.md.paddingHorizontal, paddingRight: 0},
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    flexShrink: 1,
  },
  leading: {marginRight: CHIP_ITEM_GAP},
  count: {marginLeft: CHIP_ITEM_GAP},
  remove: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
  },
})

export const chipBodyPaddingStyle = (size: ChipSize, removable: boolean) =>
  chipStyles[`${size}BodyPadding${removable ? 'Removable' : ''}`]

export const chipRootStyle = (size: ChipSize) => chipStyles[`${size}Root`]

/** `hitSlop` that lifts a control of the given size to at least the minimum touch target. */
export const chipHitSlop = (width: number, height: number) => ({
  top: Math.max(0, Math.ceil((CHIP_MIN_TARGET - height) / 2)),
  bottom: Math.max(0, Math.ceil((CHIP_MIN_TARGET - height) / 2)),
  left: Math.max(0, Math.ceil((CHIP_MIN_TARGET - width) / 2)),
  right: Math.max(0, Math.ceil((CHIP_MIN_TARGET - width) / 2)),
})

/** Body `hitSlop`: vertical only, so taps are not stolen from neighbouring chips or the remove button. */
export const chipBodyHitSlop = (height: number) => ({
  ...chipHitSlop(CHIP_MIN_TARGET, height),
  left: 0,
  right: 0,
})
