import React, { useState } from 'react';

import { Button, Icon, Item, Label, Pressable } from '@tansuk/rott-ui';

import { useDemo } from '../../data/store';
import { useText } from '../../i18n/LanguageProvider';
import {
  CardFields,
  cardComplete,
  emptyCard,
  type CardValues,
} from '../../ui/CardFields';

interface AddCardSheetProps {
  /** Called with the last four digits once the card is added. */
  onAdded(last4: string): void;
  onClose(): void;
}

/**
 * The sheet that adds a card: number, expiry and CVC, the form Checkout shares. "Add card" is
 * enabled once all three are complete. Only the last four digits and the expiry are kept.
 */
export function AddCardSheet({ onAdded, onClose }: AddCardSheetProps) {
  const texts = useText().cards;
  const t = texts.sheet;
  const { dispatch } = useDemo();
  const [card, setCard] = useState<CardValues>(emptyCard);
  const complete = cardComplete(card);

  const add = () => {
    const last4 = card.number.slice(-4);
    const expires = `${card.expiry.slice(0, 2)}/${card.expiry.slice(2)}`;
    dispatch({ type: 'addCard', last4, expires });
    onAdded(last4);
    onClose();
  };

  return (
    <Item flex={0} paddingHorizontal={16} paddingTop={12} paddingBottom={24}>
      <Item flex={0} row alignItemsCenter justifyContentSpaceBetween>
        <Label
          flex={0}
          variant="grey-900"
          fontSize={20}
          fontFamily="bold"
          accessibilityRole="header"
        >
          {texts.addCard}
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
          <Icon name="remove-big" width={22} height={22} variant="grey-900" />
        </Pressable>
      </Item>
      <CardFields
        value={card}
        onChange={change => setCard(current => ({ ...current, ...change }))}
      />
      <Item flex={0} marginTop={24}>
        <Button
          variant="primary"
          size="full"
          disabled={!complete}
          accessibilityLabel={t.add}
          onPress={add}
        >
          {t.add}
        </Button>
      </Item>
    </Item>
  );
}
