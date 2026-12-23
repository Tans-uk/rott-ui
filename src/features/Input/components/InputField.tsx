import React, {type FC, type PropsWithChildren} from 'react'

import {type GestureResponderEvent} from 'react-native'

import {type Size, type Variant} from '../../../models'
import {display} from '../../../utils'
import {warnUnnamed} from '../../../utils/warnUnnamed'
import {Icon} from '../../Icon'
import {Item} from '../../Item'
import {Pressable} from '../../Pressable'
import type {InputIconProps} from '../models'
import {inputIconGapNormalizer, InputStyleNormalizer} from '../utils'

interface InputFieldProps extends PropsWithChildren {
  size?: Size
  /** The input's theme. An icon without a colour of its own takes the input's text colour for it. */
  theme?: 'light' | 'dark'
  leftIcon?: InputIconProps
  rightIcon?: InputIconProps
  /** Stops an icon press bubbling to the root for types with a root Pressable, such as checkbox and toggle. */
  stopPropagation?: boolean
  /**
   * Distance from the top of the field to the vertical centre of the icons, in real pixels.
   * When set, the icons sit there instead of at the vertical centre of the row.
   */
  iconCenterY?: number
}

export interface IconSlotProps {
  icon: InputIconProps
  side: 'left' | 'right'
  gap: number
  size?: Size
  stopPropagation?: boolean
  testID: string
  centerY?: number
  /** Used when the icon has no `variant`; a `color` on the icon wins over both. */
  defaultVariant?: Variant
}

export const IconSlot: FC<IconSlotProps> = ({
  icon,
  side,
  gap,
  size,
  stopPropagation,
  testID,
  centerY,
  defaultVariant,
}) => {
  const {onPress, width, height, accessibilityLabel, ...iconProps} = icon
  const spacing = side === 'left' ? {marginRight: gap} : {marginLeft: gap}
  const fallback = InputStyleNormalizer({size}).icon

  const iconWidth = width ?? fallback.width
  const iconHeight = height ?? fallback.height
  // Icon normalizes its size with display.px, so the offset is worked out from the real size.
  // The result is real pixels and goes through style, which is not normalized again.
  const top =
    centerY === undefined
      ? undefined
      : {marginTop: Math.max(0, centerY - display.px(iconHeight) / 2)}

  const iconElement = (
    <Icon
      width={iconWidth}
      height={iconHeight}
      {...iconProps}
      variant={iconProps.variant ?? defaultVariant}
    />
  )

  if (!onPress) {
    return (
      // Decoration: there is nothing to press and nothing to hear.
      <Item
        testID={testID}
        flex={0}
        accessibilityElementsHidden
        importantForAccessibility='no-hide-descendants'
        {...spacing}
        style={top}>
        {iconElement}
      </Item>
    )
  }

  return (
    <Pressable
      testID={testID}
      flex={0}
      alignItemsCenter
      justifyContentCenter
      accessibilityRole='button'
      accessibilityLabel={accessibilityLabel}
      {...spacing}
      style={top}
      onPress={(event: GestureResponderEvent) => {
        if (stopPropagation) event?.stopPropagation?.()
        onPress(event)
      }}>
      {iconElement}
    </Pressable>
  )
}

/** Only the app knows what its icon does, so it is told when it gives no name. */
const warnUnnamedIcon = (side: 'leftIcon' | 'rightIcon', icon?: InputIconProps) => {
  if (!icon?.onPress || icon.accessibilityLabel != null) return

  warnUnnamed(
    'Input',
    `${side} has onPress but no accessibilityLabel, so a screen reader cannot name it; pass ${side}.accessibilityLabel.`
  )
}

/**
 * Shared layout wrapper for the text-based input types.
 * Children are wrapped in a flex:1 content cell, which fills the horizontal space
 * left between the icon slots — the child does not need its own flex:1.
 */
export const InputField: FC<InputFieldProps> = ({
  size,
  leftIcon,
  rightIcon,
  stopPropagation,
  iconCenterY,
  theme,
  children,
}) => {
  // Here and not in IconSlot: ToggleRow draws that one too and has a warning of its own.
  warnUnnamedIcon('leftIcon', leftIcon)
  warnUnnamedIcon('rightIcon', rightIcon)

  const gap = inputIconGapNormalizer(size)
  // The colour of the input's own text: dark on the light theme, white on the dark one.
  // Without a theme, Icon's own default stays.
  const iconVariant: Variant | undefined =
    theme === 'dark' ? 'white' : theme === 'light' ? 'grey-900' : undefined

  return (
    <Item
      row
      {...(iconCenterY === undefined ? {alignItemsCenter: true} : {alignItemsFlexStart: true})}>
      {leftIcon && (
        <IconSlot
          testID='input-field-left-icon'
          icon={leftIcon}
          side='left'
          gap={gap}
          size={size}
          stopPropagation={stopPropagation}
          centerY={iconCenterY}
          defaultVariant={iconVariant}
        />
      )}

      <Item flex={1}>{children}</Item>

      {rightIcon && (
        <IconSlot
          testID='input-field-right-icon'
          icon={rightIcon}
          side='right'
          gap={gap}
          size={size}
          stopPropagation={stopPropagation}
          centerY={iconCenterY}
          defaultVariant={iconVariant}
        />
      )}
    </Item>
  )
}
