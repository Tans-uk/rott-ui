import {StyleSheet, type ViewStyle} from 'react-native'

import {commonUiStyleProperties, display} from '../../../utils'

const pickLayoutStyle = (props?: any) => {
  const {gap, alignItems, justifyContent} = commonUiStyleProperties(props) as any

  return {
    ...(gap !== undefined && {gap}),
    ...(alignItems !== undefined && {alignItems}),
    ...(justifyContent !== undefined && {justifyContent}),
    flexDirection: props?.row ? 'row' : 'column',
  } as Pick<ViewStyle, 'gap' | 'alignItems' | 'justifyContent'> & {
    flexDirection: 'row' | 'column'
  }
}

export const ContentStyles = (props?: any) => ({
  layoutStyle: pickLayoutStyle(props),
  ...StyleSheet.create({
    defaultContentStyle: {
      ...commonUiStyleProperties(props),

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
})
