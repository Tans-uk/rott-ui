import React from 'react';

import { CodeEntry } from '../../../ui/CodeEntry';
import type { StepProps } from './stepProps';

/** Step 4: the six-digit code, kept in the draft so that it survives a remount. */
export function CodeStep({ draft, update }: StepProps) {
  return (
    <CodeEntry value={draft.code} onChangeText={code => update({ code })} />
  );
}
