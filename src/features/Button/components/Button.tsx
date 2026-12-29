import React, {Children, type FC, type ReactNode} from 'react'

import {ActivityIndicator, StyleSheet, TouchableOpacity} from 'react-native'

import {useLargeText} from '../../../hooks/useLargeText'
import {Size, type Variant} from '../../../models'
import {display} from '../../../utils'
import {warnUnnamed} from '../../../utils/warnUnnamed'
import {Icon, IconKeys} from '../../Icon'
import {Image} from '../../Image'
import {Label} from '../../Label'
import {useRippleAnimation} from '../hooks'
import type {ButtonProps} from '../models'
import {ButtonStyles} from '../styles'
import {buttonContentColor, buttonSizeNormalizer, countedHeight} from '../utils'

/** The strings and numbers among the children; what an element draws cannot be seen from here. */
const plainText = (children: ReactNode): string =>
  Children.toArray(children)
    .filter((child) => typeof child === 'string' || typeof child === 'number')
    .join('')

export const Button: FC<ButtonProps> = ({
  variant = 'primary',
  color,
  size = {height: 'lg'},
  fontWeight,
  fontFamily,
  isLoading,
  loadingText,
  flex: appFlex,

  borderWidth,
  borderRadius,
  borderColor,
  flexGrow,
  circle = false,

  leftImage,
  rightImage,

  leftIcon,
  rightIcon,

  height = 'full',
  width = 'full',
  justifyContentFlexEnd,
  justifyContentFlexStart,
  justifyContentSpaceAround,
  justifyContentSpaceBetween,
  justifyContentCenter = justifyContentFlexEnd ||
  justifyContentFlexStart ||
  justifyContentSpaceAround ||
  justifyContentSpaceBetween
    ? false
    : true,

  children,
  style,
  text,
  ripple = false,
  accessibilityRole = 'button',
  accessibilityState,
  ...props
}) => {
  const {rippleElement, rippleContainerStyles, handleRipplePressIn} = useRippleAnimation()
  // Icons and the spinner follow the label colour, so they stay readable on every variant.
  const contentColor = buttonContentColor({
    variant,
    color,
    backgroundColor: props.backgroundColor,
  })
  const isDisabled = !!(props.disabled || isLoading)
  // Without a width a button takes its share of a row.
  const hasWidth = typeof size === 'string' || (typeof size === 'object' && !!size?.width)
  const flex = appFlex === undefined ? (hasWidth ? 0 : 1) : appFlex
  const buttonStyle = ButtonStyles({
    variant,
    color,
    size,
    flex,
    flexGrow,
    borderWidth,
    borderRadius,
    borderColor,
    circle,
    width,
    height,
    includeJustifyContent: true,
    justifyContentCenter,
    justifyContentFlexEnd,
    justifyContentFlexStart,
    justifyContentSpaceAround,
    justifyContentSpaceBetween,
    ...props,
  }).defaultButtonStyle
  // Above the default text size a button with a label grows with it: the fixed height becomes a
  // minimum, never below a `minHeight` prop. A circle, a button without a label, a `maxHeight` or
  // percentage `minHeight` prop and an app `style` that sets `height`, `minHeight` or `maxHeight`
  // keep their height. The label is the same at every text size (one
  // line, "..." when it does not fit). At the default size nothing changes.
  const {canGrow, boxHeight} = useLargeText()
  const label = children ?? text
  const labelText = plainText(children) || text || undefined
  // An element among the children may well draw text, which a screen reader finds by itself.
  const hasChildren = Children.toArray(children).some((child) => child !== '')
  if (!labelText && !hasChildren && props.accessibilityLabel == null) {
    warnUnnamed(
      'Button',
      'it has no text and no accessibilityLabel, so a screen reader cannot name it; pass text or accessibilityLabel.'
    )
  }
  const appStyle = StyleSheet.flatten(style)
  // A button without a width flexes, and `flex: 1` means a flex basis of 0: a column without a
  // height of its own then counts nothing for the button, and it vanished there. With the height as
  // the basis the column counts it, and `flexShrink` lets it fit a lower parent as before. The basis
  // counts along a row too: it widens the button beside something that flexes from 0. An app that
  // says how the button flexes, by prop or `style`, is left alone.
  const flexesByDefault =
    appFlex === undefined &&
    !hasWidth &&
    flexGrow === undefined &&
    appStyle?.flex === undefined &&
    appStyle?.flexGrow === undefined &&
    appStyle?.flexBasis === undefined
  const flexBasis = flexesByDefault ? countedHeight(buttonStyle, appStyle) : undefined
  const grows =
    canGrow(buttonStyle) &&
    !circle &&
    label !== undefined &&
    label !== null &&
    label !== '' &&
    Number.isFinite(buttonStyle.height) &&
    appStyle?.height === undefined &&
    appStyle?.minHeight === undefined &&
    appStyle?.maxHeight === undefined

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPressIn={handleRipplePressIn}
      style={StyleSheet.flatten([
        // First, so that a `flexShrink` prop wins.
        flexBasis !== undefined && {flexBasis, flexShrink: 1},
        buttonStyle,
        grows && boxHeight(buttonStyle.height as number, buttonStyle.minHeight),
        rippleContainerStyles,
        style,
      ])}
      {...props}
      accessibilityRole={accessibilityRole}
      // The spinner takes the place of the label, and alone it would be read as nothing.
      accessibilityLabel={
        props.accessibilityLabel ?? (isLoading && !loadingText ? labelText : undefined)
      }
      // The app's own state wins. React Native then replaces `disabled` with the disabled prop
      // below, but only when that is set: `props.disabled || isLoading` is undefined when neither
      // is given (and when disabled is false and isLoading is not given), so the app's value stands.
      accessibilityState={{
        ...(isDisabled ? {disabled: true} : null),
        ...(isLoading ? {busy: true} : null),
        ...accessibilityState,
      }}
      disabled={props.disabled || isLoading}>
      {ripple && rippleElement}

      {leftIcon && !isLoading && (
        <Icon
          {...leftIcon}
          absolute={leftIcon.absolute}
          left={leftIcon.absolute ? display.normalize(24) : undefined}
          testID='button-left-icon-test-id'
          marginRight={leftIcon.absolute ? 0 : 8}
          variant={leftIcon?.variant ?? (contentColor as Variant)}
          name={leftIcon?.name as IconKeys}
          width={
            leftIcon?.width ??
            buttonSizeNormalizer(typeof size === 'string' ? size : (size.height as Size)).icon
          }
          height={
            leftIcon?.height ??
            buttonSizeNormalizer(typeof size === 'string' ? size : (size.height as Size)).icon
          }
        />
      )}

      {leftImage && !isLoading && (
        <Image
          testID='button-left-image-test-id'
          left={leftImage.absolute ? display.normalize(24) : undefined}
          name={leftImage.name}
          absolute={leftImage.absolute}
          marginRight={leftImage.absolute ? 0 : 8}
          width={
            leftImage.width ??
            buttonSizeNormalizer(typeof size === 'string' ? size : (size.height as Size)).icon
          }
          height={
            leftImage.height ??
            buttonSizeNormalizer(typeof size === 'string' ? size : (size.height as Size)).icon
          }
          tintColor={leftImage.tintColor}
          resizeMode={leftImage.resizeMode}
        />
      )}

      {!isLoading && (
        <Label
          numberOfLines={1}
          textCenter
          fontFamily={fontFamily ?? (fontWeight ? undefined : 'bold')}
          fontSize={
            typeof size === 'object'
              ? buttonSizeNormalizer(size.height as Size).fontSize
              : buttonSizeNormalizer(size).fontSize
          }
          fontWeight={fontWeight}
          style={
            ButtonStyles({color, variant, backgroundColor: props.backgroundColor}).buttonTextStyle
          }>
          {children ?? text}
        </Label>
      )}

      {isLoading && (
        <ActivityIndicator color={contentColor} testID='button-loading-indicator-test-id' />
      )}

      {isLoading && loadingText && (
        <Label
          testID='button-loading-text-test-id'
          style={
            ButtonStyles({color, variant, backgroundColor: props.backgroundColor}).buttonTextStyle
          }
          marginLeft={8}>
          {loadingText}
        </Label>
      )}

      {rightIcon && !isLoading && (
        <Icon
          {...rightIcon}
          absolute={rightIcon.absolute}
          right={rightIcon.absolute ? display.normalize(24) : undefined}
          testID='button-right-icon-test-id'
          marginLeft={rightIcon.absolute ? 0 : 8}
          variant={rightIcon?.variant ?? (contentColor as Variant)}
          name={rightIcon?.name as IconKeys}
          width={
            rightIcon.width ??
            buttonSizeNormalizer(typeof size === 'string' ? size : (size.height as Size)).icon
          }
          height={
            rightIcon.height ??
            buttonSizeNormalizer(typeof size === 'string' ? size : (size.height as Size)).icon
          }
        />
      )}

      {rightImage && !isLoading && (
        <Image
          testID='button-right-image-test-id'
          right={rightImage.absolute ? display.normalize(24) : undefined}
          name={rightImage.name}
          absolute={rightImage.absolute}
          marginRight={rightImage.absolute ? 0 : 8}
          width={
            rightImage.width ??
            buttonSizeNormalizer(typeof size === 'string' ? size : (size.height as Size)).icon
          }
          height={
            rightImage.height ??
            buttonSizeNormalizer(typeof size === 'string' ? size : (size.height as Size)).icon
          }
          tintColor={rightImage.tintColor}
          resizeMode={rightImage.resizeMode}
        />
      )}
    </TouchableOpacity>
  )
}
