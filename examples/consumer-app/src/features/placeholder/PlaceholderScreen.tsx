import React from 'react';

import { useRoute } from '@react-navigation/native';
import { Container, Header } from '@tansuk/rott-ui';

import { useText } from '../../i18n/LanguageProvider';
import { BackButton } from '../../ui/BackButton';
import { ScreenStatusBar } from '../../ui/ScreenStatusBar';

/** Stands in for a screen a later task builds, so links can be followed from the start. */
export function PlaceholderScreen() {
  const route = useRoute();
  const { screens } = useText();
  // The screens of Wallet, Shop, Account and the workflows are titled in the current language.
  const title = screens[route.name as keyof typeof screens] ?? route.name;

  return (
    <Container noPadding>
      <Header title={title} leftElement={<BackButton />} />
      <ScreenStatusBar over="dark" />
    </Container>
  );
}
