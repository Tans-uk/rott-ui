import {StyleSheet} from 'react-native'

import {themeConfig} from '../../../providers'
import {commonUiStyleProperties, display} from '../../../utils'

export const TabStyle = (props?: any) =>
  StyleSheet.create({
    container: {
      // The default width comes first, so a width (or size) given to the Tab wins over it.
      width: display.px(159.5),
      // borderRadius and the corner radii are only read when asked for, as Item does.
      ...(commonUiStyleProperties({...props, includeBorderRadius: true}) as any),

      alignItems: 'center',
      justifyContent: 'center',
    },
    textStyle: {
      // TODO: Add Font Family
      // fontFamily: '',
      fontSize: 14,
      color: props?.isSelected ? themeConfig.colors['grey-900'] : themeConfig.colors['grey-100'],
    },
  })
