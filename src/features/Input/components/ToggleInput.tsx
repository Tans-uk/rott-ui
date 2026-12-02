import React, {type FC, type ReactNode} from 'react'

import {Item} from '../../Item'
import {Separator} from '../../Separator'
import {ToggleRow} from '../../Toggle'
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
  const isString = typeof label === 'string'

  return (
    <Item size='full' testID={testID} width={342} justifyContentCenter {...props}>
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
        title={
          !label
            ? null
            : isString
              ? {text: label, fontSize: fontSize || 'xl', variant: 'grey-900', maxWidth: 236}
              : (label as unknown as ReactNode)
        }
        description={description}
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
        accessibilityLabel={accessibilityLabel}
        paddingVertical={4}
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

      {checked && disabledInput && (
        <Input
          testID={`toggle-${name}-input-test-id`}
          label={inputLabel}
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
