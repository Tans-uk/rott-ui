import React, {type FC} from 'react'

import {
  ImageBackground as RNImageBackground,
  StyleSheet,
  type ImageBackgroundProps as RNImageBackgroundProps,
} from 'react-native'

import {ImageBackgroundStyles} from '../styles'

interface ImageBackgroundProps extends RNImageBackgroundProps {
  /** @deprecated Has no effect and will be removed in a future release. */
  disableSafeAreaView?: boolean
  opacity?: number
}

export const ImageBackground: FC<ImageBackgroundProps> = ({source, style, children, ...props}) => {
  return (
    <RNImageBackground
      style={StyleSheet.flatten([ImageBackgroundStyles().defaultImageContainerStyle, style])}
      source={source}
      {...props}>
      {children}
    </RNImageBackground>
  )
}
