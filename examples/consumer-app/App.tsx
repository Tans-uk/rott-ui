/**
 * @format
 */
import React from 'react';

import { RottProvider } from '@tansuk/rott-ui';
import { LanguageStateProvider, useLanguageState } from './contexts';
import { I18nProvider } from './I18nProvider';
import { RootNavigator } from './src/navigation';

function AppContent() {
  const { selectedLanguage } = useLanguageState();

  return (
    <RottProvider config={{ options: { language: selectedLanguage } }}>
      <I18nProvider>
        <RootNavigator />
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
