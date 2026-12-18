import {StyleSheet} from 'react-native'

import {commonUiStyleProperties} from '../../../utils'

export const ImageBackgroundStyles = (props?: {opacity?: number}) =>
  StyleSheet.create({
    defaultImageContainerStyle: {
      flex: 1,
      // The opacity fades the picture and the children together.
      ...commonUiStyleProperties({opacity: props?.opacity}),
    },
  })
