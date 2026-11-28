import {StyleSheet, type ViewStyle} from 'react-native'

import {commonUiStyleProperties, display} from '../../../utils'

const pickLayoutStyle = (common: any, row?: boolean) => {
  const {gap, alignItems, justifyContent, flexWrap} = common

  return {
    ...(gap !== undefined && {gap}),
    ...(alignItems !== undefined && {alignItems}),
    ...(justifyContent !== undefined && {justifyContent}),
    ...(flexWrap !== undefined && {flexWrap}),
    flexDirection: row ? 'row' : 'column',
  } as Pick<ViewStyle, 'gap' | 'alignItems' | 'justifyContent' | 'flexWrap'> & {
    flexDirection: 'row' | 'column'
  }
}

export const ContentStyles = (props?: any) => {
  const common = commonUiStyleProperties(props) as any

  return {
    layoutStyle: pickLayoutStyle(common, props?.row),
    ...StyleSheet.create({
      defaultContentStyle: {
        ...common,

        flexDirection: props?.row ? 'row' : 'column',

        flex: props?.flex,
      } as any,
      scrollViewStyle: {
        paddingBottom: props?.keyboardAvoidingViewContainerPaddingBottom
          ? display.px(props.keyboardAvoidingViewContainerPaddingBottom)
          : 0,
        flexGrow: 1,
      },
    }),
  }
}
