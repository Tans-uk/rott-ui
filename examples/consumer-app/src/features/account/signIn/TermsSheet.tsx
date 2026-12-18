import React from 'react';

import { Icon, Item, Label, Pressable } from '@tansuk/rott-ui';

import { useText } from '../../../i18n/LanguageProvider';

/** The terms, in a sheet: what this demo does with what is typed into it. */
export function TermsSheet({ onClose }: { onClose(): void }) {
  const t = useText().signIn;

  return (
    <Item
      flex={0}
      paddingHorizontal={16}
      paddingTop={12}
      paddingBottom={32}
      gap={8}
    >
      <Item flex={0} row alignItemsCenter justifyContentSpaceBetween>
        <Label
          flex={0}
          variant="grey-900"
          fontSize={18}
          fontFamily="bold"
          accessibilityRole="header"
        >
          {t.termsTitle}
        </Label>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.close}
          flex={0}
          width={44}
          height={44}
          justifyContentCenter
          alignItemsCenter
          onPress={onClose}
        >
          <Icon name="remove-big" width={20} height={20} variant="grey-900" />
        </Pressable>
      </Item>
      <Label flex={0} variant="grey-900" fontSize={16}>
        {t.termsText}
      </Label>
    </Item>
  );
}
