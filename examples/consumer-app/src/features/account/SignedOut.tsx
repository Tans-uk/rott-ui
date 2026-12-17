import React from 'react';

import { Button, EmptyState, Item, Label } from '@tansuk/rott-ui';

import { DogFace } from '../../art/DogFace';
import { useText } from '../../i18n/LanguageProvider';
import { DISPLAY_TEXT_LIMIT, useSmallButtonWidth } from '../../ui/useLargeText';

/** Account with nobody signed in: the curious dog and a way to sign in. */
export function SignedOut({ onSignIn }: { onSignIn(): void }) {
  const t = useText().account;
  const buttonWidth = useSmallButtonWidth();

  return (
    <EmptyState
      flex={0}
      paddingVertical={40}
      title={
        <Item flex={0} alignItemsCenter gap={12}>
          <DogFace width={230} mood="curious" />
          <Label
            flex={0}
            variant="grey-900"
            fontFamily="display"
            fontSize={28}
            maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
            letterSpacing={-0.8}
            textCenter
            accessibilityRole="header"
          >
            {t.nobody}
          </Label>
          <Label flex={0} variant="grey-900" fontSize={16} textCenter>
            {t.nobodyText}
          </Label>
          <Button
            variant="primary"
            size={{ width: buttonWidth, height: 'md' }}
            onPress={onSignIn}
          >
            {t.signIn}
          </Button>
        </Item>
      }
    />
  );
}
