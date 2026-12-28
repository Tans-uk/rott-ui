/* eslint-disable react-native/no-inline-styles */

import React, {type FC} from 'react'

import {type CommonUiProps, type Variant} from '../../../../../models'
import {colorFromVariant, textcolorFromVariant} from '../../../../../utils'
import {Icon} from '../../../../Icon'
import {Item} from '../../../../Item'
import {Label} from '../../../../Label'

export interface InputValidationProps extends CommonUiProps {
  name: string
  variant?: Variant
  message: string
}

export const InputValidation: FC<InputValidationProps> = ({
  name,
  variant = 'danger',
  message,
  ...props
}) => {
  const onColor = textcolorFromVariant(variant) as Variant

  return (
    <Item
      row
      backgroundColor={colorFromVariant(variant)}
      paddingVertical={8}
      paddingHorizontal={16}
      alignItemsCenter
      {...props}>
      <Icon name='warning-error' width={24} height={24} variant={onColor} marginRight={8} />

      <Label
        testID={`${name}-error-label-test-id`}
        fontSize='md'
        fontFamily='medium'
        variant={onColor}
        paddingRight={8}
        flexShrink={1}
        style={{flexWrap: 'wrap'}}>
        {message}
      </Label>
    </Item>
  )
}
