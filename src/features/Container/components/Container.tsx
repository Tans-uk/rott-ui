import React, {useContext, type FC, type PropsWithChildren} from 'react'

import {
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from 'react-native'

import {RottUiContext} from '../../../contexts'
import {useSafeArea} from '../../../hooks'
import {formatMessage} from '../../../libs'
import {type CommonUiProps, type Variant} from '../../../models'
import {themeConfig} from '../../../providers'
import {textcolorFromVariant, themeColorOrDefault} from '../../../utils/colorFromVariant'
import {Pressable} from '../../Pressable'
import {SystemBars} from '../../SystemBars'
import {SideBarContext} from '../contexts'
import {fillWithStrip, reservedStyle, useContainerSideBar} from '../hooks'
import {ContainerStyles} from '../styles'
import {splitProps} from '../utils'
import {SideBar} from './SideBar'

interface ContainerProps extends ViewProps, CommonUiProps, PropsWithChildren {
  /** Centres the children both ways. */
  center?: boolean
  /**
   * Sets `paddingHorizontal` to 0, also over one you pass; other paddings stay. A Container has no
   * padding of its own, so without `paddingHorizontal` this changes nothing.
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

/** The colour a Container ends up with; undefined when its style gives one that is not a string. */
function paintedBackground(
  backgroundColor: string | null | undefined,
  style: StyleProp<ViewStyle>
): string | undefined {
  const painted = StyleSheet.flatten(style)?.backgroundColor ?? backgroundColor ?? 'grey-800'

  return typeof painted === 'string' ? painted : undefined
}

/**
 * Container Component: the root of a screen. It paints the background, keeps the space for the
 * top safe area and sets the status bar. It adds no padding of its own; padding you pass is inside
 * the background, while a margin, a width or a position is that of the whole Container. Where the
 * system reserves a strip at the side of the window, it keeps that free too, and draws the buttons
 * of its Header and the items of its BottomMenu there.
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
  // Re-renders on a language change, so the name of the scrim follows the provider.
  useContext(RottUiContext)

  const {top} = useSafeArea()
  const {context, entries, layout, ground, bar, reserved} = useContainerSideBar(
    paintedBackground(props.backgroundColor, style)
  )
  const {content, scrollView} = splitProps(props)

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
          ...content,
        }).defaultContainerStyle,
        style,
        reserved && reservedStyle(reserved),
      ])}
      {...scrollView}>
      <SystemBars
        style={statusBarStyle(props.backgroundColor)}
        hidden={{statusBar: !showStatusBar}}
      />
      {!disableSafeAreaView && <View style={{height: top}} />}

      {closeOnClick && (
        <Pressable
          accessibilityRole='button'
          accessibilityLabel={formatMessage('COMMON.CLOSE')}
          backgroundColor={themeConfig.colors['neutral-alpha-900']}
          style={[reserved ? fillWithStrip(reserved) : StyleSheet.absoluteFill]}
          onPress={themeConfig.goBack}
        />
      )}

      {/* Before the children, as the header is, and in a slot of its own: they must not remount
          when the phone folds. */}
      {bar && <SideBar {...bar} entries={entries} layout={layout} ground={ground} />}

      <SideBarContext.Provider value={context}>{children}</SideBarContext.Provider>
    </ScrollView>
  )
}
