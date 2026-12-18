import React, {type FC, type PropsWithChildren} from 'react'

import {ScrollView, StyleSheet, View, type ViewProps} from 'react-native'

import {useSafeArea} from '../../../hooks'
import {type CommonUiProps, type Variant} from '../../../models'
import {themeConfig} from '../../../providers'
import {textcolorFromVariant, themeColorOrDefault} from '../../../utils/colorFromVariant'
import {Pressable} from '../../Pressable'
import {ContainerStyles} from '../styles'

import {SystemBars} from 'react-native-edge-to-edge'

interface ContainerProps extends ViewProps, CommonUiProps, PropsWithChildren {
  /** Centres the children both ways. */
  center?: boolean
  /**
   * Sets `paddingHorizontal` to 0, also over one you pass. A Container has no padding of its own,
   * so without `paddingHorizontal` this changes nothing.
   */
  noPadding?: boolean
  showStatusBar?: boolean
  closeOnClick?: boolean
  /** Leaves out the space for the top safe area. */
  disableSafeAreaView?: boolean
  /** @deprecated Has no effect and will be removed in a future release. */
  isModalScreen?: boolean
  /** @deprecated Has no effect and will be removed in a future release. Use `disableSafeAreaView` to remove the top inset. */
  fullScreen?: boolean
}

/**
 * The status bar icons for a background: light where the theme puts white text on that colour
 * (the default `grey-800` included), dark elsewhere. A literal colour, and `transparent`, whose
 * surface is unknown, keep dark icons.
 */
function statusBarStyle(backgroundColor: string | null | undefined): 'light' | 'dark' {
  // No colour (or null, from JavaScript) paints the default grey-800, which is the library's own
  // when the app palette lacks it, so it is judged as grey-800 even then.
  if (backgroundColor == null) {
    return textcolorFromVariant('grey-800') === themeColorOrDefault('white') ? 'light' : 'dark'
  }
  if (!Object.prototype.hasOwnProperty.call(themeConfig.colors, backgroundColor)) {
    return 'dark'
  }

  return textcolorFromVariant(backgroundColor as Variant) === themeColorOrDefault('white')
    ? 'light'
    : 'dark'
}

/**
 * Container Component: the root of a screen. It paints the background, keeps the space for the
 * top safe area and sets the status bar. It adds no padding of its own.
 * @param {boolean} disableSafeAreaView - Leaves out the space for the top safe area (default `false`)
 * @param {boolean} center - Centres the children both ways (default `false`)
 * @param {boolean} noPadding - Sets `paddingHorizontal` to 0, also over one you pass (default `false`)
 */
export const Container: FC<ContainerProps> = ({
  disableSafeAreaView,
  center,
  noPadding,
  showStatusBar,
  closeOnClick,
  isModalScreen,
  fullScreen,
  height,
  children,
  style,
  ...props
}) => {
  const {top} = useSafeArea()

  return (
    <ScrollView
      keyboardShouldPersistTaps='handled'
      showsVerticalScrollIndicator={false}
      showsHorizontalScrollIndicator={false}
      scrollEnabled={false}
      contentContainerStyle={StyleSheet.flatten([
        ContainerStyles({
          center,
          noPadding,
          disableSafeAreaView,
          isModalScreen,
          height: fullScreen ? undefined : height,
          includeAlignItems: true,
          includeJustifyContent: true,
          includeBorderRadius: true,
          ...props,
        }).defaultContainerStyle,
        style,
      ])}
      {...props}>
      <SystemBars
        style={statusBarStyle(props.backgroundColor)}
        hidden={{statusBar: !showStatusBar}}
      />
      {!disableSafeAreaView && <View style={{height: top}} />}

      {closeOnClick && (
        <Pressable
          backgroundColor={themeConfig.colors['neutral-alpha-900']}
          style={[StyleSheet.absoluteFill]}
          onPress={themeConfig.goBack}
        />
      )}

      {children}
    </ScrollView>
  )
}
