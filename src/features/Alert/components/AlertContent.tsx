import React, {type FC} from 'react'

import {StyleSheet} from 'react-native'

import {useRottContext} from '../../../hooks'
import {formatMessage} from '../../../libs'
import {type CommonUiProps} from '../../../models'
import {display} from '../../../utils'
import {Icon} from '../../Icon'
import type {IconProps} from '../../Icon/models'
import {Item} from '../../Item'
import {ItemStyles} from '../../Item/styles'
import {Label} from '../../Label'
import {Pressable} from '../../Pressable'
import {useAnnounce, useAutoDismiss} from '../hooks'
import type {AlertModel} from '../models'
import {getAlertColors} from '../utils'

import Animated, {FadeInDown, FadeOut, ReduceMotion} from 'react-native-reanimated'

export interface AlertProps extends AlertModel, Omit<CommonUiProps, 'size' | 'variant'> {
  testID?: string
}

const TOUCH_TARGET = 44

const styles = StyleSheet.create({
  root: {alignItems: 'flex-start'},
  textColumn: {flex: 1},
  // minHeight gives a real 44pt target (hitSlop is clipped by parents on Android).
  action: {
    alignSelf: 'flex-start',
    minHeight: TOUCH_TARGET,
    justifyContent: 'center',
  },
  close: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

// The negative margins give the extra touch-target height back so the banner grows by about 4pt only (action)
// and let the 44pt close target sit near the corner (close). They go through the same normalisation as the
// root padding, so they keep cancelling it on every screen size.
const actionMargins = () => ({
  marginTop: -display.normalize(8, 'width'),
  marginBottom: -display.normalize(12, 'width'),
})
const closeMargins = () => ({
  marginTop: -display.normalize(12, 'width'),
  marginRight: -display.normalize(12, 'width'),
})

// Explicit IconProps win: the foreground colour only fills in when the icon sets neither colour nor variant.
const withForeground = (icon: IconProps, foreground: string): IconProps =>
  icon.color === undefined && icon.variant === undefined ? {...icon, color: foreground} : icon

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
  announce = false,
  borderRadius = appearance === undefined ? 0 : 12,
  size,
  marginTop,
  marginBottom,
  marginLeft,
  marginRight,
  marginVertical,
  marginHorizontal,
  flex,
  position,
}) => {
  // Re-renders on a runtime language change; formatMessage below is not a hook.
  useRottContext()

  const {background, foreground} = getAlertColors({appearance, tone, variant})

  useAutoDismiss(autoDismissMs, onClose)

  if (rightIcon && onClose && __DEV__ && !warnedRightIcon) {
    warnedRightIcon = true
    console.warn('[rott-ui] Alert: rightIcon is not drawn while onClose shows the close button.')
  }

  const messageProps = typeof text === 'object' ? text : null
  const message = typeof text === 'string' ? text : text.text

  useAnnounce(announce, [title, message].filter(Boolean).join('. '))

  const rootProps = {
    testID: testID || 'alert-test-id',
    accessibilityRole: 'alert' as const,
  }
  const children = (
    <>
      {leftIcon && (
        <Icon
          testID='alert-left-icon'
          width={24}
          height={24}
          {...withForeground(leftIcon, foreground)}
        />
      )}

      <Item testID='alert-text-column' style={styles.textColumn}>
        {/* Only title and message are grouped, so a screen reader reads them as one element
            while the action stays a separate button. */}
        <Item accessible>
          {!!title && (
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
        </Item>
        {action && (
          <Pressable
            testID={action.testID ?? 'alert-action'}
            accessibilityRole='button'
            onPress={action.onPress}
            flex={0}
            style={[styles.action, actionMargins()]}>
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
          flex={0}
          style={[styles.close, closeMargins()]}>
          <Icon name='remove-big' width={20} height={20} color={foreground} />
        </Pressable>
      )}

      {rightIcon && !onClose && (
        <Icon
          testID='alert-right-icon'
          width={24}
          height={24}
          {...withForeground(rightIcon, foreground)}
        />
      )}
    </>
  )

  // The root is always the same Animated.View, so adding or removing onClose later does not remount the
  // children. Only dismissible banners get the entering and exiting animations.
  return (
    <Animated.View
      {...rootProps}
      // ReduceMotion.System is read synchronously by Reanimated, so even the first mount honours it.
      entering={onClose ? FadeInDown.duration(200).reduceMotion(ReduceMotion.System) : undefined}
      exiting={onClose ? FadeOut.duration(200).reduceMotion(ReduceMotion.System) : undefined}
      style={[
        ItemStyles({
          row: true,
          includeAlignItems: true,
          includeJustifyContent: true,
          includeBorderRadius: true,
          size,
          gap: 12,
          backgroundColor: background,
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderRadius,
          marginTop,
          marginBottom,
          marginLeft,
          marginRight,
          marginVertical,
          marginHorizontal,
          flex,
          position,
        }).defaultItemStyles,
        styles.root,
      ]}>
      {children}
    </Animated.View>
  )
}
