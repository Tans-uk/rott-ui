import React, {type FC} from 'react'

import {colorFromVariant} from '../../../utils'
import {Icon} from '../../Icon'
import {Item} from '../../Item'
import {Label} from '../../Label'
import {isLegacyAlert} from '../utils'
import {AlertContent, type AlertProps} from './AlertContent'

export const Alert: FC<AlertProps> = (props) => {
  if (!isLegacyAlert(props)) {
    return <AlertContent {...props} />
  }

  const {
    text,
    size,
    variant,
    leftIcon,
    rightIcon,
    testID,
    borderRadius = 0,
    marginTop,
    marginBottom,
    marginLeft,
    marginRight,
    marginVertical,
    marginHorizontal,
    flex,
    position,
  } = props

  return (
    <Item
      row
      size={size}
      testID={testID || 'alert-test-id'}
      backgroundColor={colorFromVariant(variant)}
      paddingHorizontal={16}
      paddingVertical={8}
      justifyContentCenter
      alignItemsCenter
      borderRadius={borderRadius}
      marginTop={marginTop}
      marginBottom={marginBottom}
      marginLeft={marginLeft}
      marginRight={marginRight}
      marginVertical={marginVertical}
      marginHorizontal={marginHorizontal}
      flex={flex}
      position={position}>
      {leftIcon && (
        <Icon
          testID='alert-left-icon'
          width={24}
          height={24}
          variant='white'
          marginRight={8}
          {...leftIcon}
        />
      )}
      <Label variant='white' flexShrink={1} {...(typeof text === 'object' ? {...text} : null)}>
        {typeof text === 'string' ? text : text.text}
      </Label>

      {rightIcon && (
        <Icon
          testID='alert-right-icon'
          width={24}
          height={24}
          variant='white'
          marginLeft={8}
          {...rightIcon}
        />
      )}
    </Item>
  )
}
