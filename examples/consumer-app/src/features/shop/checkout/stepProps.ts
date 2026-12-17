import type { CheckoutDraft } from './draft';

/** A change to the draft, or one worked out from the newest draft (for nested values). */
export type DraftChange =
  | Partial<CheckoutDraft>
  | ((current: CheckoutDraft) => Partial<CheckoutDraft>);

/** What every form step gets: the draft and a way to change it. A step keeps nothing of its own. */
export interface StepProps {
  draft: CheckoutDraft;
  update(change: DraftChange): void;
}
