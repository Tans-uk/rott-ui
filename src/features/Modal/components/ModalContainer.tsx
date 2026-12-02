/* eslint-disable react-native/no-inline-styles */
import React, {type FC} from 'react'

import {ScrollView, type GestureResponderEvent} from 'react-native'

import {useSafeArea} from '../../../hooks'
import {Pressable} from '../../Pressable'
import {type ModalProps} from '../models'

interface ModalContainerProps extends ModalProps {
  onPress?: (event: GestureResponderEvent) => void
  /** Top corner radius, already resolved (0 for fullScreen, which is square). */
  radius: number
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
  children,
}) => {
  const {bottom} = useSafeArea()

  return (
    <Pressable
      onPress={onPress}
      height={height}
      backgroundColor={backgroundColor}
      borderTopStartRadius={radius}
      borderTopEndRadius={radius}
      // Pressable's style builder never applies the radius props, so put them in its style
      style={{borderTopStartRadius: radius, borderTopEndRadius: radius}}
      justifyContentCenter={justifyContentCenter}
      alignItemsCenter={alignItemsCenter}
      marginBottom={modalContainerMarginBottom}>
      <ScrollView
        keyboardShouldPersistTaps='handled'
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        contentContainerStyle={{
          flex: fullScreen ? 0 : 1,
          paddingBottom: bottom,
          justifyContent: justifyContentCenter ? 'center' : undefined,
          alignItems: alignItemsCenter ? 'center' : undefined,
        }}>
        {children}
      </ScrollView>
    </Pressable>
  )
}
