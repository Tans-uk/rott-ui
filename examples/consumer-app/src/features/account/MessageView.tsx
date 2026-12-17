import React from 'react';

import { Avatar, Item, Label } from '@tansuk/rott-ui';

import type { Message } from '../../data/seed';
import { useText } from '../../i18n/LanguageProvider';
import { messageTexts } from './messageTexts';
import { DISPLAY_TEXT_LIMIT } from '../../ui/useLargeText';

/** The second half of the Inbox: one message, who it is from, its title and its text. */
export function MessageView({ message }: { message: Message }) {
  const texts = useText();
  const { from, title, body } = messageTexts(texts, message);

  return (
    <Item
      flex={0}
      gap={16}
      paddingHorizontal={20}
      paddingVertical={20}
      borderRadius={16}
      backgroundColor="white"
    >
      <Item flex={0} row alignItemsCenter gap={12}>
        {/* The name next to it says who it is from. */}
        <Item
          flex={0}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Avatar name={from} tone={message.tone} size="md" />
        </Item>
        <Item flex={1}>
          <Label
            flex={0}
            variant="grey-900"
            fontSize={16}
            fontFamily="bold"
            accessibilityLabel={texts.inbox.from(from)}
          >
            {from}
          </Label>
        </Item>
      </Item>
      <Label
        flex={0}
        variant="grey-900"
        fontFamily="display"
        fontSize={28}
        maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
        letterSpacing={-0.8}
        accessibilityRole="header"
      >
        {title}
      </Label>
      <Label flex={0} variant="grey-900" fontSize={16}>
        {body}
      </Label>
    </Item>
  );
}
