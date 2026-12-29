/* eslint-disable react-native/no-inline-styles */
import React, {type FC, type ReactNode} from 'react'

import {
  ScrollView,
  StyleSheet,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type ViewStyle,
} from 'react-native'

import {useSafeArea} from '../../../hooks'
import type {CommonUiProps} from '../../../models'
import {Pressable} from '../../Pressable'
import {PressableStyles} from '../../Pressable/styles'
import {type ModalProps} from '../models'

interface ModalContainerProps extends Omit<ModalProps, 'height'> {
  onPress?: (event: GestureResponderEvent) => void
  /** Top corner radius, already resolved (0 for fullScreen, which is square). */
  radius: number
  /**
   * The card's height in real pixels, not reference units: it goes into `style`, which the kit's
   * `height` prop (a reference unit, scaled again) would not.
   */
  height?: number
  /**
   * Set for a sheet sized to its content (`height: 'auto'`): no fixed height, at most this tall,
   * and the content scrolls once it reaches it.
   */
  maxHeight?: number
  onLayout?: (event: LayoutChangeEvent) => void
}

/** All that the card is given, so that a plain one cannot leave out a prop without a type error. */
interface CardProps extends Pick<
  CommonUiProps,
  | 'backgroundColor'
  | 'borderTopStartRadius'
  | 'borderTopEndRadius'
  | 'justifyContentCenter'
  | 'alignItemsCenter'
  | 'marginBottom'
> {
  accessible: boolean
  onPress?: (event: GestureResponderEvent) => void
  onLayout?: (event: LayoutChangeEvent) => void
  style: ViewStyle
  children: ReactNode
}

/**
 * What Pressable draws, but it takes no touch. A Pressable takes every one on what is not pressable
 * itself, and React Native scrolls nothing inside of the view that has taken the touch: not at all
 * on iOS, only at the first drag on Android.
 */
const PlainCard: FC<CardProps> = ({accessible, onLayout, style, children, ...look}) => (
  <View
    testID='pressable-test-id'
    accessible={accessible}
    onLayout={onLayout}
    // Also without a background it is there, so that a touch on it does not reach the scrim.
    collapsable={false}
    style={StyleSheet.flatten([
      PressableStyles({includeAlignItems: true, includeJustifyContent: true, ...look})
        .defaultPressableStyle,
      style,
    ])}>
    {children}
  </View>
)

export const ModalContentContainer: FC<ModalContainerProps> = ({
  height,
  backgroundColor,
  fullScreen,
  radius,
  justifyContentCenter,
  alignItemsCenter,
  modalContainerMarginBottom,
  onPress,
  maxHeight,
  onLayout,
  children,
}) => {
  const {bottom} = useSafeArea()
  const fitsContent = maxHeight !== undefined
  const Card: FC<CardProps> = onPress ? Pressable : PlainCard

  return (
    <Card
      // Only groups the content: as an accessibility element it would be read as one, and the
      // controls in it could not be reached with a screen reader.
      accessible={false}
      onPress={onPress}
      backgroundColor={backgroundColor}
      borderTopStartRadius={radius}
      borderTopEndRadius={radius}
      // Pressable's style builder never applies the radius props, so put them in its style. The
      // fixed height and the content cap are real device heights, so they bypass the builder's
      // normalisation too. A fixed height also caps itself, as a numeric height prop does.
      style={{
        borderTopStartRadius: radius,
        borderTopEndRadius: radius,
        ...(height !== undefined ? {height, maxHeight: height} : undefined),
        ...(fitsContent ? {maxHeight} : undefined),
      }}
      {...(onLayout ? {onLayout} : undefined)}
      justifyContentCenter={justifyContentCenter}
      alignItemsCenter={alignItemsCenter}
      marginBottom={modalContainerMarginBottom}>
      <ScrollView
        keyboardShouldPersistTaps='handled'
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        scrollEnabled={fitsContent}
        contentContainerStyle={{
          // A content container that flexes would take the sheet's height instead of giving it.
          ...(fitsContent ? undefined : {flex: fullScreen ? 0 : 1}),
          paddingBottom: bottom,
          justifyContent: justifyContentCenter ? 'center' : undefined,
          alignItems: alignItemsCenter ? 'center' : undefined,
        }}>
        {children}
      </ScrollView>
    </Card>
  )
}
