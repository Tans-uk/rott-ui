import React, {isValidElement, useContext, type FC} from 'react'

import {RottUiContext} from '../../../contexts'
import {formatMessage} from '../../../libs'
import {type Variant} from '../../../models'
import {themeConfig} from '../../../providers'
import {textcolorFromVariant} from '../../../utils'
import {Content} from '../../Content'
import {Icon, type IconProps} from '../../Icon'
import {Image} from '../../Image'
import {Item} from '../../Item'
import {FittingLabel} from '../../Label/components/FittingLabel'
import {Pressable} from '../../Pressable'
import {useHeader} from '../hooks'
import type {HeaderProps} from '../models'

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
  children,
  height = 56,
  ...props
}) => {
  // Titles and icons follow a built-in background so they stay readable. Over a dark picture
  // (transparent, or an outline colour, which is transparent too) and on the default dark bar
  // they keep white, and so do literal colours, which are unknown.
  const hasVariantBackground =
    !defaultBackgroundColor &&
    !!backgroundColor &&
    backgroundColor !== 'transparent' &&
    !backgroundColor.endsWith('-outline') &&
    Object.prototype.hasOwnProperty.call(themeConfig.colors, backgroundColor)
  const onColor: Variant = hasVariantBackground
    ? (textcolorFromVariant(backgroundColor as Variant) as Variant)
    : 'white'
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

  useHeader({
    preventGoBack,
    goBackFunction,
  })

  /**
   * @TODO: allow the left and right icons to be given either singly or as an array.
   */
  return (
    <Content
      testID='header-test-id'
      minHeight={height}
      noPadding
      paddingHorizontal={paddingHorizontal ?? 24}
      paddingVertical={paddingVertical ?? 0}
      backgroundColor={defaultBackgroundColor ? themeConfig.colors['grey-800'] : backgroundColor}
      justifyContentCenter
      alignItemsCenter
      {...props}>
      <Item row height={height}>
        {/* Left Side */}
        <Item
          relative
          flexShrink={1}
          height={height}
          minWidth={height}
          justifyContentCenter
          {...leftContainer}>
          {!leftElement && !isLeftElement && (leftIcon || back) && (
            <Pressable
              {...(typeof leftIcon === 'object' ? {...leftIcon} : null)}
              testID='header-left-pressable-test-id'
              accessibilityRole={
                leftIcon?.accessibilityRole ?? (isLeftPressable ? 'button' : undefined)
              }
              accessibilityLabel={
                leftIconLabel ?? (back ? formatMessage('COMMON.BACK') : undefined)
              }
              width={height}
              height={height}
              minWidth={height}
              alignItemsFlexStart={!leftIcon?.alignItemsCenter}
              alignItemsCenter={!!leftIcon?.alignItemsCenter}
              backgroundColor={leftIcon?.backgroundColor}
              borderRadius={leftIcon?.rounded ? height : leftIcon?.borderRadius}
              justifyContentCenter
              onPress={(event) => {
                !!leftIcon?.onPress && leftIcon?.onPress(event)
                !preventGoBack && back && (goBackFunction ?? themeConfig.goBack)()
              }}>
              <Icon
                testID='header-left-icon-test-id'
                width={24}
                height={24}
                strokeWidth={back ? 2 : leftIcon?.strokeWidth}
                variant={(leftIcon as IconProps)?.variant ?? onColor}
                mode={(leftIcon as IconProps)?.mode}
                noStroke={(leftIcon as IconProps)?.noStroke}
                {...(typeof leftIcon === 'object' ? (leftIconRest as IconProps) : {})}
                name={back ? 'chevron-left' : ((leftIcon as IconProps)?.name ?? leftIcon)}
              />
            </Pressable>
          )}

          {leftElement && isLeftElement && leftElement}
        </Item>
        {/* Left Side */}

        {/* Middle: with larger text a title or subtitle that fits here at the normal size
            shrinks instead of ending in "..." (FittingLabel); a title object's props still win. */}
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
            <FittingLabel
              testID='header-title-test-id'
              accessibilityRole='header'
              textCenter
              fontSize='lg'
              fontFamily='bold'
              justifyContentCenter
              variant={onColor}
              numberOfLines={1}
              {...(typeof title === 'object' ? {...title} : null)}>
              {typeof title === 'string' ? title : title.text}
            </FittingLabel>
          )}
          {!logo && subTitle && (
            <FittingLabel
              testID='header-subtitle-test-id'
              textCenter
              fontSize='md'
              justifyContentCenter
              fontFamily='bold'
              variant={onColor}
              numberOfLines={1}
              {...(typeof subTitle === 'object' ? {...subTitle} : null)}>
              {typeof subTitle === 'string' ? subTitle : subTitle.text}
            </FittingLabel>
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
          {rightIcon && (
            <Pressable
              {...(typeof rightIcon === 'object' ? {...rightIcon} : null)}
              testID='header-right-pressable-test-id'
              accessibilityRole={
                rightIcon?.accessibilityRole ?? (isRightPressable ? 'button' : undefined)
              }
              accessibilityLabel={rightIconLabel}
              height={height}
              minWidth={height}
              alignItemsFlexStart={!rightIcon?.alignItemsCenter}
              alignItemsCenter={!!rightIcon?.alignItemsCenter}
              backgroundColor={rightIcon?.backgroundColor}
              borderRadius={rightIcon?.rounded ? height : rightIcon?.borderRadius}
              justifyContentCenter
              alignItemsFlexEnd
              onPress={(event) => !!rightIcon?.onPress && rightIcon?.onPress(event)}>
              {!rightElement && !isRightElement && (
                <Icon
                  testID='header-right-icon-test-id'
                  width={24}
                  height={24}
                  strokeWidth={back ? 2 : rightIcon?.strokeWidth}
                  variant={(rightIcon as IconProps)?.variant ?? onColor}
                  mode={(rightIcon as IconProps)?.mode}
                  noStroke={(rightIcon as IconProps)?.noStroke}
                  {...(typeof rightIcon === 'object' ? (rightIconRest as IconProps) : {})}
                  name={(rightIcon as IconProps)?.name ?? rightIcon}
                />
              )}
            </Pressable>
          )}

          {rightElement && isRightElement && rightElement}
        </Item>
        {/* Right Side */}
      </Item>

      {children}
    </Content>
  )
}
