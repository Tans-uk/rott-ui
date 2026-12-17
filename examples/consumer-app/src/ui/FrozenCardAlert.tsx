import React from 'react';

import { Alert } from '@tansuk/rott-ui';

import { useText } from '../i18n/LanguageProvider';
import { useOpen } from '../navigation/useOpen';

/**
 * Says that the Everyday card is frozen, so the payment of this step is declined, and leads to
 * Cards. Cards opens on top of the workflow, so going back returns to the same step with the same
 * values.
 */
export function FrozenCardAlert({ text }: { text: 'frozenSend' | 'frozenWallet' }) {
  const t = useText().cards;
  const open = useOpen();

  return (
    <Alert
      size="full"
      appearance="soft"
      tone="danger"
      leftIcon={{ name: 'lock' }}
      title={t.frozenTitle}
      text={t[text]}
      action={{ text: t.toCards, onPress: () => open('Cards') }}
      announce
    />
  );
}
