import React from 'react';

import { Input, Item } from '@tansuk/rott-ui';

import { useText } from '../i18n/LanguageProvider';
import { fieldLabel } from './fieldLabel';

const NUMBER_DIGITS = 16;
const CVC_DIGITS = 3;
/** MMYY with a month from 01 to 12; the library's field keeps past years out. */
const EXPIRY = /^(0[1-9]|1[0-2])\d{2}$/;

/** A card as its three fields report it: digits only. */
export interface CardValues {
  number: string;
  expiry: string;
  cvc: string;
}

export const emptyCard: CardValues = { number: '', expiry: '', cvc: '' };

/** Whether all three fields are complete. */
export const cardComplete = ({ number, expiry, cvc }: CardValues) =>
  number.length === NUMBER_DIGITS &&
  EXPIRY.test(expiry) &&
  cvc.length === CVC_DIGITS;

interface CardFieldsProps {
  value: CardValues;
  onChange(change: Partial<CardValues>): void;
  /** A line around each field, for a field on a coloured surface rather than on a white sheet. */
  border?: { width: number; variant: 'grey-200'; radius: number };
}

/**
 * A card's number, expiry and CVC, each in the library's own field: the form of the Wallet's
 * add-card sheet and of the card payment in Checkout. It keeps nothing of its own.
 */
export function CardFields({ value, onChange, border }: CardFieldsProps) {
  const t = useText().cards.sheet;

  return (
    <Item flex={0} gap={border ? 12 : 0}>
      <Input
        name="cardNumber"
        type="creditCard"
        label={fieldLabel(t.number)}
        accessibilityLabel={t.number}
        leftIcon={{ name: 'credit-card' }}
        border={border}
        value={value.number}
        onChangeText={number => onChange({ number })}
      />
      <Item flex={0} row gap={12}>
        <Item flex={1}>
          <Input
            name="expiry"
            type="expireDate"
            label={fieldLabel(t.expires)}
            accessibilityLabel={t.expires}
            border={border}
            value={value.expiry}
            onChangeText={expiry => onChange({ expiry })}
          />
        </Item>
        <Item flex={1}>
          <Input
            name="cvc"
            type="cvc"
            label={fieldLabel(t.cvc)}
            accessibilityLabel={t.cvc}
            border={border}
            value={value.cvc}
            onChangeText={cvc => onChange({ cvc })}
          />
        </Item>
      </Item>
    </Item>
  );
}
