import {StyleSheet} from 'react-native'

import {themeConfig} from '../../../providers'
import {commonUiStyleProperties} from '../../../utils'
import {resolveFontFamily} from '../../../utils/resolveFontFamily'
import {InputStyleNormalizer} from '../utils'
import {multilineMetrics, resolveFontSize} from '../utils/multilineMetrics'

export const InputStyles = (props?: any) => {
  const textStyle = {
    ...commonUiStyleProperties(props),

    width: '100%',
    height: InputStyleNormalizer({size: props?.size}).height,
    fontSize: resolveFontSize(props),
    color: props?.theme === 'light' ? themeConfig.colors['grey-900'] : themeConfig.colors.white,

    // TODO: revisit once the Android issue is fixed.
    letterSpacing: props?.letterSpacing ?? 0.5,
    fontFamily: resolveFontFamily('Markpro-Medium'),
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
        minHeight: Math.min(
          minHeight,
          typeof flexibleStyle.maxHeight === 'number' ? flexibleStyle.maxHeight : minHeight
        ),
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
