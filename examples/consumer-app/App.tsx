/**
 * @format
 */
import React, {
  useMemo,
  useRef,
  type PropsWithChildren,
  type RefObject,
} from 'react';

import type { NavigationState } from '@react-navigation/native';
import { RottProvider } from '@tansuk/rott-ui';

import {
  LanguageProvider,
  libraryLanguage,
  useLanguage,
} from './src/i18n/LanguageProvider';
import { DemoProvider } from './src/data/store';
import { RootNavigator } from './src/navigation';
import { appTones, coatColors, coatTones } from './src/theme/coats';
import { CoatProvider, useCoat } from './src/theme/CoatProvider';

/** What outlives a coat or a language change: the language, the coat and the demo data. */
export function AppProviders({ children }: PropsWithChildren) {
  return (
    <LanguageProvider>
      <CoatProvider>
        <DemoProvider>{children}</DemoProvider>
      </CoatProvider>
    </LanguageProvider>
  );
}

/**
 * The library in the current coat and language. The library reads both while rendering, so a
 * change remounts everything below; whatever must survive it lives above.
 */
export function AppTheme({ children }: PropsWithChildren) {
  const { coat } = useCoat();
  const { language } = useLanguage();
  const config = useMemo(
    () => ({
      colors: coatColors(coat),
      tones: { ...coatTones(coat), ...appTones },
      options: { language: { name: libraryLanguage[language] } },
    }),
    [coat, language],
  );

  return (
    <RottProvider key={`${coat}-${language}`} config={config}>
      {children}
    </RottProvider>
  );
}

/**
 * The navigator, put back where the kept state says. It reads the ref while rendering, so each
 * remount starts from the latest state, not from the one of an earlier render.
 */
function KeptNavigator({
  kept,
}: {
  kept: RefObject<NavigationState | undefined>;
}) {
  return (
    <RootNavigator
      initialState={kept.current}
      onStateChange={state => {
        kept.current = state;
      }}
    />
  );
}

/**
 * The themed app. The navigation state is kept in a ref above the library, so a remount puts the
 * person back where they were, and navigating does not render the app again.
 */
export function AppContent() {
  const kept = useRef<NavigationState | undefined>(undefined);

  return (
    <AppTheme>
      <KeptNavigator kept={kept} />
    </AppTheme>
  );
}

function App() {
  return (
    <AppProviders>
      <AppContent />
    </AppProviders>
  );
}

export default App;
