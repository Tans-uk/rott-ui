import React from 'react';

import { Alert, Input, Item, Label } from '@tansuk/rott-ui';

import { formatMoney, formatShort, parseAmount } from '../../../data/money';
import { useDemo } from '../../../data/store';
import { useText } from '../../../i18n/LanguageProvider';
import { EdgeChips } from '../../../ui/EdgeChips';
import { fieldLabel } from '../../../ui/fieldLabel';
import { checkAmount, recipient } from './draft';
import { FIELD_BORDER } from './fields';
import type { StepProps } from './stepProps';

/** $20, $40, $100 and $250, in cents. */
const QUICK = [2000, 4000, 10000, 25000];

/**
 * Step 2: how much, with quick amounts and a note. An amount above the balance is said at once,
 * while typing; the whole balance is fine.
 *
 * The amount is a default field read by `parseAmount`, not the library's `amount` type: that one
 * groups thousands with dots and writes the decimals after a comma whatever the language, reads its
 * value only when it mounts (so a quick amount could not fill it), and splits dollars and cents
 * into two fields with a caret of their own.
 */
export function AmountStep({ draft, update }: StepProps) {
  const t = useText().send;
  const { balance } = useDemo().state;
  const check = checkAmount(draft, balance);
  const cents = parseAmount(draft.amount);
  const quick = cents !== null && QUICK.includes(cents) ? cents : null;

  return (
    <>
      <Item flex={0} row alignItemsCenter gap={4}>
        <Label flex={0} variant="grey-900" fontSize={16}>
          {t.to}
        </Label>
        <Label flex={0} variant="grey-900" fontSize={16} fontFamily="bold">
          {recipient(draft)}
        </Label>
      </Item>
      <Input
        name="amount"
        type="default"
        label={fieldLabel(t.amount)}
        accessibilityLabel={t.amount}
        placeholder="0.00"
        keyboardType="decimal-pad"
        autoComplete="off"
        maxLength={12}
        fontSize={32}
        leftIcon={{ name: 'usd', width: 28, height: 28 }}
        border={{
          ...FIELD_BORDER,
          variant: check.kind === 'over' ? 'danger' : FIELD_BORDER.variant,
        }}
        value={draft.amount}
        onChangeText={amount => update({ amount })}
      />
      <EdgeChips
        accessibilityLabel={t.quick}
        items={QUICK.map(value => ({ value, label: formatShort(value) }))}
        value={quick}
        // The library's single choice cannot be taken back (ChipGroup.tsx:176), so `null` does not
        // come today; should it, the field is cleared rather than set to 0.
        onChange={value =>
          update({ amount: value === null ? '' : String(value / 100) })
        }
      />
      {check.kind === 'over' && (
        <Alert
          size="full"
          appearance="soft"
          tone="danger"
          leftIcon={{ name: 'warning-circle' }}
          title={t.overTitle}
          text={t.overText(formatMoney(balance))}
          announce
        />
      )}
      {check.kind === 'unreadable' && (
        <Alert
          size="full"
          appearance="soft"
          tone="danger"
          leftIcon={{ name: 'warning-circle' }}
          text={t.notAmount}
          announce
        />
      )}
      {(check.kind === 'fine' || check.kind === 'empty') && (
        <Alert
          size="full"
          appearance="soft"
          tone="info"
          leftIcon={{ name: 'information-circle' }}
          text={t.fine}
        />
      )}
      <Input
        name="note"
        type="default"
        label={fieldLabel(t.note)}
        placeholder={t.notePlaceholder}
        accessibilityLabel={t.note}
        multiline
        rows={3}
        maxLength={80}
        border={FIELD_BORDER}
        value={draft.note}
        onChangeText={note => update({ note })}
      />
    </>
  );
}
