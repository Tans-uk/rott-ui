import React from 'react';

import { Alert } from '@tansuk/rott-ui';

import { formatMoney } from '../../../data/money';
import { useDemo } from '../../../data/store';
import { useText } from '../../../i18n/LanguageProvider';
import { checkAmount, type SendDraft } from './draft';

interface StepProblemProps {
  /** The earlier step that is no longer valid: 1, who; 2, how much. */
  broken: number;
  draft: SendDraft;
  /** Goes to that step. */
  onFix(step: number): void;
}

/**
 * Says on the review or the code step why the person cannot go on, and takes them to the step to
 * fix: the balance dropped below the amount, or there is no recipient or no amount.
 */
export function StepProblem({ broken, draft, onFix }: StepProblemProps) {
  const t = useText().send;
  const { balance } = useDemo().state;
  const over = broken === 2 && checkAmount(draft, balance).kind === 'over';

  const { title, text, action } =
    broken === 1
      ? { title: t.noRecipient, text: t.noRecipientText, action: t.chooseRecipient }
      : over
      ? {
          title: t.overTitle,
          text: t.overText(formatMoney(balance)),
          action: t.changeAmount,
        }
      : { title: t.noAmount, text: t.noAmountText, action: t.changeAmount };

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
