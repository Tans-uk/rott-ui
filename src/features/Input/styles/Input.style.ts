import {StyleSheet} from 'react-native'

import {themeConfig} from '../../../providers'
import {commonUiStyleProperties, display, fontSizeNormalizer} from '../../../utils'
import {InputStyleNormalizer} from '../utils'
import {INPUT_FIELD_PADDING} from '../utils/fieldPadding'

const resolveFontSize = (props?: any) =>
  props?.fontSize
    ? fontSizeNormalizer(props.fontSize)
    : fontSizeNormalizer(InputStyleNormalizer({size: props?.size}).placeholderSize)

/**
 * Measurements of a multiline field, in real (already normalized) pixels.
 * `fontScale` is the effective scale: 1 when font scaling is off, capped by the multiplier.
 */
export const multilineMetrics = (props?: any) => {
  const lineHeight = Math.round(Number(resolveFontSize(props)) * 1.4)
  const paddingVertical = display.normalize(INPUT_FIELD_PADDING)
  const fontScale = props?.fontScale ?? 1
  const rows = props?.rows ?? 1

  return {
    lineHeight,
    paddingVertical,
    minHeight: Math.max(
      InputStyleNormalizer({size: props?.size}).height,
      rows * lineHeight * fontScale + 2 * paddingVertical
    ),
    // Vertical centre of the first text line, measured from the top of the field.
    firstLineCenter: paddingVertical + (lineHeight * fontScale) / 2,
  }
}

export const InputStyles = (props?: any) => {
  const textStyle = {
    ...commonUiStyleProperties(props),

    width: '100%',
    height: InputStyleNormalizer({size: props?.size}).height,
    fontSize: resolveFontSize(props),
    color: props?.theme === 'light' ? themeConfig.colors['grey-900'] : themeConfig.colors.white,

    // TODO: revisit once the Android issue is fixed.
    letterSpacing: props?.letterSpacing ?? 0.5,
    fontFamily: 'Markpro-Medium',
  } as any

  if (props?.multiline) {
    const {lineHeight, paddingVertical, minHeight} = multilineMetrics(props)
    const {height: _fixedHeight, ...flexibleStyle} = textStyle

    return StyleSheet.create({
      textInputContainer: {
        opacity: props?.disabled ? 0.3 : 1,
      },
      defaultTextInputStyle: {
        ...flexibleStyle,
        lineHeight,
        paddingVertical,
        // maxHeight wins over the minimum when it is smaller.
        minHeight: Math.min(minHeight, flexibleStyle.maxHeight ?? minHeight),
        textAlignVertical: props?.textAlignVertical ?? 'top',
      },
    })
  }

  return StyleSheet.create({
    textInputContainer: {
      opacity: props?.disabled ? 0.3 : 1,
    },
    defaultTextInputStyle: textStyle,
  })
}
