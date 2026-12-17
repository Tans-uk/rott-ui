import React, { useState } from 'react';

import {
  Button,
  Icon,
  Input,
  Item,
  Label,
  Pressable,
  type InputLabelProps,
} from '@tansuk/rott-ui';

import { useDemo } from '../../data/store';
import { useText } from '../../i18n/LanguageProvider';

const NUMBER_DIGITS = 16;
const CVC_DIGITS = 3;
/** MMYY with a month from 01 to 12; the library's field keeps past years out. */
const EXPIRY = /^(0[1-9]|1[0-2])\d{2}$/;

interface AddCardSheetProps {
  /** Called with the last four digits once the card is added. */
  onAdded(last4: string): void;
  onClose(): void;
}

/**
 * The sheet that adds a card: number, expiry and CVC, each in the library's own field. "Add card"
 * is enabled once all three are complete. Only the last four digits are kept.
 */
export function AddCardSheet({ onAdded, onClose }: AddCardSheetProps) {
  const texts = useText().cards;
  const t = texts.sheet;
  const { dispatch } = useDemo();
  const [number, setNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');

  const complete =
    number.length === NUMBER_DIGITS &&
    EXPIRY.test(expiry) &&
    cvc.length === CVC_DIGITS;

  const label = (text: string): InputLabelProps => ({
    text,
    uppercase: false,
    variant: 'grey-900',
    inset: 'border',
    gap: 6,
  });

  const add = () => {
    const last4 = number.slice(-4);
    dispatch({ type: 'addCard', last4 });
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
      <Input
        name="cardNumber"
        type="creditCard"
        label={label(t.number)}
        accessibilityLabel={t.number}
        leftIcon={{ name: 'credit-card' }}
        value={number}
        onChangeText={setNumber}
      />
      <Item flex={0} row gap={12}>
        <Item flex={1}>
          <Input
            name="expiry"
            type="expireDate"
            label={label(t.expires)}
            accessibilityLabel={t.expires}
            value={expiry}
            onChangeText={setExpiry}
          />
        </Item>
        <Item flex={1}>
          <Input
            name="cvc"
            type="cvc"
            label={label(t.cvc)}
            accessibilityLabel={t.cvc}
            value={cvc}
            onChangeText={setCvc}
          />
        </Item>
      </Item>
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
