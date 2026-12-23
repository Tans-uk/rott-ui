import React, {isValidElement, type FC, type ReactNode} from 'react'

import {Badge} from '../../Badge'
import {Icon} from '../../Icon'
import {IconSlot} from '../../Input/components/InputField'
import {inputIconGapNormalizer} from '../../Input/utils/inputIconGapNormalizer'
import {Item} from '../../Item'
import {Label} from '../../Label'
import type {LabelProps} from '../../Label/models'
import {Pressable} from '../../Pressable'
import {Separator} from '../../Separator'
import type {ToggleRowProps} from '../models'
import {Toggle} from './Toggle'

const MIN_TARGET = 44
const TRACK_HEIGHT = 32

/** Vertical hit slop that brings the switch (32pt tall, at least 52pt wide) to a 44pt target. */
const switchHitSlop = (_size: 'sm' | 'md') => ({
  top: (MIN_TARGET - TRACK_HEIGHT) / 2,
  bottom: (MIN_TARGET - TRACK_HEIGHT) / 2,
})

let warnedElementTitle = false
let warnedIconLabel = false

const isLabelProps = (value: unknown): value is LabelProps =>
  typeof value === 'object' && value !== null && !Array.isArray(value) && !isValidElement(value)

/** The plain text of a string or `LabelProps` value; `undefined` for an element or nothing. */
const textOf = (value: unknown): string | undefined => {
  if (typeof value === 'string') return value
  if (isLabelProps(value)) {
    if (typeof value.text === 'string') return value.text
    if (typeof value.children === 'string') return value.children
  }
  if (typeof value === 'number') return String(value)

  return undefined
}

const renderText = (
  value: ReactNode | LabelProps,
  defaults: LabelProps,
  testID?: string
): ReactNode => {
  if (value === undefined || value === null || value === false) return null
  if (typeof value === 'string' || typeof value === 'number') {
    return (
      <Label testID={testID} flex={0} {...defaults}>
        {String(value)}
      </Label>
    )
  }
  if (isLabelProps(value)) {
    return <Label testID={testID} flex={0} {...defaults} {...value} />
  }

  return <>{value}</>
}

/** Row icons default to the secondary text colour; `Icon` itself defaults to white. */
const withDefaultColour = <T extends {variant?: unknown; color?: unknown}>(icon: T): T =>
  icon.variant === undefined && icon.color === undefined ? {...icon, variant: 'grey-800'} : icon

