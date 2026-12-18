import React from 'react';

import { Alert } from '@tansuk/rott-ui';

import { useText } from '../../../i18n/LanguageProvider';

/**
 * Says on a later step why the person cannot go on, and takes them to the step to fix: the cart
 * was emptied, or the name or the address is missing.
 */
export function CheckoutProblem({
  broken,
  onFix,
}: {
  /** The earlier step that is no longer valid: 1, the cart; 2, the delivery. */
  broken: number;
  onFix(step: number): void;
}) {
  const t = useText().checkout;
  const { title, text, action } =
    broken === 1
      ? { title: t.emptied, text: t.emptiedText, action: t.toCart }
      : { title: t.missing, text: t.missingText, action: t.toDelivery };

  return (
    <Alert
      size="full"
      appearance="soft"
      tone="danger"
      leftIcon={{ name: 'warning-circle' }}
      title={title}
      text={text}
      action={{ text: action, onPress: () => onFix(broken) }}
      announce
    />
  );
}
