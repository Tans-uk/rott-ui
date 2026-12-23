import React, {useContext, useMemo, type FC} from 'react'

import {StyleSheet, View} from 'react-native'

import {useSafeArea} from '../../../hooks'
import {isBarEdgeUnreserved} from '../../../layout/sideStrip'
import {useScreenLayout} from '../../../layout/useScreenLayout'
import {themeConfig} from '../../../providers'
import {ENCLOSED, SideBarContext} from '../../Container/contexts'
import {isGround, readableOn} from '../../Container/utils'
import {type ContentProps} from '../models'
import {ContentStyles} from '../styles'

import {KeyboardAwareScrollView} from 'react-native-keyboard-controller'

export const Content: FC<ContentProps> = ({
  row,
  size,
  noPadding,
  alignItemsCenter,
  justifyContentCenter,
  justifyContentSpaceAround,
  justifyContentSpaceBetween,
  paddingHorizontal = noPadding ? 0 : 24,
  children,
  defaultBackgroundColor,
  backgroundColor,
  style,
  keyboardAvoidingView = false,
  keyboardVerticalOffset = 0,
  keyboardAvoidingViewContainerPaddingBottom = 0,
  scrollEnabled = false,
  hasBottomMenu,
  useBottomInset,
  refreshControl,
  contentContainerStyle,
  boxShadow,
  scrollViewProps,
  ...props
}) => {
  const {bottom} = useSafeArea()
  const layout = useScreenLayout()
  const {menuInBar, onScreen, iconVariant: iconVariantAround} = useContext(SideBarContext)
  const background = defaultBackgroundColor ? themeConfig.colors['grey-900'] : backgroundColor
  const iconVariant = isGround(background) ? readableOn(background) : iconVariantAround
  // What scrolls with the content is content: bars in here stay where they are.
  const sideBar = useMemo(
    () => ({...ENCLOSED, menuInBar, onScreen, iconVariant}),
    [menuInBar, onScreen, iconVariant]
  )

  let unusablePaddingBottom = 0
  // Custom Bottom Menu Absolute Kullanildigi Durumlar
  // The menu covers nothing while its items are in the Container's side bar.
  if (hasBottomMenu && !menuInBar) unusablePaddingBottom += 88

  // Navigation Bar Kullanan Cihazlar ile Cakisan Contentler Icin
  if (useBottomInset) unusablePaddingBottom += bottom

  // Scrollable ekranlarda bottom inset uygulandi ise scroll alanina ekleme yapilir (Orn: Profil > Erisim Bilgileri UserAccessInfoScreen)
  if (useBottomInset && !hasBottomMenu && scrollEnabled) {
    keyboardAvoidingViewContainerPaddingBottom += 24
  }

  const contentStyles = ContentStyles({
    size,
    row,
    justifyContentCenter,
    justifyContentSpaceAround,
    justifyContentSpaceBetween,
    alignItemsCenter,
    includeAlignItems: true,
    includeJustifyContent: true,
    paddingHorizontal,
    backgroundColor: background,
    includeBorderRadius: true,
    paddingBottom: unusablePaddingBottom,
    keyboardAvoidingViewContainerPaddingBottom,
    boxShadow,
    ...props,
  })

  const isScroll = scrollEnabled || keyboardAvoidingView

  const outerStyle = isScroll
    ? (() => {
        // In scroll mode layout props belong to the scroll container, not the outer view
        const {
          gap: _gap,
          alignItems: _alignItems,
          justifyContent: _justifyContent,
          flexWrap: _flexWrap,
          ...outerScrollStyle
        } = StyleSheet.flatten(contentStyles.defaultContentStyle)

        return StyleSheet.flatten([{...outerScrollStyle, flexDirection: 'column'}, style])
      })()
    : StyleSheet.flatten([contentStyles.defaultContentStyle, style])

  return (
    <View style={outerStyle} {...props}>
      <SideBarContext.Provider value={sideBar}>
        {isScroll ? (
          <KeyboardAwareScrollView
            testID={`${keyboardAvoidingView ? 'keyboard-avoiding-view' : 'scroll-view'}-test-id`}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            // iOS only. In the left app of Split View on a Duo, 'always' makes UIKit inset the scroll
            // view at the side although the window's insets are 0 there; 'scrollableAxes' keeps the
            // vertical insets only.
            contentInsetAdjustmentBehavior={
              isBarEdgeUnreserved(layout) ? 'scrollableAxes' : 'always'
            }
            overScrollMode={scrollEnabled ? 'always' : 'never'} // android only
            bounces={scrollEnabled} // ios only
            // A tap on a button, row or chip acts while the keyboard is up; a tap on empty space still
            // closes it. Like Container and ModalContainer; an app can pass 'never' to go back.
            keyboardShouldPersistTaps='handled'
            // Consumer props override the defaults above but never the keys below
            {...scrollViewProps}
            contentContainerStyle={StyleSheet.flatten([
              contentStyles.scrollViewStyle,
              contentStyles.layoutStyle,
              contentContainerStyle,
            ])}
            enabled={keyboardAvoidingView}
            refreshControl={refreshControl}
            extraKeyboardSpace={keyboardVerticalOffset}>
            {children}
          </KeyboardAwareScrollView>
        ) : (
          children
        )}
      </SideBarContext.Provider>
    </View>
  )
}
