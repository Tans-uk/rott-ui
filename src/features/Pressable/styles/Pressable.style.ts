import {StyleSheet} from 'react-native'

import {commonUiStyleProperties} from '../../../utils'

export const PressableStyles = (props: any) =>
  StyleSheet.create({
    defaultPressableStyle: {
      // borderRadius and the corner radii are only read when asked for, as Item does.
      ...commonUiStyleProperties({...props, includeBorderRadius: true}),

      flexDirection: props?.row ? 'row' : 'column',

      flex: props?.flex === 0 ? 0 : 1,
    } as any,
  })
