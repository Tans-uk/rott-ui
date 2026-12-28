import React, {useEffect, useLayoutEffect, type FC, type PropsWithChildren} from 'react'

import {initialState, RottUiContext} from '../contexts'
import {
  ActionMenuProvider,
  AlertDialogProvider,
  ModalProvider,
  NotificationProvider,
} from '../features'
import {useTopBarOnceInFront} from '../features/SystemBars/hooks/useTopBarOnceInFront'
import {useCutOut} from '../layout/cutOut'
import {ScreenInsetsFeed} from '../layout/ScreenInsetsFeed'
import {setVerticalBarDisabled} from '../layout/screenStore'
import {languageMessages} from '../libs'
import {setActiveLanguage} from '../libs/i18n/utils/activeLanguage'
import {Language, ThemeConfig} from '../models'
import {theme} from '../theme'
import {mergeFontFamilies} from '../theme/mergeFontFamilies'
import {mergeLayout} from '../theme/mergeLayout'
import {mergeModal} from '../theme/mergeModal'
import {mergeReferenceDevice} from '../theme/mergeReferenceDevice'
import {mergeTones} from '../theme/mergeTones'
import {definedColors, userColors} from '../theme/userColors'
import {userFontFamilies} from '../theme/userFontFamilies'
import {userLayout} from '../theme/userLayout'
import {userModal} from '../theme/userModal'
import {userReferenceDevice} from '../theme/userReferenceDevice'
import {userTones} from '../theme/userTones'
import {warnWithoutEdgeToEdge} from '../utils/warnWithoutEdgeToEdge'
import {defaultThemeConfig} from './defaultThemeConfig'

import {IntlProvider} from 'react-intl'

import {KeyboardProvider} from 'react-native-keyboard-controller'
import {SafeAreaProvider} from 'react-native-safe-area-context'

interface RottProviderProps extends PropsWithChildren {
  config?: Partial<ThemeConfig>
  /**
   * When true, the app ignores touches while a notification is visible — the behavior
   * before 0.10.0. Off by default.
   */
  blockTouchesWhileNotificationVisible?: boolean
}

/** Use theme (respects rott.config; empty config = only consumer assets) */
const baseThemeConfig: ThemeConfig = {
  ...theme,
}
export let themeConfig: ThemeConfig = baseThemeConfig

export const RottProvider: FC<RottProviderProps> = ({
  children,
  config,
  blockTouchesWhileNotificationVisible,
}) => {
  const defaultLanguage: Language = {name: 'en-US'}
  const language: Language = config?.options?.language ?? theme.options?.language
  const resolvedLanguage =
    language && Object.keys(languageMessages).includes(language.name) ? language : defaultLanguage

  // Rebuilt from the base on every render, so keys of an earlier config never linger and
  // removing config restores the base.
  themeConfig = config
    ? {
        ...baseThemeConfig,
        ...config,
        // rott.config (theme) wins on collisions; config supplements per-record. The language
        // is the resolved one, which IntlProvider and formatMessage use too.
        options: {...config.options, ...theme.options, language: resolvedLanguage},
        // The theme's palette (the defaults, or rott.config's own colors), then the provider,
        // then the rott.config entries that differ from the defaults, so a provider can replace a
        // built-in colour while a colour rott.config changes still wins. An undefined provider
        // value is ignored.
        colors: {...theme.colors, ...definedColors(config.colors), ...userColors},
        // defaults -> provider -> rott.config, per tone and per slot, so a provider can repoint a
        // built-in slot while rott.config still wins.
        tones: mergeTones(mergeTones(defaultThemeConfig.tones, config.tones), userTones),
        // Same layering as tones, per field.
        modal: mergeModal(mergeModal(defaultThemeConfig.modal, config.modal), userModal),
        // Same layering, per field.
        layout: mergeLayout(mergeLayout(defaultThemeConfig.layout, config.layout), userLayout),
        // Same layering, per field.
        referenceDevice: mergeReferenceDevice(
          mergeReferenceDevice(defaultThemeConfig.referenceDevice, config.referenceDevice),
          userReferenceDevice
        ),
        images: {...config.images, ...theme.images},
        icons: {...config.icons, ...theme.icons},
        fontSizes: {...config.fontSizes, ...theme.fontSizes},
        // defaults -> provider -> rott.config, per key; a rott.config entry equal to the default
        // does not block the provider.
        fontFamilies: mergeFontFamilies(
          mergeFontFamilies(defaultThemeConfig.fontFamilies, config.fontFamilies),
          userFontFamilies
        ),
        fontWeights: {...config.fontWeights, ...theme.fontWeights},
      }
    : baseThemeConfig

  // formatMessage is not a hook, so it reads the language from here instead of context.
  setActiveLanguage(resolvedLanguage.name)

  // Also when it is on: native remembers an 'off' from an earlier run.
  const isSideBarOff = themeConfig.layout?.sideBar === 'off'
  useLayoutEffect(() => setVerticalBarDisabled(isSideBarOff), [isSideBarOff])

  useEffect(() => warnWithoutEdgeToEdge(), [])

  // Here as well as in SystemBars: a StatusBar of the app's own can stand beside this provider.
  useTopBarOnceInFront()

  const cutOut = useCutOut()

  return (
    <SafeAreaProvider>
      {/* First, so the layout store is current before the effects of anything below run. */}
      <ScreenInsetsFeed />
      <RottUiContext.Provider
        value={{
          ...initialState,
          ...cutOut,
          language: resolvedLanguage,
        }}>
        <IntlProvider
          defaultLocale={defaultLanguage.name}
          locale={resolvedLanguage.name}
          messages={languageMessages[resolvedLanguage.name as keyof typeof languageMessages]}>
          <KeyboardProvider enabled={true}>
            <NotificationProvider blockTouchesWhileVisible={blockTouchesWhileNotificationVisible}>
              <ModalProvider>
                <ActionMenuProvider>
                  <AlertDialogProvider>{children}</AlertDialogProvider>
                </ActionMenuProvider>
              </ModalProvider>
            </NotificationProvider>
          </KeyboardProvider>
        </IntlProvider>
      </RottUiContext.Provider>
    </SafeAreaProvider>
  )
}
