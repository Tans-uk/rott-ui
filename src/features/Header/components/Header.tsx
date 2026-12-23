import React, {isValidElement, useContext, type FC} from 'react'

import {StyleSheet, type StyleProp, type ViewProps, type ViewStyle} from 'react-native'

import {RottUiContext} from '../../../contexts'
import {formatMessage} from '../../../libs'
import {type Variant} from '../../../models'
import {themeConfig} from '../../../providers'
import {barTextLimit} from '../../../utils'
import {warnUnnamedIcon} from '../../../utils/warnUnnamedIcon'
import {SideBarContext, useRequestedBack, useSideBarItems} from '../../Container/contexts'
import {isGround, readableOn, sideBarMetrics} from '../../Container/utils'
import {Content} from '../../Content'
import {Icon, type IconProps} from '../../Icon'
import {Image} from '../../Image'
import {Item} from '../../Item'
import {Label} from '../../Label'
import {Pressable} from '../../Pressable'
import {useHeader} from '../hooks'
import type {HeaderProps} from '../models'

/** A Header can be lower than a finger needs; the Back button of a TwoPane is not. */
const LEAST_TARGET: ViewStyle = {minWidth: 44, minHeight: 44, maxHeight: undefined}

/** An icon that does nothing and has no name is decoration: no stop for a screen reader. */
const DECORATION: ViewProps = {
  accessible: false,
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
}

/** In the side bar a button is a square of its own size, whatever the header's height. */
const sideBarStyle = (icon: HeaderProps['leftIcon']): ViewStyle => {
  const size = sideBarMetrics.buttonSize()

  return {
    flex: 0,
    width: size,
    minWidth: size,
    height: size,
    maxHeight: size,
    alignItems: 'center',
    ...(icon?.rounded ? {borderRadius: size} : null),
  }
}

/**
 *
 * @param title - Shows a title in place of the icon.
 * @param subTitle - Alt Baslik.
 * @param back - Renders a back control. If the navigation history holds a page to return to, it goes there automatically.
 * @param logo - Rendered in the centre of the header.
 * @param rightElement - Element rendered on the right.
 * @param rightIcon - Any icon from the icon sets, rendered on the right.
 * @param rightIconOnPress - Called when the right icon is pressed.
 * @param leftElement - Sol tarafta render olacak elementi verebilirsiniz
 * @param leftIcon - Any icon from the icon sets, rendered on the left.
 * @param leftIconOnPress - Called when the left icon is pressed.
 * @param casal - Renders the background in the casal colour.
 * @param sideBar - `'off'` keeps the buttons in the header where a Container would move them into its side bar.
 * @param paddingHorizontal - Yatayda kisisellestirilebilir bosluk
 * @param paddingVertical - Dikeyde kisisellestirilebilir bosluk
 *
 */
