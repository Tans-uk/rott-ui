import React from 'react';

import { formatMoney, parseAmount } from '../../../data/money';
import { useText } from '../../../i18n/LanguageProvider';
import { ResultView } from '../../../ui/ResultView';
import { recipient, type SendDraft } from './draft';

interface ResultStepProps {
  draft: SendDraft;
  onDone(): void;
  onAgain(): void;
}

/** The result: the happy dog, "Payment sent", who received how much, then Done and Send another. */
export function ResultStep({ draft, onDone, onAgain }: ResultStepProps) {
  const t = useText().send;
  const amount = formatMoney(parseAmount(draft.amount) ?? 0);

  return (
    <ResultView
      title={t.sent}
      text={t.received(recipient(draft), amount)}
      primary={{ text: t.done, onPress: onDone }}
      secondary={{ text: t.again, onPress: onAgain }}
      about={draft}
    />
  );
}
