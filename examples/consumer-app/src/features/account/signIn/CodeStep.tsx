import React from 'react';

import { useText } from '../../../i18n/LanguageProvider';
import { CodeEntry } from '../../../ui/CodeEntry';
import { shownPhone } from '../../../data/person';
import { StepTitle } from './StepTitle';
import type { StepProps } from './stepProps';

/** Step 2: the six-digit code, kept in the draft so that it survives a remount. */
export function CodeStep({ draft, update }: StepProps) {
  const t = useText().signIn;

  return (
    <>
      <StepTitle title={t.codeTitle} />
      <CodeEntry
        sent={t.codeSent(shownPhone(draft.phone))}
        value={draft.code}
        onChangeText={code => update({ code })}
      />
    </>
  );
}
