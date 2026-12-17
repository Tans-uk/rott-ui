import {StyleSheet} from 'react-native'

import {themeConfig} from '../../../providers'
import {commonUiStyleProperties} from '../../../utils'
import {colorFromVariant} from '../../../utils/colorFromVariant'

export const ContainerStyles = ({flex, noPadding, ...props}: any) =>
  StyleSheet.create({
    defaultContainerStyle: {
      ...commonUiStyleProperties(props),
      flex: flex ?? 1,
      paddingHorizontal: noPadding ? 0 : props.paddingHorizontal,

      // A theme colour name resolves to its colour; a literal colour passes through.
      backgroundColor:
        props?.backgroundColor !== undefined
          ? colorFromVariant(props.backgroundColor)
          : themeConfig.colors['grey-800'],
    } as any,

    scrollView: {
      flex: 1,
      backgroundColor:
        props.backgroundColor !== undefined ? colorFromVariant(props.backgroundColor) : undefined,
    },
  })
