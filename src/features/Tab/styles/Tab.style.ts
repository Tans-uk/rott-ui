import {StyleSheet} from 'react-native'

import {themeConfig} from '../../../providers'
import {commonUiStyleProperties, display} from '../../../utils'

export const TabStyle = (props?: any) =>
  StyleSheet.create({
    container: {
      // borderRadius and the corner radii are only read when asked for, as Item does.
      ...(commonUiStyleProperties({...props, includeBorderRadius: true}) as any),

      width: display.px(159.5),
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
