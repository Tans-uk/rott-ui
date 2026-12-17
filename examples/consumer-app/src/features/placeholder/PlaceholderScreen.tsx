import React from 'react';

import { useRoute } from '@react-navigation/native';
import { Container, Header } from '@tansuk/rott-ui';

import { BackButton } from '../../ui/BackButton';

/** Stands in for a screen a later task builds, so links can be followed from the start. */
export function PlaceholderScreen() {
  const route = useRoute();

  return (
    <Container noPadding>
      <Header title={route.name} leftElement={<BackButton />} />
    </Container>
  );
}
