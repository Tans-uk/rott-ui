import {StyleSheet} from 'react-native'

import {commonUiStyleProperties} from '../../../utils'
import {colorFromVariant, themeColorOrDefault} from '../../../utils/colorFromVariant'

export const ContainerStyles = ({flex, noPadding, ...props}: any) =>
  StyleSheet.create({
    defaultContainerStyle: {
      ...commonUiStyleProperties(props),
      flex: flex ?? 1,
      paddingHorizontal: noPadding ? 0 : props.paddingHorizontal,

      // A theme colour name resolves to its colour; a literal colour passes through. None (or
      // null, from JavaScript) gives grey-800, the library's own when the app palette lacks it.
      backgroundColor:
        props?.backgroundColor != null
          ? colorFromVariant(props.backgroundColor)
          : themeColorOrDefault('grey-800'),
    } as any,

    scrollView: {
      flex: 1,
      backgroundColor:
        props.backgroundColor != null ? colorFromVariant(props.backgroundColor) : undefined,
    },
  })
