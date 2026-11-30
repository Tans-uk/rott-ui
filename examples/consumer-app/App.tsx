/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */
import React from 'react';

import { RottProvider } from '@tansuk/rott-ui';
import { LanguageStateProvider, useLanguageState } from './contexts';
import { I18nProvider } from './I18nProvider';
import { ScenarioMenuScreen } from './src/features/scenarios';

function AppContent() {
  const { selectedLanguage } = useLanguageState();

  return (
    <RottProvider
      config={{
        options: {
          language: selectedLanguage,
          hasNotch: false,
          hasDynamicIsland: false,
        },
      }}
    >
      <I18nProvider>
        {/* Each screen is a manual device check; add new ones to the menu, not here. */}
        <ScenarioMenuScreen />
      </I18nProvider>
    </RottProvider>
  );
}

function App() {
  return (
    <LanguageStateProvider>
      <AppContent />
    </LanguageStateProvider>
  );
}

export default App;
