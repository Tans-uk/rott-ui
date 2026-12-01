import React, {useState, type FC} from 'react'

import {Icon} from '../../Icon'
import {Item} from '../../Item'
import {Label} from '../../Label'
import {Pressable} from '../../Pressable'
import type {ChipProps} from '../models'
import {
  CHIP_DISABLED_OPACITY,
  CHIP_PRESSED_OPACITY,
  chipBodyHitSlop,
  chipBodyPaddingStyle,
  chipHitSlop,
  chipMetrics,
  chipRootStyle,
  chipStyles,
} from '../styles'
import {formatChipCount, getChipColors} from '../utils'

import {useIntl} from 'react-intl'

/**
 * Chip - selectable pill with an optional count and remove button
 *
 * @param label Text shown in the chip
 * @param selected Whether the chip is selected (default `false`)
 * @param onPress Called when the chip body is pressed
 * @param disabled Dims the chip, blocks presses and hides the remove button
 * @param appearance `outline`, `soft` or `solid` (default `outline`)
 * @param tone Theme tone used when selected (default `primary`)
 * @param size `sm` or `md` (default `md`)
 * @param icon Built-in icon before the label
 * @param leading Custom element before the label, used when `icon` is not set
 * @param showCheckmark Shows a check mark in place of the leading slot while selected
 * @param count Count after the label; `undefined` hides it
 * @param maxCount Counts above this show as `${maxCount}+` (default `99`)
 * @param onRemove Shows the remove button when set
 *
 * @returns The rendered chip
 */
export const Chip: FC<ChipProps> = ({
  label,
  selected = false,
  onPress,
  disabled = false,
  appearance = 'outline',
  tone = 'primary',
  size = 'md',
  icon,
  leading,
  showCheckmark = false,
  count,
  maxCount = 99,
  onRemove,
  removeAccessibilityLabel,
  accessibilityRole = 'button',
  accessibilityLabel,
  testID,
  ...props
}) => {
  const intl = useIntl()
  const [pressed, setPressed] = useState<'body' | 'remove' | null>(null)
  const id = testID ?? 'chip'
  const {fontSize, height, iconSize, removeWidth} = chipMetrics[size]
  const colors = getChipColors({appearance, tone, selected})
  const countText = formatChipCount(count, maxCount)
  const showRemove = Boolean(onRemove) && !disabled

  // The consumer's messages may not carry this key; fall back to English without logging.
  const removeLabel =
    removeAccessibilityLabel ??
    ('CHIP.REMOVE' in (intl.messages ?? {})
      ? intl.formatMessage({id: 'CHIP.REMOVE'}, {label})
      : `Remove ${label}`)

  const hiddenFromA11y = {
    accessible: false,
    importantForAccessibility: 'no-hide-descendants',
    accessibilityElementsHidden: true,
  } as const

  const renderLeading = () => {
    if (showCheckmark && selected) {
      return (
        <Icon
          {...hiddenFromA11y}
          testID={`${id}-check`}
          name='tick'
          width={iconSize}
          height={iconSize}
          color={colors.text}
          style={chipStyles.leading}
        />
      )
    }
    if (icon) {
      return (
        <Icon
          {...hiddenFromA11y}
          testID={`${id}-icon`}
          name={icon}
          width={iconSize}
          height={iconSize}
          color={colors.text}
          style={chipStyles.leading}
        />
      )
    }
    if (leading) {
      return <Item style={chipStyles.leading}>{leading}</Item>
    }

    return null
  }

  return (
    <Item
      {...props}
      testID={id}
      style={[
        chipRootStyle(size),
        {backgroundColor: colors.background, borderColor: colors.border},
        disabled && {opacity: CHIP_DISABLED_OPACITY},
      ]}>
      <Pressable
        flex={0}
        testID={`${id}-body`}
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => setPressed('body')}
        onPressOut={() => setPressed(null)}
        hitSlop={chipBodyHitSlop(height)}
        accessibilityRole={accessibilityRole}
        accessibilityLabel={
          accessibilityLabel ?? (countText === null ? label : `${label}, ${countText}`)
        }
        accessibilityState={{
          selected,
          disabled,
          ...(accessibilityRole === 'button' ? {} : {checked: selected}),
        }}
        style={[
          chipStyles.body,
          chipBodyPaddingStyle(size, showRemove),
          pressed === 'body' && {opacity: CHIP_PRESSED_OPACITY},
        ]}>
        {renderLeading()}
        <Label
          flex={0}
          fontSize={fontSize}
          fontWeight={selected ? 700 : 400}
          color={colors.text}
          numberOfLines={1}
          ellipsizeMode='tail'>
          {label}
        </Label>
        {countText !== null && (
          <Label
            testID={`${id}-count`}
            flex={0}
            fontSize={fontSize}
            fontWeight={selected ? 700 : 400}
            color={colors.text}
            style={chipStyles.count}>
            {countText}
          </Label>
        )}
      </Pressable>
      {showRemove && (
        <Pressable
          flex={0}
          testID={`${id}-remove`}
          onPress={onRemove}
          onPressIn={() => setPressed('remove')}
          onPressOut={() => setPressed(null)}
          hitSlop={chipHitSlop(removeWidth, height)}
          accessibilityRole='button'
          accessibilityLabel={removeLabel}
          style={[
            chipStyles.remove,
            {width: removeWidth},
            pressed === 'remove' && {opacity: CHIP_PRESSED_OPACITY},
          ]}>
          <Icon
            {...hiddenFromA11y}
            name='remove'
            width={iconSize}
            height={iconSize}
            color={colors.text}
          />
        </Pressable>
      )}
    </Item>
  )
}
