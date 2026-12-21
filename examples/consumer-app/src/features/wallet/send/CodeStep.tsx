import React from 'react';

import { CodeEntry } from '../../../ui/CodeEntry';
import type { StepProps } from './stepProps';

/** Step 4: the six-digit code, and when it was sent, kept in the draft to survive a remount. */
export function CodeStep({ draft, update }: StepProps) {
  return (
    <CodeEntry
      value={draft.code}
      onChangeText={code => update({ code })}
      sentAt={draft.codeSentAt}
      onSent={codeSentAt => update({ codeSentAt })}
    />
  );
}
