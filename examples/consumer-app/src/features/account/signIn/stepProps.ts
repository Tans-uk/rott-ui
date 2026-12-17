import type { SignInDraft } from './draft';

/** What every step gets: the draft and a way to change it. A step keeps nothing of its own. */
export interface StepProps {
  draft: SignInDraft;
  update(change: Partial<SignInDraft>): void;
}