export const Header: FC<HeaderProps> = ({
  back,
  title,
  subTitle,
  logo,
  leftIcon,
  leftElement,
  rightIcon,
  rightElement,
  leftContainer,
  rightContainer,
  middleContainer,
  defaultBackgroundColor,
  backgroundColor,
  paddingHorizontal,
  paddingVertical,
  goBackFunction,
  preventGoBack,
  sideBar = 'auto',
  children,
  height = 56,
  ...props
}) => {
  // Titles and icons follow a built-in background so they stay readable. Over a dark picture
  // (transparent, or an outline colour, which is transparent too) and on the default dark bar
  // they keep white, and so do literal colours, which are unknown.
  const onColor = defaultBackgroundColor ? 'white' : readableOn(backgroundColor)
  const isLeftElement = isValidElement(leftElement)
  const isRightElement = isValidElement(rightElement)

  // Re-renders on a language change, so the back control's label follows the provider. Read
  // without useRottContext so a Header outside a RottProvider keeps working, as it did before.
  useContext(RottUiContext)

  // The label belongs to the pressable control, not to the picture inside it.
  const {accessibilityLabel: leftIconLabel, ...leftIconRest} = leftIcon ?? {}
  const {accessibilityLabel: rightIconLabel, ...rightIconRest} = rightIcon ?? {}
  const isLeftPressable = !!back || !!leftIcon?.onPress
  const isRightPressable = !!rightIcon?.onPress
  // Beside a rightElement the right slot draws no picture, so there is nothing to name or reach.
  const isRightDrawn = !rightElement && !isRightElement

  useHeader({
    preventGoBack,
    goBackFunction,
  })

  const {host, iconVariant} = useContext(SideBarContext)
  const isOff = sideBar === 'off'
  const inSideBar = host !== null && !isOff
  // A TwoPane on the screen may ask for Back: with this Header's own back button, or on a free left
  // side while bars are horizontal.
  const hasFreeSide = !inSideBar && !leftIcon
  const requestedBack = useRequestedBack(
    isOff || leftElement ? null : back ? 'own' : hasFreeSide ? 'free' : null
  )
  const showsBack = !!back || requestedBack !== null
  const hasLeftIcon = !leftElement && !isLeftElement && (!!leftIcon || !!back)
  if (hasLeftIcon && !showsBack) warnUnnamedIcon('Header', 'leftIcon', leftIcon)
  if (isRightDrawn) warnUnnamedIcon('Header', 'rightIcon', rightIcon)

  const background = defaultBackgroundColor ? themeConfig.colors['grey-800'] : backgroundColor

  // In the side bar a button leaves the header's ground for the bar's, unless it brings its own.
  const iconColor = (icon: HeaderProps['leftIcon']): Variant =>
    inSideBar && !isGround(icon?.backgroundColor) ? (iconVariant ?? onColor) : onColor

  /** The same button in the row and, with `style`, in the side bar. */
  const leftButton = (style?: StyleProp<ViewStyle>) => (
    <Pressable
      {...(typeof leftIcon === 'object' ? {...leftIcon} : null)}
      testID='header-left-pressable-test-id'
      accessibilityRole={
        leftIcon?.accessibilityRole ?? (isLeftPressable || showsBack ? 'button' : undefined)
      }
      accessibilityLabel={leftIconLabel ?? (showsBack ? formatMessage('COMMON.BACK') : undefined)}
      {...(isLeftPressable || showsBack || leftIconLabel ? null : DECORATION)}
      // What the app says of its own button, and does with it, does not hold for the one it lends.
      {...(requestedBack && {
        accessibilityRole: 'button',
        accessibilityLabel: formatMessage('COMMON.BACK'),
        accessibilityHint: undefined,
        accessibilityState: undefined,
        disabled: undefined,
        onLongPress: undefined,
        onPressIn: undefined,
        onPressOut: undefined,
      })}
      width={height}
      height={height}
      minWidth={height}
      alignItemsFlexStart={!leftIcon?.alignItemsCenter}
      alignItemsCenter={!!leftIcon?.alignItemsCenter}
      backgroundColor={leftIcon?.backgroundColor}
      borderRadius={leftIcon?.rounded ? height : leftIcon?.borderRadius}
      justifyContentCenter
      {...(style ? {style: StyleSheet.flatten([leftIcon?.style, style])} : null)}
      onPress={(event) => {
        if (requestedBack) return requestedBack()

        !!leftIcon?.onPress && leftIcon?.onPress(event)
        !preventGoBack && back && (goBackFunction ?? themeConfig.goBack)()
      }}>
      <Icon
        testID='header-left-icon-test-id'
        width={24}
        height={24}
        strokeWidth={showsBack ? 2 : leftIcon?.strokeWidth}
        variant={(leftIcon as IconProps)?.variant ?? iconColor(leftIcon)}
        mode={(leftIcon as IconProps)?.mode}
        noStroke={(leftIcon as IconProps)?.noStroke}
        {...(typeof leftIcon === 'object' ? (leftIconRest as IconProps) : {})}
        name={showsBack ? 'chevron-left' : ((leftIcon as IconProps)?.name ?? leftIcon)}
      />
    </Pressable>
  )

  const rightButton = (style?: StyleProp<ViewStyle>) => (
    <Pressable
      {...(typeof rightIcon === 'object' ? {...rightIcon} : null)}
      testID='header-right-pressable-test-id'
      accessibilityRole={rightIcon?.accessibilityRole ?? (isRightPressable ? 'button' : undefined)}
      accessibilityLabel={rightIconLabel}
      {...(isRightDrawn && (isRightPressable || rightIconLabel) ? null : DECORATION)}
      height={height}
      minWidth={height}
      alignItemsFlexStart={!rightIcon?.alignItemsCenter}
      alignItemsCenter={!!rightIcon?.alignItemsCenter}
      backgroundColor={rightIcon?.backgroundColor}
      borderRadius={rightIcon?.rounded ? height : rightIcon?.borderRadius}
      justifyContentCenter
      alignItemsFlexEnd
      {...(style ? {style: StyleSheet.flatten([rightIcon?.style, style])} : null)}
      onPress={(event) => !!rightIcon?.onPress && rightIcon?.onPress(event)}>
      {isRightDrawn && (
        <Icon
          testID='header-right-icon-test-id'
          width={24}
          height={24}
          strokeWidth={back ? 2 : rightIcon?.strokeWidth}
          variant={(rightIcon as IconProps)?.variant ?? iconColor(rightIcon)}
          mode={(rightIcon as IconProps)?.mode}
          noStroke={(rightIcon as IconProps)?.noStroke}
          {...(typeof rightIcon === 'object' ? (rightIconRest as IconProps) : {})}
          name={(rightIcon as IconProps)?.name ?? rightIcon}
        />
      )}
    </Pressable>
  )

  // With a rightElement the rightIcon draws no picture, so there is no button to move.
  const rightInSideBar = inSideBar && !!rightIcon && !rightElement

  const leftItems =
    inSideBar && hasLeftIcon ? [{key: 'left', element: leftButton(sideBarStyle(leftIcon))}] : []
  const rightItems = rightInSideBar
    ? [{key: 'right', element: rightButton(sideBarStyle(rightIcon))}]
    : []

  useSideBarItems('headerLeft', inSideBar ? leftItems : null, background)
  useSideBarItems('headerRight', inSideBar ? rightItems : null, background)

  const hasRow =
    !inSideBar ||
    !!logo ||
    !!title ||
    !!subTitle ||
    isLeftElement ||
    isRightElement ||
    (!!rightIcon && !rightInSideBar)

  if (!hasRow && !children) return null

  /**
   * @TODO: allow the left and right icons to be given either singly or as an array.
   */
  return (
    <Content
      testID='header-test-id'
      minHeight={hasRow ? height : undefined}
      noPadding
      paddingHorizontal={paddingHorizontal ?? 24}
      paddingVertical={paddingVertical ?? 0}
      backgroundColor={background}
      justifyContentCenter
      alignItemsCenter
      {...props}>
      {hasRow && (
        <Item row height={height}>
          {/* Left Side */}
          <Item
            relative
            flexShrink={1}
            height={height}
            minWidth={height}
            justifyContentCenter
            {...leftContainer}>
            {hasLeftIcon && !inSideBar && leftButton(requestedBack ? LEAST_TARGET : undefined)}
            {requestedBack && !hasLeftIcon && leftButton(LEAST_TARGET)}

            {leftElement && isLeftElement && leftElement}
          </Item>
          {/* Left Side */}

          {/* Middle */}
          <Item
            relative
            flex={1}
            height={height}
            minWidth={height}
            justifyContentCenter
            alignItemsCenter
            {...middleContainer}>
            {logo && <Image testID='header-logo-test-id' width={127} height={24} name={logo} />}

            {!logo && title && (
              <Label
                testID='header-title-test-id'
                accessibilityRole='header'
                textCenter
                fontSize='lg'
                fontFamily='bold'
                justifyContentCenter
                variant={onColor}
                numberOfLines={1}
                maxFontSizeMultiplier={barTextLimit()}
                {...(typeof title === 'object' ? {...title} : null)}>
                {typeof title === 'string' ? title : title.text}
              </Label>
            )}
            {!logo && subTitle && (
              <Label
                testID='header-subtitle-test-id'
                textCenter
                fontSize='md'
                justifyContentCenter
                fontFamily='bold'
                variant={onColor}
                numberOfLines={1}
                maxFontSizeMultiplier={barTextLimit()}
                {...(typeof subTitle === 'object' ? {...subTitle} : null)}>
                {typeof subTitle === 'string' ? subTitle : subTitle.text}
              </Label>
            )}
          </Item>
          {/* Middle */}

          {/* Right Side */}
          <Item
            relative
            flexShrink={1}
            height={height}
            minWidth={height}
            justifyContentCenter
            alignItemsFlexEnd
            {...rightContainer}>
            {rightIcon && !rightInSideBar && rightButton()}

            {rightElement && isRightElement && rightElement}
          </Item>
          {/* Right Side */}
        </Item>
      )}

      {children}
    </Content>
  )
}
