import {StyleSheet} from 'react-native'

import {commonUiStyleProperties} from '../../../utils'
import {colorFromVariant, themeColorOrDefault} from '../../../utils/colorFromVariant'

export const ContainerStyles = ({flex, noPadding, center, ...props}: any) =>
  StyleSheet.create({
    defaultContainerStyle: {
      // `center` centres the children both ways; an alignment prop given with it wins.
      ...(center ? {alignItems: 'center', justifyContent: 'center'} : null),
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
