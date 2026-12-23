/* eslint-disable react-native/no-inline-styles */
import React, {isValidElement, memo, useContext, type FC} from 'react'

import type {AccessibilityProps} from 'react-native'

import {useRottContext} from '../../../hooks/useRottContext'
import {themeConfig} from '../../../providers'
import {barTextLimit, colorFromVariant} from '../../../utils'
import {rowIconActions} from '../../../utils/rowIconActions'
import {warnUnnamedIcon} from '../../../utils/warnUnnamedIcon'
import {Badge} from '../../Badge'
import {Icon, type IconProps} from '../../Icon'
import {CheckBoxInput} from '../../Input'
import {Item} from '../../Item'
import {Label, type LabelProps} from '../../Label'
import {Pressable} from '../../Pressable'
import {CommonItemGroupContext} from '../contexts'
import type {CommonItemProps} from '../models'
import {CommonItemContainer} from './CommonItemContainer'

/** The row is the control. The empty label tells the box that its missing name is meant. */
const HIDDEN_CHECK_BOX: AccessibilityProps = {
  accessible: false,
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
  accessibilityLabel: '',
}

/**
 *  Common Item Component
 * @param width - Item width
 * @param height - Item height
 * @param backgroundColor - Item Arka Plan Rengi varsayilan degeri `green-vogue`
 *
 * @param leftIcon - Solda renderlanacak icon, iconProps objesi alabilir, string olabilir veya react elementi alabilir
 * @param rightIcon - Icon rendered on the right; accepts an iconProps object, a string, or a React element
 *
 * @param title - Title **Required**
 * @param subTitle - Subtitle
 * @param description - Description
 *
 * @param showSelected - Whether the selected state is shown
 * @param selectedPosition - Where the selected indicator sits
 * @param selected - Whether the item is selected
 * @param badge - One badge or a list of badges (BadgeProps)
 * @param badgePosition - Badges below the text or on the right, before the trailing text (default `below`)
 * @param trailingText - Text on the right; accepts a string or a LabelProps object
 * @param showChevron - Shows a chevron in the right slot unless `rightIcon` is set (default `false`)
 * @param onPress - Called when the item is pressed
 *
 * @returns Standart List Item Renderlar
 */
