import {StyleSheet} from 'react-native'

import {themeConfig} from '../../../providers'
import {colorFromVariant, commonUiStyleProperties, display} from '../../../utils'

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
      // Without a variant the colour is looked up as it always was, so the default output is unchanged.
      color: props?.isSelected
        ? props?.selectedTitleVariant
          ? colorFromVariant(props.selectedTitleVariant)
          : themeConfig.colors['grey-900']
        : props?.titleVariant
          ? colorFromVariant(props.titleVariant)
          : themeConfig.colors['grey-100'],
    },
  })
