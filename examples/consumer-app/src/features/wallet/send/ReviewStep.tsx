import React from 'react';

import {
  CheckBoxInput,
  CommonItem,
  CommonItemGroup,
  Item,
  Label,
} from '@tansuk/rott-ui';

import { formatMoney, parseAmount } from '../../../data/money';
import { everyday } from '../../../data/seed';
import { useText } from '../../../i18n/LanguageProvider';
import { SpokenRow } from '../../../ui/SpokenRow';
import { TitleValue } from '../../../ui/TitleValue';
import { recipient } from './draft';
import type { StepProps } from './stepProps';
import { DISPLAY_TEXT_LIMIT } from '../../../ui/useLargeText';

/**
 * A row of the review: what it is on the left, its value on the right, read as one. A long value,
 * such as an IBAN, goes whole to the next line instead of being cut.
 */
function Row({ title, value }: { title: string; value: string }) {
  return (
    <SpokenRow label={`${title}, ${value}`}>
      <CommonItem title={<TitleValue title={title} value={value} />} />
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
          maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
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
      {/*
        The checkbox on its own, as on the canvas: through `Input` it would sit on the white strip
        `Input` paints behind its fields. The library gives the checkbox no role and no state, so
        they are passed here.
      */}
      <CheckBoxInput
        name="favourite"
        theme="light"
        size="md"
        minHeight={44}
        justifyContentCenter
        description={t.favourite}
        accessibilityRole="checkbox"
        accessibilityLabel={t.favourite}
        accessibilityState={{ checked: draft.favourite }}
        checked={draft.favourite}
        onCheckChange={favourite => update({ favourite })}
      />
    </>
  );
}
