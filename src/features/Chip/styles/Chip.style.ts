import {StyleSheet} from 'react-native'

import {PILL_RADIUS} from '../../../hooks/useLargeText'
import type {ChipSize} from '../models'

export const chipMetrics = {
  sm: {fontSize: 12, height: 32, paddingHorizontal: 10, iconSize: 14},
  md: {fontSize: 14, height: 40, paddingHorizontal: 12, iconSize: 16},
} as const

/** Touch target (points): the chip root, its body and the remove button are this tall. */
export const CHIP_MIN_TARGET = 44
export const CHIP_BORDER_WIDTH = 1
export const CHIP_DISABLED_OPACITY = 0.3
export const CHIP_PRESSED_OPACITY = 0.7
export const CHIP_ITEM_GAP = 6

const root = (size: ChipSize) => {
  const {height} = chipMetrics[size]

  return {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'stretch',
    height: Math.max(CHIP_MIN_TARGET, height),
  } as const
}

// The visible pill sits behind the content, centred in the (taller) touch area.
const pill = (size: ChipSize) => {
  const {height} = chipMetrics[size]

  return {
    position: 'absolute',
    left: 0,
    right: 0,
    top: (Math.max(CHIP_MIN_TARGET, height) - height) / 2,
    height,
    borderRadius: height / 2,
    borderWidth: CHIP_BORDER_WIDTH,
  } as const
}

// Above the default text size the pill keeps its inset from the touch row instead of a height,
// so it grows with the row, and a radius that keeps its ends round at any height; at the default
// size the two give the same pill.
const grownPill = (size: ChipSize) => {
  const {height} = chipMetrics[size]

  return {
    height: undefined,
    bottom: (Math.max(CHIP_MIN_TARGET, height) - height) / 2,
    borderRadius: PILL_RADIUS,
  } as const
}

// Above the default text size the body is padded by the pill's inset, so a label taller than the
// touch row makes the row its height plus twice the inset and the inset pill still wraps it.
const grownBody = (size: ChipSize) => {
  const {height} = chipMetrics[size]

  return {paddingVertical: (Math.max(CHIP_MIN_TARGET, height) - height) / 2} as const
}

// Created once; only the colours and the disabled opacity vary per render and are passed inline.
export const chipStyles = StyleSheet.create({
  smRoot: root('sm'),
  mdRoot: root('md'),
  smPill: pill('sm'),
  mdPill: pill('md'),
  smPillGrown: grownPill('sm'),
  mdPillGrown: grownPill('md'),
  smBodyGrown: grownBody('sm'),
  mdBodyGrown: grownBody('md'),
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
    minHeight: CHIP_MIN_TARGET,
    flexShrink: 1,
  },
  leading: {marginRight: CHIP_ITEM_GAP},
  count: {marginLeft: CHIP_ITEM_GAP},
  remove: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
    width: CHIP_MIN_TARGET,
    minHeight: CHIP_MIN_TARGET,
  },
})

export const chipBodyPaddingStyle = (size: ChipSize, removable: boolean) =>
  chipStyles[`${size}BodyPadding${removable ? 'Removable' : ''}`]

export const chipRootStyle = (size: ChipSize) => chipStyles[`${size}Root`]

export const chipPillStyle = (size: ChipSize) => chipStyles[`${size}Pill`]

export const chipGrownPillStyle = (size: ChipSize) => chipStyles[`${size}PillGrown`]

export const chipGrownBodyStyle = (size: ChipSize) => chipStyles[`${size}BodyGrown`]
