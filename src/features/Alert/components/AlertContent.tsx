import React, {type FC} from 'react'

import {StyleSheet} from 'react-native'

import {formatMessage} from '../../../libs'
import {type CommonUiProps} from '../../../models'
import {Icon} from '../../Icon'
import {Item} from '../../Item'
import {Label} from '../../Label'
import {Pressable} from '../../Pressable'
import {useAutoDismiss} from '../hooks'
import type {AlertModel} from '../models'
import {getAlertColors} from '../utils'

export interface AlertProps extends AlertModel, Omit<CommonUiProps, 'size' | 'variant'> {
  testID?: string
}

const TOUCH_TARGET = 44

const styles = StyleSheet.create({
  root: {alignItems: 'flex-start'},
  textColumn: {flex: 1},
  // minHeight gives a real 44pt target (hitSlop is clipped by parents on Android); the negative
  // vertical margins give the extra height back so the banner grows by about 4pt only.
  action: {
    alignSelf: 'flex-start',
    minHeight: TOUCH_TARGET,
    justifyContent: 'center',
    marginTop: -8,
    marginBottom: -12,
  },
  // The negative margins let the 44pt target sit flush with the corner without growing the banner.
  close: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -12,
    marginRight: -12,
  },
})

let warnedRightIcon = false

/** Alert layout used once any of the new props is set: title, message, action and close button. */
export const AlertContent: FC<AlertProps> = ({
  text,
  variant,
  leftIcon,
  rightIcon,
  testID,
  title,
  action,
  onClose,
  appearance,
  tone,
  closeAccessibilityLabel,
  autoDismissMs,
  borderRadius = appearance === undefined ? 0 : 12,
  size,
}) => {
  const {background, foreground} = getAlertColors({appearance, tone, variant})

  useAutoDismiss(autoDismissMs, onClose)

  if (rightIcon && onClose && __DEV__ && !warnedRightIcon) {
    warnedRightIcon = true
    console.warn('[rott-ui] Alert: rightIcon is not drawn while onClose shows the close button.')
  }

  const messageProps = typeof text === 'object' ? text : null
  const message = typeof text === 'string' ? text : text.text

  return (
    <Item
      row
      size={size}
      testID={testID || 'alert-test-id'}
      accessibilityRole='alert'
      backgroundColor={background}
      paddingHorizontal={16}
      paddingVertical={12}
      gap={12}
      borderRadius={borderRadius}
      style={styles.root}>
      {leftIcon && (
        <Icon testID='alert-left-icon' width={24} height={24} color={foreground} {...leftIcon} />
      )}

      <Item testID='alert-text-column' style={styles.textColumn}>
        {title !== undefined && (
          <Label color={foreground} fontWeight='bold' flex={0}>
            {title}
          </Label>
        )}
        <Label
          flex={0}
          {...(messageProps?.variant === undefined ? {color: foreground} : null)}
          {...messageProps}>
          {message}
        </Label>
        {action && (
          <Pressable
            testID={action.testID ?? 'alert-action'}
            accessibilityRole='button'
            onPress={action.onPress}
            style={styles.action}>
            <Label color={foreground} fontWeight='bold' flex={0}>
              {action.text}
            </Label>
          </Pressable>
        )}
      </Item>

      {onClose && (
        <Pressable
          testID='alert-close'
          accessibilityRole='button'
          accessibilityLabel={closeAccessibilityLabel ?? formatMessage('COMMON.CLOSE')}
          onPress={onClose}
          style={styles.close}>
          <Icon name='remove-big' width={20} height={20} color={foreground} />
        </Pressable>
      )}

      {rightIcon && !onClose && (
        <Icon testID='alert-right-icon' width={24} height={24} color={foreground} {...rightIcon} />
      )}
    </Item>
  )
}
