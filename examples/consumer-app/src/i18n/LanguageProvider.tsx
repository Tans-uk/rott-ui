import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { I18nManager, Platform, Settings } from 'react-native';

import { en, type Texts } from './en';
import { tr } from './tr';

export type Language = 'en' | 'tr';

/** The library's name for each language of the app. */
export const libraryLanguage: Record<Language, string> = {
  en: 'en-US',
  tr: 'tr-TR',
};

const texts: Record<Language, Texts> = { en, tr };

/**
 * The language the phone is set to, from React Native's own modules, both of them TurboModules:
 * the first of the preferred languages on iOS, the locale of the app's configuration on Android.
 * `Intl` is not used: on iOS, Hermes takes it from the current locale, which falls back to English
 * for a language the app bundle does not list, and this app lists only English.
 */
function phoneLocale(): string | undefined {
  try {
    if (Platform.OS === 'ios') {
      const preferred: unknown = Settings.get('AppleLanguages');
      const first = Array.isArray(preferred) ? preferred[0] : undefined;

      return typeof first === 'string' ? first : Settings.get('AppleLocale');
    }

    return I18nManager.getConstants().localeIdentifier ?? undefined;
  } catch {
    // No settings module, as in tests: English.
    return undefined;
  }
}

/** Turkish if the phone is set to Turkish, otherwise English. */
export function phoneLanguage(): Language {
  return /^tr([-_]|$)/i.test(phoneLocale() ?? '') ? 'tr' : 'en';
}

type LanguageState = {
  language: Language;
  setLanguage(language: Language): void;
};

const LanguageContext = createContext<LanguageState | null>(null);

/**
 * One language for the whole app: the texts of Wallet, Shop, Account and the workflows, and the
 * library's own words. It lives above RottProvider, which remounts when it changes.
 */
export function LanguageProvider({ children }: PropsWithChildren) {
  const [language, setLanguage] = useState<Language>(phoneLanguage);
  const value = useMemo(() => ({ language, setLanguage }), [language]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageState {
  const state = useContext(LanguageContext);
  if (!state) {
    throw new Error('useLanguage needs a LanguageProvider above it');
  }

  return state;
}

/** The texts of the current language. */
export function useText(): Texts {
  return texts[useLanguage().language];
}
