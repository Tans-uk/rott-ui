/* eslint-disable react-native/no-inline-styles */
import React, {type FC} from 'react'

import {ScrollView, type GestureResponderEvent, type LayoutChangeEvent} from 'react-native'

import {useSafeArea} from '../../../hooks'
import {Pressable} from '../../Pressable'
import {type ModalProps} from '../models'

interface ModalContainerProps extends Omit<ModalProps, 'height'> {
  onPress?: (event: GestureResponderEvent) => void
  /** Top corner radius, already resolved (0 for fullScreen, which is square). */
  radius: number
  height?: number
  /**
   * Set for a sheet sized to its content (`height: 'auto'`): no fixed height, at most this tall,
   * and the content scrolls once it reaches it.
   */
  maxHeight?: number
  onLayout?: (event: LayoutChangeEvent) => void
}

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

  return (
    <Pressable
      onPress={onPress}
      height={height}
      backgroundColor={backgroundColor}
      borderTopStartRadius={radius}
      borderTopEndRadius={radius}
      // Pressable's style builder never applies the radius props, so put them in its style. The
      // content cap is a real device height, so it bypasses the builder's normalisation too.
      style={{
        borderTopStartRadius: radius,
        borderTopEndRadius: radius,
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
    </Pressable>
  )
}
