import {display, fontSizeNormalizer} from '../../../utils'
import {INPUT_FIELD_PADDING} from './fieldPadding'
import {InputStyleNormalizer} from './inputNormalizer'

export const resolveFontSize = (props?: any) =>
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
