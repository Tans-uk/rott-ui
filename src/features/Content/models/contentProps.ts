import type {ComponentPropsWithRef, PropsWithChildren} from 'react'

import type {StyleProp, ViewProps, ViewStyle} from 'react-native'

import {type CommonUiProps} from '../../../models'

import type {KeyboardAwareScrollView} from 'react-native-keyboard-controller'

// Keys Content sets itself; they are not accepted (or applied) through scrollViewProps
export type ContentScrollViewOwnedKeys =
  | 'children'
  | 'contentContainerStyle'
  | 'refreshControl'
  | 'enabled'
  | 'extraKeyboardSpace'

export type ContentScrollViewProps = Omit<
  ComponentPropsWithRef<typeof KeyboardAwareScrollView>,
  ContentScrollViewOwnedKeys
>

export interface ContentProps extends PropsWithChildren, CommonUiProps, ViewProps {
  row?: boolean
  noPadding?: boolean
  defaultBackgroundColor?: boolean
  keyboardAvoidingView?: boolean
  keyboardVerticalOffset?: number
  keyboardAvoidingViewContainerPaddingBottom?: number
  scrollEnabled?: boolean
  refreshControl?: any
  contentContainerStyle?: StyleProp<ViewStyle>
  hasBottomMenu?: boolean
  useBottomInset?: boolean
  /** Props for the inner scroll view. Ignored unless `scrollEnabled` or `keyboardAvoidingView` is set. */
  scrollViewProps?: ContentScrollViewProps
}
