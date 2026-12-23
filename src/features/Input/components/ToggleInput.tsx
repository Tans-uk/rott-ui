import React, {isValidElement, type FC} from 'react'

import {isDuo} from '../../../layout/screenStore'
import {warnUnnamed} from '../../../utils/warnUnnamed'
import {Item} from '../../Item'
import {Separator} from '../../Separator'
import {ToggleRow, type ToggleRowProps} from '../../Toggle'
import type {ToggleInputProps} from '../models'
import {Input} from './Input'

export const ToggleInput: FC<ToggleInputProps> = ({
  testID,
  checked = false,
  onToggle,
  label,
  name,
  inputLabel,
  fontSize,
  inputType = 'default',
  topSeparator = false,
  middleSeparator = checked || false,
  bottomSeparator = false,
  value,
  onChangeText,
  onBlur,
  touched,
  disabledInput = true,
  disabled,
  leftIcon,
  rightIcon,
  size,
  description,
  locked,
  lockedLabel,
  pressableRow,
  accessibilityLabel,
  ...props
}) => {
  const labelFontSize = fontSize || 'xl'
  const title: ToggleRowProps['title'] = !label
    ? null
    : typeof label === 'string'
      ? {text: label, fontSize: labelFontSize, variant: 'grey-900', maxWidth: 236}
      : isValidElement(label)
        ? label
        : {
            text: label.text,
            variant: label.variant ?? 'grey-900',
            fontSize: labelFontSize,
            maxWidth: 236,
          }

  const rowDescription: ToggleRowProps['description'] =
    description ??
    (typeof label === 'object' && label !== null && !isValidElement(label) && label.description
      ? {
          text: label.description,
          ...(label.descriptionSize !== undefined && {fontSize: label.descriptionSize}),
          ...(label.descriptionVariant !== undefined && {variant: label.descriptionVariant}),
        }
      : undefined)

  const showsInput = checked && disabledInput
  const hasInputName = !!(typeof inputLabel === 'string' ? inputLabel : inputLabel?.text)
  if (showsInput && !hasInputName) {
    warnUnnamed(
      'Input',
      'a field of type "toggle" shows an input that has no name for screen readers; pass inputLabel.'
    )
  }

  return (
    <Item
      size='full'
      testID={testID}
      width={342}
      // Half the screen of a Duo can be narrower than that.
      {...(isDuo() ? {maxWidth: '100%'} : undefined)}
      justifyContentCenter
      {...props}>
      {topSeparator && (
        <Separator
          testID={`${name}-top-separator-test-id`}
          size='full'
          orientation='horizontal'
          variant='neutral-alpha-200'
          marginBottom='2%'
        />
      )}
      <ToggleRow
        testID={`${name}-toggle-row-test-id`}
        toggleTestID={`${name}-toggle-test-id`}
        title={title}
        description={rowDescription}
        checked={checked}
        onToggle={onToggle}
        disabled={disabled}
        locked={locked}
        lockedLabel={lockedLabel}
        pressableRow={pressableRow}
        toggleSize='md'
        leftIcon={leftIcon}
        rightIcon={rightIcon}
        size={size}
        trailingGap={0}
        accessibilityLabel={accessibilityLabel}
        paddingHorizontal={16}
        paddingVertical={16}
      />

      {middleSeparator && disabledInput && (
        <Separator
          testID={`${name}-middle-separator-test-id`}
          size='full'
          orientation='horizontal'
          variant='neutral-alpha-200'
          marginBottom='2%'
        />
      )}

      {showsInput && (
        <Input
          testID={`toggle-${name}-input-test-id`}
          label={inputLabel}
          // Empty, so that the field does not ask for props that only the toggle can give it.
          accessibilityLabel={hasInputName ? undefined : ''}
          type={inputType}
          name={name}
          value={value}
          onChangeText={onChangeText}
          onBlur={onBlur}
          touched={touched}
          renderSeparator={false}
          maxLength={props.maxLength}
        />
      )}

      {bottomSeparator && disabledInput && (
        <Separator
          testID={`${name}-bottom-separator-test-id`}
          size='full'
          orientation='horizontal'
          variant='neutral-alpha-200'
          marginBottom='2%'
        />
      )}
    </Item>
  )
}
