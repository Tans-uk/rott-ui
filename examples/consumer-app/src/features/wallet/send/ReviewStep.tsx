import React from 'react';

import {
  CommonItem,
  CommonItemGroup,
  Input,
  Item,
  Label,
} from '@tansuk/rott-ui';

import { formatMoney, parseAmount } from '../../../data/money';
import { everyday } from '../../../data/seed';
import { useText } from '../../../i18n/LanguageProvider';
import { SpokenRow } from '../../../ui/SpokenRow';
import { recipient } from './draft';
import type { StepProps } from './stepProps';

/** A row of the review: what it is on the left, its value on the right, read as one. */
function Row({ title, value }: { title: string; value: string }) {
  return (
    <SpokenRow label={`${title}, ${value}`}>
      <CommonItem
        title={{ text: title, fontSize: 'md', fontWeight: 600 }}
        trailingText={{ text: value, fontSize: 'md', fontWeight: 600 }}
      />
    </SpokenRow>
  );
}

/** Step 3: the amount, who gets it, from which card, the note and the fee; and a favourite. */
export function ReviewStep({ draft, update }: StepProps) {
  const texts = useText();
  const t = texts.send;
  const amount = formatMoney(parseAmount(draft.amount) ?? 0);
  const note = draft.note.trim();

  return (
    <>
      <Item flex={0} alignItemsCenter gap={4} paddingVertical={12}>
        <Label flex={0} variant="neutral-alpha-900" fontSize={14}>
          {t.sending}
        </Label>
        <Label
          flex={0}
          variant="grey-900"
          fontFamily="display"
          fontSize={64}
          letterSpacing={-2.5}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {amount}
        </Label>
      </Item>
      <CommonItemGroup inset>
        <Row title={t.to} value={recipient(draft)} />
        <Row
          title={t.from}
          value={t.card(texts.cards.cardName, everyday.last4)}
        />
        <Row title={t.note} value={note || t.noNote} />
        <Row title={t.fee} value={t.free} />
      </CommonItemGroup>
      <Input
        name="favourite"
        type="checkbox"
        description={t.favourite}
        accessibilityRole="checkbox"
        accessibilityLabel={t.favourite}
        accessibilityState={{ checked: draft.favourite }}
        renderSeparator={false}
        checked={draft.favourite}
        onCheckChange={favourite => update({ favourite })}
      />
    </>
  );
}
