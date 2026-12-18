import type {FlexAlignType} from 'react-native'

import {alignItemsConvert} from './alignItemsConverter'
import {colorFromVariant} from './colorFromVariant'
import display from './display'
import {justifyContentConvert} from './justifyContentConverter'
import {sizeToPercentage} from './sizeToPercentage'

const PERCENTAGE = /^(\d+(\.\d+)?|\.\d+)%$/

/**
 * `'50%'`, `'33.3%'`: the only strings the dimension props accept; they pass through unscaled.
 * Internal: exported for the kit's own components, not from the package entry.
 */
export const isPercentage = (value: unknown): value is `${number}%` =>
  typeof value === 'string' && PERCENTAGE.test(value)

export const commonUiStyleProperties = (props?: any) => {
  const styles: Record<string, any> = {}
  const base = props?.heightNormalizeBased ? 'height' : 'width'

  // Width handling
  if (typeof props?.width === 'number') styles.width = display.normalize(props?.width)
  else if (isPercentage(props?.width)) styles.width = props.width
  else if (props?.size) styles.width = sizeToPercentage(props?.size)

  // Height handling
  if (typeof props?.height === 'number') styles.height = display.normalize(props.height, base)
  else if (isPercentage(props?.height)) styles.height = props.height

  // Max/Min dimensions
  if (typeof props?.maxWidth === 'number') styles.maxWidth = display.normalize(props?.maxWidth)
  else if (isPercentage(props?.maxWidth)) styles.maxWidth = props.maxWidth

  // A numeric height also caps the height, unless a maxHeight is given.
  if (typeof props?.maxHeight === 'number') {
    styles.maxHeight = display.normalize(props.maxHeight, base)
  } else if (isPercentage(props?.maxHeight)) {
    styles.maxHeight = props.maxHeight
  } else if (typeof props?.height === 'number') {
    styles.maxHeight = display.normalize(props.height, base)
  }

  if (typeof props?.minWidth === 'number') styles.minWidth = display.normalize(props?.minWidth)
  else if (isPercentage(props?.minWidth)) styles.minWidth = props.minWidth

  if (typeof props?.minHeight === 'number') {
    styles.minHeight = display.normalize(props.minHeight, base)
  } else if (isPercentage(props?.minHeight)) {
    styles.minHeight = props.minHeight
  }

  // Background color
  if (props?.backgroundColor !== undefined) {
    styles.backgroundColor = colorFromVariant(props.backgroundColor)
  }

  // Border width and color; the color accepts theme color names, like backgroundColor
  if (props?.borderWidth !== undefined) styles.borderWidth = Number(props.borderWidth)

  if (props?.borderColor !== undefined) styles.borderColor = colorFromVariant(props.borderColor)

  // Margins
  if (props?.marginTop !== undefined) {
    styles.marginTop = Number(props?.marginTop)
      ? display.normalize(props?.marginTop, !props.heightNormalizeBased ? 'width' : 'height')
      : props?.marginTop
  }

  if (props?.marginBottom !== undefined) {
    styles.marginBottom = Number(props?.marginBottom)
      ? display.normalize(props?.marginBottom, !props.heightNormalizeBased ? 'width' : 'height')
      : props?.marginBottom
  }

  if (props?.marginLeft !== undefined) {
    styles.marginLeft = Number(props?.marginLeft)
      ? display.normalize(props?.marginLeft, props.heightNormalizeBased ? 'height' : 'width')
      : props?.marginLeft
  }

  if (props?.marginRight !== undefined) {
    styles.marginRight = Number(props?.marginRight)
      ? display.normalize(props?.marginRight, props.heightNormalizeBased ? 'height' : 'width')
      : props?.marginRight
  }

  if (props?.marginVertical !== undefined) {
    styles.marginVertical = Number(props?.marginVertical)
      ? display.normalize(props?.marginVertical, !props.heightNormalizeBased ? 'width' : 'height')
      : props?.marginVertical
  }

  if (props?.marginHorizontal !== undefined) {
    styles.marginHorizontal = Number(props?.marginHorizontal)
      ? display.normalize(props?.marginHorizontal, props.heightNormalizeBased ? 'height' : 'width')
      : props?.marginHorizontal
  }

  // Paddings
  if (props?.paddingTop !== undefined) {
    styles.paddingTop = Number(props?.paddingTop)
      ? display.normalize(props?.paddingTop, !props.heightNormalizeBased ? 'width' : 'height')
      : props?.paddingTop
  }

  if (props?.paddingBottom !== undefined) {
    styles.paddingBottom = Number(props?.paddingBottom)
      ? display.normalize(props?.paddingBottom, !props.heightNormalizeBased ? 'width' : 'height')
      : props?.paddingBottom
  }

  if (props?.paddingLeft !== undefined) {
    styles.paddingLeft = Number(props?.paddingLeft)
      ? display.normalize(props?.paddingLeft, props.heightNormalizeBased ? 'height' : 'width')
      : props?.paddingLeft
  }

  if (props?.paddingRight !== undefined) {
    styles.paddingRight = Number(props?.paddingRight)
      ? display.normalize(props?.paddingRight, props.heightNormalizeBased ? 'height' : 'width')
      : props?.paddingRight
  }

  if (props?.paddingVertical !== undefined) {
    styles.paddingVertical = Number(props?.paddingVertical)
      ? display.normalize(props?.paddingVertical, !props.heightNormalizeBased ? 'width' : 'height')
      : props?.paddingVertical
  }

  if (props?.paddingHorizontal !== undefined) {
    styles.paddingHorizontal = Number(props?.paddingHorizontal)
      ? display.normalize(props?.paddingHorizontal, props.heightNormalizeBased ? 'height' : 'width')
      : props?.paddingHorizontal
  }

  // Position
  // Handle position property based on provided props
  if (props?.position || props?.absolute || props?.relative) {
    if (props?.position) styles.position = props.position
    else if (props?.absolute) styles.position = 'absolute'
    else if (props?.relative) styles.position = 'relative'
  }

  if (props?.zIndex !== undefined) styles.zIndex = props.zIndex

  // Position values
  if (props?.left !== undefined) {
    styles.left = Number(props?.left)
      ? display.normalize(props?.left, props.heightNormalizeBased ? 'height' : 'width')
      : props?.left
  }

  if (props?.right !== undefined) {
    styles.right = Number(props?.right)
      ? display.normalize(props?.right, props.heightNormalizeBased ? 'height' : 'width')
      : props?.right
  }

  if (props?.top !== undefined) {
    styles.top = Number(props?.top)
      ? display.normalize(props?.top, !props.heightNormalizeBased ? 'width' : 'height')
      : props?.top
  }

  if (props?.bottom !== undefined) {
    styles.bottom = Number(props?.bottom)
      ? display.normalize(props?.bottom, !props.heightNormalizeBased ? 'width' : 'height')
      : props?.bottom
  }

  // Flex properties
  if (Number(props?.flexGrow)) styles.flexGrow = props.flexGrow

  if (Number(props?.flexShrink)) styles.flexShrink = props.flexShrink

  if (Number(props?.gap)) styles.gap = props.gap

  // Border radius
  if (props?.includeBorderRadius) {
    if (props?.borderRadius !== undefined) styles.borderRadius = props.borderRadius

    if (props?.borderTopEndRadius !== undefined) {
      styles.borderTopEndRadius = props.borderTopEndRadius
    }

    if (props?.borderTopStartRadius !== undefined) {
      styles.borderTopStartRadius = props.borderTopStartRadius
    }

    if (props?.borderBottomStartRadius !== undefined) {
      styles.borderBottomStartRadius = props.borderBottomStartRadius
    }

    if (props?.borderBottomEndRadius !== undefined) {
      styles.borderBottomEndRadius = props.borderBottomEndRadius
    }
  }

  // Align items
  if (props?.includeAlignItems) {
    const alignItems = alignItemsConvert({
      alignItemsBaseline: props?.alignItemsBaseline,
      alignItemsCenter: props?.alignItemsCenter,
      alignItemsFlexStart: props?.alignItemsFlexStart,
      alignItemsFlexEnd: props?.alignItemsFlexEnd,
      alignItemsStretch: props?.alignItemsStretch,
    }) as FlexAlignType | undefined

    if (alignItems !== undefined) styles.alignItems = alignItems
  }

  // Justify content
  if (props?.includeJustifyContent) {
    const justifyContent = justifyContentConvert({
      justifyContentCenter: props?.justifyContentCenter,
      justifyContentFlexStart: props?.justifyContentFlexStart,
      justifyContentFlexEnd: props?.justifyContentFlexEnd,
      justifyContentSpaceAround: props?.justifyContentSpaceAround,
      justifyContentSpaceBetween: props?.justifyContentSpaceBetween,
      justifyContentSpaceEvenly: props?.justifyContentSpaceEvenly,
    }) as string | undefined

    if (justifyContent !== undefined) styles.justifyContent = justifyContent
  }

  // Letter spacing
  if (props?.includeLatterSpacing && props?.letterSpacing !== undefined) {
    styles.letterSpacing = props.letterSpacing
  }

  // Overflow
  if (props?.overflowHidden) styles.overflow = 'hidden'

  // Flex wrap
  if (props?.flexWrap) styles.flexWrap = props.flexWrap

  // Box shadow
  if (props?.boxShadow !== undefined) styles.boxShadow = props.boxShadow

  if (props?.opacity !== undefined) {
    styles.opacity = typeof props.opacity === 'string' ? parseFloat(props.opacity) : props.opacity
  }

  return styles
}
