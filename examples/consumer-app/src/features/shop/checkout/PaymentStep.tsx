import React from 'react';

import {
  Alert,
  CommonItem,
  CommonItemGroup,
  Icon,
  Item,
  type IconKeys,
} from '@tansuk/rott-ui';

import { formatMoney } from '../../../data/money';
import { cartTotals, useDemo } from '../../../data/store';
import { useText } from '../../../i18n/LanguageProvider';
import { CardFields } from '../../../ui/CardFields';
import { FIELD_BORDER } from '../../../ui/fieldLabel';
import { FrozenCardAlert } from '../../../ui/FrozenCardAlert';
import { SpokenRow } from '../../../ui/SpokenRow';
import type { PayWay } from './draft';
import type { StepProps } from './stepProps';
import { Sums } from './Sums';

/** The round mark of a way to pay, in a tone's light colour. */
function Mark({ icon, tone }: { icon: IconKeys; tone: 'primary' | 'warning' }) {
  return (
    <Item
      flex={0}
      width={44}
      height={44}
      borderRadius={22}
      backgroundColor={`${tone}-100`}
      justifyContentCenter
      alignItemsCenter
    >
      <Icon name={icon} width={20} height={20} variant={`${tone}-800`} />
    </Item>
  );
}

/** One way to pay, a radio for screen readers. */
function Way({
  title,
  hint,
  icon,
  tone,
  chosen,
  onChoose,
}: {
  title: string;
  hint: string;
  icon: IconKeys;
  tone: 'primary' | 'warning';
  chosen: boolean;
  onChoose(): void;
}) {
  return (
    <SpokenRow label={`${title}, ${hint}`} checked={chosen} onActivate={onChoose}>
      <CommonItem
        paddingVertical={14}
        leftIcon={<Mark icon={icon} tone={tone} />}
        title={{ text: title, fontSize: 'md', fontWeight: 600 }}
        subTitle={{
          text: hint,
          fontSize: 'sm',
          fontWeight: 400,
          fontFamily: 'regular',
          marginTop: 3,
          variant: 'neutral-alpha-900',
        }}
        showSelected
        selectedPosition="right"
        selectedIconType="radio"
        selected={chosen}
        onPress={onChoose}
      />
    </SpokenRow>
  );
}

/**
 * Step 3, the payment: the wallet, a card added in Cards or another card, the card's fields (the
 * Wallet's add-card form) for another card, and the delivery time with the total. A wallet that cannot cover the total, or whose Everyday card
 * is frozen, says so, and the card stays a choice.
 */
export function PaymentStep({ draft, update }: StepProps) {
  const texts = useText();
  const t = texts.checkout;
  const { balance, cart, card, cards } = useDemo().state;
  const { total } = cartTotals(cart);
  const short = draft.pay === 'wallet' && total > balance;
  const frozen = draft.pay === 'wallet' && card.frozen;

  // The wallet, the cards added in Cards, then another card.
  const ways: {
    pay: PayWay;
    title: string;
    hint: string;
    icon: IconKeys;
    tone: 'primary' | 'warning';
  }[] = [
    {
      pay: 'wallet',
      title: t.wallet,
      hint: t.available(formatMoney(balance)),
      icon: 'menu-wallet',
      tone: 'primary',
    },
    ...cards.map(saved => ({
      pay: `saved:${saved.id}` as const,
      title: texts.cards.savedCard(saved.last4),
      hint: texts.cards.expiresOn(saved.expires),
      icon: 'credit-card' as const,
      tone: 'warning' as const,
    })),
    {
      pay: 'card',
      title: t.card,
      hint: t.cardHint,
      icon: 'credit-card',
      tone: 'warning',
    },
  ];

  return (
    <>
      <CommonItemGroup inset>
        {ways.map(({ pay, ...way }) => (
          <Way
            key={pay}
            {...way}
            chosen={draft.pay === pay}
            onChoose={() => update({ pay })}
          />
        ))}
      </CommonItemGroup>
      {frozen && <FrozenCardAlert text="frozenWallet" />}
      {short && (
        <Alert
          size="full"
          appearance="soft"
          tone="danger"
          leftIcon={{ name: 'warning-circle' }}
          title={t.short}
          text={t.shortText(formatMoney(balance), formatMoney(total))}
          announce
        />
      )}
      {draft.pay === 'card' && (
        <CardFields
          value={draft.card}
          border={FIELD_BORDER}
          onChange={change =>
            update(current => ({ card: { ...current.card, ...change } }))
          }
        />
      )}
      <Sums
        rows={[{ title: t.delivery, value: texts.seed.slot[draft.slot] }]}
        total={formatMoney(total)}
      />
    </>
  );
}
