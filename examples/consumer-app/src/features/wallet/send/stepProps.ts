import type { SendDraft } from './draft';

/** What every step gets: the draft and a way to change it. A step keeps nothing of its own. */
export interface StepProps {
  draft: SendDraft;
  update(change: Partial<SendDraft>): void;
}