export const ToggleRow: FC<ToggleRowProps> = ({
  title,
  description,
  checked = false,
  onToggle,
  disabled = false,
  locked = false,
  lockedLabel,
  pressableRow = true,
  toggleSize = 'sm',
  bottomSeparator = false,
  leftIcon,
  rightIcon,
  size,
  trailingGap = 12,
  accessibilityLabel,
  testID,
  toggleTestID,
  paddingHorizontal = 16,
  paddingVertical = 12,
  ...props
}) => {
  const root = testID ?? 'toggle-row'
  const isDisabled = disabled || locked
  const gap = inputIconGapNormalizer(size)

  const titleText = textOf(title)
  const descriptionText = textOf(description)

  const label =
    accessibilityLabel ??
    (titleText !== undefined
      ? locked && lockedLabel
        ? `${titleText}, ${lockedLabel}`
        : titleText
      : undefined)

  if (__DEV__ && !warnedElementTitle && label === undefined) {
    warnedElementTitle = true
    console.warn(
      '[rott-ui] ToggleRow: the title has no plain text (an element or empty LabelProps), so it needs accessibilityLabel or screen readers cannot name the row.'
    )
  }

  if (
    __DEV__ &&
    !warnedIconLabel &&
    ((leftIcon?.onPress && !leftIcon.accessibilityLabel) ||
      (rightIcon?.onPress && !rightIcon.accessibilityLabel))
  ) {
    warnedIconLabel = true
    console.warn(
      '[rott-ui] ToggleRow: a pressable icon has no accessibilityLabel, so a screen reader reads its file name or nothing; pass leftIcon.accessibilityLabel or rightIcon.accessibilityLabel.'
    )
  }

  const iconActions = [
    ...(pressableRow && leftIcon?.onPress
      ? [{name: 'leftIcon', label: leftIcon.accessibilityLabel ?? leftIcon.name}]
      : []),
    ...(pressableRow && rightIcon?.onPress
      ? [{name: 'rightIcon', label: rightIcon.accessibilityLabel ?? rightIcon.name}]
      : []),
  ]

  const handleAccessibilityAction = (event: {nativeEvent: {actionName: string}}) => {
    const {actionName} = event.nativeEvent
    if (actionName === 'leftIcon') leftIcon?.onPress?.(undefined as never)
    else if (actionName === 'rightIcon') rightIcon?.onPress?.(undefined as never)
  }

  const handleToggle = () => {
    if (!isDisabled) onToggle?.(!checked)
  }

  const content = (
    <>
      {leftIcon && (
        <IconSlot
          testID='input-field-left-icon'
          icon={withDefaultColour(leftIcon)}
          side='left'
          gap={gap}
          size={size}
          stopPropagation
        />
      )}

      <Item flex={1}>
        <Item row alignItemsCenter flexWrap='wrap' flex={0}>
          {renderText(title, {fontSize: 'md', variant: 'grey-900'})}
          {locked && !!lockedLabel && (
            <Badge
              testID={`${root}-badge`}
              label={lockedLabel}
              tone='neutral'
              appearance='soft'
              size='sm'
              marginLeft={8}
            />
          )}
        </Item>
        {renderText(description, {fontSize: 'sm', variant: 'grey-800'}, `${root}-description`)}
      </Item>

      <Item row alignItemsCenter flex={0} marginLeft={trailingGap}>
        {rightIcon && (
          <IconSlot
            testID='input-field-right-icon'
            icon={{
              ...withDefaultColour(rightIcon),
              accessibilityLabel: rightIcon.accessibilityLabel ?? rightIcon.name,
            }}
            side='left'
            gap={gap}
            size={size}
            stopPropagation
          />
        )}

        {locked && (
          <Icon
            testID={`${root}-lock`}
            name='lock'
            width={16}
            height={16}
            variant='grey-800'
            marginRight={8}
          />
        )}

        <Toggle
          testID={toggleTestID ?? `${root}-toggle`}
          size={toggleSize}
          isOn={checked}
          disabled={isDisabled}
          onToggleChange={handleToggle}
          interactive={!pressableRow}
          accessibilityLabel={label}
          accessibilityHint={pressableRow ? undefined : descriptionText}
          hitSlop={pressableRow ? undefined : switchHitSlop(toggleSize)}
        />
      </Item>
    </>
  )

  const rowProps = {
    row: true,
    alignItemsCenter: true,
    flex: 0,
    minHeight: 52,
    paddingHorizontal,
    paddingVertical,
  }

  return (
    <Item flex={0} {...props}>
      {pressableRow ? (
        <Pressable
          testID={root}
          {...rowProps}
          disabled={isDisabled}
          onPress={handleToggle}
          accessibilityRole='switch'
          accessibilityState={{checked, disabled: isDisabled}}
          accessibilityLabel={label}
          accessibilityHint={descriptionText}
          accessibilityActions={iconActions.length > 0 ? iconActions : undefined}
          onAccessibilityAction={iconActions.length > 0 ? handleAccessibilityAction : undefined}>
          {content}
        </Pressable>
      ) : (
        <Item testID={root} {...rowProps}>
          {content}
        </Item>
      )}

      {bottomSeparator && (
        <Separator
          testID={`${root}-separator`}
          size='full'
          orientation='horizontal'
          variant='neutral-alpha-200'
        />
      )}
    </Item>
  )
}
