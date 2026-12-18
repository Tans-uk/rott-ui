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
  /** Fades the picture and the children together, from 0 to 1. A `style` opacity wins. */
  opacity?: number
}

export const ImageBackground: FC<ImageBackgroundProps> = ({
  source,
  style,
  children,
  opacity,
  ...props
}) => {
  return (
    <RNImageBackground
      style={StyleSheet.flatten([
        ImageBackgroundStyles({opacity}).defaultImageContainerStyle,
        style,
      ])}
      source={source}
      {...props}>
      {children}
    </RNImageBackground>
  )
}