export const CommonItem: FC<CommonItemProps> = memo(
  ({
    testID,
    width,
    height,
    flex,
    backgroundColor,

    leftIcon,
    rightIcon: rightIconProp,

    badge,
    badgePosition = 'below',
    trailingText,
    showChevron = false,

    title,
    subTitle,
    description,

    selectedPosition,
    selectedIconType = 'radio',
    selected = false,
    showSelected = false,
    selectionDisabled,

    paddingVertical,
    paddingHorizontal,

    onPress,
    value,
    ...props
  }) => {
    // Re-renders on a config change (e.g. the reference device); memo would otherwise keep old sizes.
    useRottContext()
    const inGroup = useContext(CommonItemGroupContext)
    const badges = (badge === undefined ? [] : Array.isArray(badge) ? badge : [badge]).map(
      (item, index) => ({key: `${index}-${item.label}`, props: item})
    )
    const useChevron =
      showChevron && !rightIconProp && !(showSelected && selectedPosition === 'right')
    const trailingContent =
      typeof trailingText === 'string'
        ? trailingText
        : ((trailingText as LabelProps | undefined)?.text ??
          (trailingText as LabelProps | undefined)?.children)
    const hasTrailingText = !!trailingContent
    const showRightBadges = badgePosition === 'right' && badges.length > 0
    const titleValue = (typeof title === 'number' ? String(title) : title) as typeof title
    const rightIcon = useChevron
      ? ({name: 'chevron-right', variant: 'neutral-alpha-400'} as IconProps)
      : rightIconProp

    // An icon whose place a selection mark takes is not drawn, so it is not offered either.
    const drawnLeftIcon = selectedPosition !== 'left' ? (leftIcon as IconProps) : undefined
    const drawnRightIcon =
      selectedPosition !== 'right' && !showSelected ? (rightIcon as IconProps) : undefined
    warnUnnamedIcon('CommonItem', 'leftIcon', drawnLeftIcon)
    warnUnnamedIcon('CommonItem', 'rightIcon', drawnRightIcon)

    // Rows keep their natural height: the root pressable is inflexible (flex 0, basis auto)
    // and only grows into space its container is given, and the content row grows the same
    // way. A flex: 1 (basis 0) box inside a content-sized parent collapses to zero in Yoga.
    // `flex` sizes the outer container, so flex={1} fills a fixed-height or row parent.
    return (
      <CommonItemContainer width={width} height={height} flex={flex}>
        <Pressable
          testID={testID}
          backgroundColor={colorFromVariant(
            backgroundColor ?? (inGroup ? 'transparent' : 'grey-200')
          )}
          disabled={selectionDisabled}
          onPress={() => !!onPress && onPress(value)}
          overflowHidden
          paddingVertical={paddingVertical ?? 16}
          paddingHorizontal={paddingHorizontal ?? 16}
          width={width}
          height={height}
          flex={0}
          flexGrow={1}
          {...props}
          {...rowIconActions({
            ...(props as AccessibilityProps),
            leftIcon: drawnLeftIcon?.disabled ? undefined : drawnLeftIcon,
            rightIcon: drawnRightIcon,
            disabled: selectionDisabled,
          })}>
          <CommonItemGroupContext.Provider value={false}>
            <Item row alignItemsCenter justifyContentCenter flexGrow={1}>
              {showSelected &&
                selectedPosition === 'left' &&
                selectedIconType === 'radio' &&
                !leftIcon && (
                  <Item
                    width={24}
                    height={24}
                    marginRight={8}
                    borderRadius={24}
                    borderWidth={2}
                    borderColor={
                      selected ? themeConfig.colors.primary : themeConfig.colors['grey-200']
                    }
                    justifyContentCenter
                    alignItemsCenter>
                    {(selected || selectionDisabled) && (
                      <Item
                        width={selected ? 16 : 24}
                        height={selected ? 16 : 24}
                        borderRadius={13}
                        backgroundColor={
                          selected ? themeConfig.colors.primary : themeConfig.colors['grey-200']
                        }
                        style={{
                          shadowColor: selected
                            ? themeConfig.colors['neutral-blue-soft']
                            : themeConfig.colors['grey-200'],
                          shadowOffset: {
                            width: 0,
                            height: 0,
                          },
                          shadowOpacity: selected ? 1 : 0,
                          shadowRadius: 1,
                          borderWidth: 2,
                          borderColor: selected
                            ? themeConfig.colors['neutral-blue-soft']
                            : themeConfig.colors['grey-200'],
                        }}
                      />
                    )}
                  </Item>
                )}

              {/* Left Checkbox / Element */}
              {showSelected &&
                selectedPosition === 'left' &&
                selectedIconType === 'check' &&
                !leftIcon && (
                  <CheckBoxInput
                    {...HIDDEN_CHECK_BOX}
                    name='checkBox'
                    variant='primary'
                    width={24}
                    marginRight={8}
                    checked={selected}
                    disabled={selectionDisabled}
                    onCheckChange={() => !!onPress && onPress!(value)}
                  />
                )}
              {/* Left Checkbox / Element */}

              {/* Left Icon / Element */}
              {selectedPosition !== 'left' && leftIcon && (
                <Pressable
                  testID='left-icon-test-id'
                  flex={0}
                  marginRight={8}
                  disabled={selectionDisabled}
                  onPress={(event) => {
                    !!(leftIcon as IconProps)?.onPress && (leftIcon as IconProps)?.onPress?.(event)

                    !!onPress && !(leftIcon as IconProps)?.onPress && onPress(value)
                  }}
                  {...(typeof leftIcon === 'object' ? {...leftIcon} : null)}
                  key={undefined}>
                  {isValidElement(leftIcon) && <>{leftIcon}</>}
                  {!isValidElement(leftIcon) && (
                    <Item width={24} height={24}>
                      <Icon
                        width={24}
                        height={24}
                        variant={(leftIcon as IconProps)?.variant ?? 'grey-900'}
                        mode={(leftIcon as IconProps)?.mode}
                        noStroke={(leftIcon as IconProps)?.noStroke}
                        {...(typeof leftIcon === 'object' ? (leftIcon as IconProps) : {})}
                        name={(leftIcon as IconProps)?.name ?? leftIcon}
                      />
                    </Item>
                  )}
                </Pressable>
              )}
              {/* Left Icon / Element */}

              {/* Middle Section / Title, Subtitle, Description */}
              <Item flex={1}>
                {(isValidElement(titleValue) || Array.isArray(titleValue)) && <>{titleValue}</>}
                {!isValidElement(titleValue) && !Array.isArray(titleValue) && (
                  <>
                    {(((titleValue as LabelProps)?.text &&
                      (titleValue as LabelProps)?.text !== '') ||
                      (typeof titleValue === 'string' && titleValue !== '')) && (
                      <Label
                        testID='title-test-id'
                        variant={(titleValue as LabelProps)?.variant ?? 'grey-900'}
                        fontSize={(titleValue as LabelProps)?.fontSize ?? 'lg'}
                        fontFamily={(titleValue as LabelProps)?.fontFamily}
                        fontWeight={(titleValue as LabelProps)?.fontWeight ?? 600}
                        size={(titleValue as LabelProps)?.size ?? 'full'}
                        {...(typeof titleValue === 'object'
                          ? {...(titleValue as LabelProps)}
                          : null)}>
                        {typeof titleValue === 'string'
                          ? titleValue
                          : (titleValue as LabelProps)?.text}
                      </Label>
                    )}

                    {(typeof titleValue === 'string'
                      ? titleValue === ''
                      : !(titleValue as LabelProps)?.text) && (
                      <Item
                        skeletonTestID='title-skeleton-test-id'
                        height={16}
                        skeletonShow
                        skeletonNoAnimation
                        skeletonStyle={{
                          width: 223,
                          height: 16,
                        }}
                      />
                    )}
                  </>
                )}

                {subTitle && (
                  <>
                    {isValidElement(subTitle) && <>{subTitle}</>}
                    {!isValidElement(subTitle) && (
                      <>
                        {(((subTitle as LabelProps)?.text &&
                          (subTitle as LabelProps)?.text !== '') ||
                          (typeof subTitle === 'string' && subTitle !== '')) && (
                          <Label
                            testID='subtitle-test-id'
                            variant={(subTitle as LabelProps)?.variant ?? 'grey-900'}
                            fontSize={(subTitle as LabelProps)?.fontSize ?? 'md'}
                            fontFamily={(subTitle as LabelProps)?.fontFamily ?? 'medium'}
                            fontWeight={(subTitle as LabelProps)?.fontWeight ?? 600}
                            marginTop={(subTitle as LabelProps)?.marginTop ?? 8}
                            {...(typeof subTitle === 'object' ? {...subTitle} : null)}>
                            {typeof subTitle === 'string'
                              ? subTitle
                              : (subTitle as LabelProps)?.text}
                          </Label>
                        )}

                        {typeof subTitle === 'object' && !(subTitle as LabelProps)?.text && (
                          <Item
                            skeletonTestID='subtitle-skeleton-test-id'
                            marginTop={8}
                            height={16}
                            skeletonShow
                            skeletonNoAnimation
                            skeletonStyle={{
                              width: 160,
                              height: 16,
                            }}
                          />
                        )}
                      </>
                    )}
                  </>
                )}
                {description && (
                  <Item>
                    {isValidElement(description) && <>{description}</>}
                    {!isValidElement(description) && (
                      <Label
                        testID='description-test-id'
                        variant={(description as LabelProps)?.variant ?? 'grey-900'}
                        fontSize={(description as LabelProps)?.fontSize ?? 'md'}
                        fontFamily={(description as LabelProps)?.fontFamily ?? 'medium'}
                        fontWeight={(description as LabelProps)?.fontWeight ?? 600}
                        marginTop={(description as LabelProps)?.marginTop ?? 8}
                        {...(typeof description === 'object' ? {...description} : null)}>
                        {typeof description === 'string'
                          ? description
                          : (description as LabelProps)?.text}
                      </Label>
                    )}
                  </Item>
                )}
                {badgePosition === 'below' && badges.length > 0 && (
                  <Item testID='badges-below-test-id' row flexWrap='wrap' gap={4} marginTop={8}>
                    {badges.map(({key, props: badgeProps}) => (
                      <Badge key={key} {...badgeProps} />
                    ))}
                  </Item>
                )}
              </Item>
              {/* Middle Section / Title, Subtitle, Description */}

              {/* Right Badges / Trailing Text */}
              {(showRightBadges || hasTrailingText) && (
                <Item
                  testID='trailing-container-test-id'
                  row
                  alignItemsCenter
                  flexShrink={1}
                  marginLeft={8}
                  style={{maxWidth: '50%'}}>
                  {showRightBadges && (
                    <Item
                      testID='badges-right-test-id'
                      row
                      alignItemsCenter
                      flexWrap='wrap'
                      flexShrink={1}
                      gap={4}>
                      {badges.map(({key, props: badgeProps}) => (
                        <Badge key={key} {...badgeProps} />
                      ))}
                    </Item>
                  )}
                  {hasTrailingText && (
                    <Label
                      testID='trailing-text-test-id'
                      variant={(trailingText as LabelProps)?.variant ?? 'grey-900'}
                      fontSize={(trailingText as LabelProps)?.fontSize ?? 'md'}
                      fontWeight={(trailingText as LabelProps)?.fontWeight ?? 600}
                      numberOfLines={1}
                      maxFontSizeMultiplier={barTextLimit()}
                      flexShrink={1}
                      marginLeft={showRightBadges ? 8 : undefined}
                      {...(typeof trailingText === 'object' ? {...trailingText} : null)}>
                      {trailingContent}
                    </Label>
                  )}
                </Item>
              )}
              {/* Right Badges / Trailing Text */}

              {/* Right Icon / Element */}
              {selectedPosition !== 'right' && rightIcon && (
                <Pressable
                  testID='right-icon-test-id'
                  flex={0}
                  marginLeft={(rightIcon as IconProps)?.marginLeft ?? 16}
                  {...(typeof rightIcon === 'object' ? {...rightIcon} : null)}
                  key={undefined}
                  disabled={selectionDisabled}
                  onPress={(event) => {
                    !!(rightIcon as IconProps)?.onPress &&
                      (rightIcon as IconProps)?.onPress?.(event)

                    !!onPress && !(rightIcon as IconProps)?.onPress && onPress(value)
                  }}>
                  {(!showSelected || useChevron) && isValidElement(rightIcon) && <>{rightIcon}</>}
                  {(!showSelected || useChevron) && !isValidElement(rightIcon) && (
                    <Item width={24} height={24}>
                      <Icon
                        width={24}
                        height={24}
                        variant={(rightIcon as IconProps).variant ?? 'grey-900'}
                        mode={(rightIcon as IconProps).mode}
                        noStroke={(rightIcon as IconProps).noStroke}
                        {...(typeof rightIcon === 'object' ? (rightIcon as IconProps) : {})}
                        {...(useChevron ? {width: 20, height: 20} : null)}
                        name={(rightIcon as IconProps).name ?? rightIcon}
                      />
                    </Item>
                  )}
                </Pressable>
              )}
              {/* Right Icon / Element */}

              {/* Right Radio / Element */}
              {showSelected &&
                selectedPosition === 'right' &&
                selectedIconType === 'radio' &&
                !rightIcon && (
                  <Item
                    width={24}
                    height={24}
                    marginLeft={8}
                    borderRadius={24}
                    borderWidth={2}
                    borderColor={
                      selected ? themeConfig.colors.primary : themeConfig.colors['grey-200']
                    }
                    justifyContentCenter
                    alignItemsCenter>
                    {(selected || selectionDisabled) && (
                      <Item
                        width={selected ? 16 : 24}
                        height={selected ? 16 : 24}
                        borderRadius={13}
                        backgroundColor={
                          selected ? themeConfig.colors.primary : themeConfig.colors['grey-200']
                        }
                        style={{
                          shadowColor: selected
                            ? themeConfig.colors['neutral-blue-soft']
                            : themeConfig.colors['grey-200'],
                          shadowOffset: {
                            width: 0,
                            height: 0,
                          },
                          shadowOpacity: selected ? 1 : 0,
                          shadowRadius: 1,
                          borderWidth: 2,
                          borderColor: selected
                            ? themeConfig.colors['neutral-blue-soft']
                            : themeConfig.colors['grey-200'],
                        }}
                      />
                    )}
                  </Item>
                )}
              {/* Right Radio / Element */}

              {/* Right Checkbox / Element */}
              {showSelected &&
                selectedPosition === 'right' &&
                selectedIconType === 'check' &&
                !rightIcon && (
                  <CheckBoxInput
                    {...HIDDEN_CHECK_BOX}
                    name='checkBox'
                    variant='primary'
                    width={24}
                    marginLeft={8}
                    checked={selected}
                    disabled={selectionDisabled}
                    onCheckChange={() => !!onPress && onPress(value)}
                  />
                )}
              {/* Right Checkbox / Element */}
            </Item>
          </CommonItemGroupContext.Provider>
        </Pressable>
      </CommonItemContainer>
    )
  }
)
