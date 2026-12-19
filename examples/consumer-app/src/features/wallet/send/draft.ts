import { parseAmount, type Cents } from '../../../data/money';
import { CODE_LENGTH } from '../../../ui/CodeEntry';

/** The numbered steps of Send money; the result comes after them. */
export const SEND_STEPS = 4;

/** Characters of an IBAN as the library's field reports it: "TR" and 24 digits. */
const IBAN_LENGTH = 26;

/**
 * What the person has entered so far. It lives in the route's params, so it survives a remount
 * of the navigator (a coat or language change) and goes with the screen when the workflow ends.
 */
export interface SendDraft {
  how: 'contacts' | 'iban';
  query: string;
  /** The name of the chosen contact. */
  contact: string | null;
  /** As the library's IBAN field reports it: "TR" and the digits. */
  iban: string;
  holder: string;
  /** As typed; `parseAmount` reads it. */
  amount: string;
  note: string;
  favourite: boolean;
  code: string;
  /** When the code was sent (`Date.now()`), or `null` before one is; the wait counts from it. */
  codeSentAt: number | null;
  /** The money has moved; it never moves twice for one draft. */
  sent: boolean;
}

export const emptyDraft: SendDraft = {
  how: 'contacts',
  query: '',
  contact: null,
  iban: '',
  holder: '',
  amount: '',
  note: '',
  favourite: false,
  code: '',
  codeSentAt: null,
  sent: false,
};

/** For a workflow opened at a later step: the steps before it are filled in. */
export const sampleDraft: SendDraft = {
  ...emptyDraft,
  contact: 'Jonas Okafor',
  amount: '40.00',
};

/** Who gets the money: the chosen contact, or the account holder of the IBAN. */
export function recipient(draft: SendDraft): string {
  return draft.how === 'contacts' ? (draft.contact ?? '') : draft.holder.trim();
}

export type AmountCheck =
  | { kind: 'empty' }
  | { kind: 'unreadable' }
  | { kind: 'over' }
  | { kind: 'fine'; cents: Cents };

/** Whether the amount can be sent from this balance; equal to the balance is fine. */
export function checkAmount(draft: SendDraft, balance: Cents): AmountCheck {
  if (draft.amount.trim() === '') {
    return { kind: 'empty' };
  }

  const cents = parseAmount(draft.amount);
  if (cents === null) {
    return { kind: 'unreadable' };
  }
  if (cents === 0) {
    return { kind: 'empty' };
  }

  return cents > balance ? { kind: 'over' } : { kind: 'fine', cents };
}

/** Whether the values of one step alone are complete. */
function stepComplete(step: number, draft: SendDraft, balance: Cents): boolean {
  switch (step) {
    case 1:
      return draft.how === 'contacts'
        ? draft.contact !== null
        : draft.iban.length === IBAN_LENGTH && draft.holder.trim().length > 1;
    case 2:
      return checkAmount(draft, balance).kind === 'fine';
    case 3:
      return true;
    case 4:
      return draft.code.length === CODE_LENGTH && !draft.sent;
    default:
      return false;
  }
}

/**
 * The first step before `step` whose values are no longer valid, or `null`. The balance can drop
 * while the person is on the review or the code (money paid in the Shop), and a workflow opened
 * from outside may come without a recipient.
 */
export function brokenStep(
  step: number,
  draft: SendDraft,
  balance: Cents,
): number | null {
  for (let earlier = 1; earlier < step; earlier += 1) {
    if (!stepComplete(earlier, draft, balance)) {
      return earlier;
    }
  }

  return null;
}

/** Whether the person may go on from a step: it and every step before it are complete. */
export function canContinue(
  step: number,
  draft: SendDraft,
  balance: Cents,
): boolean {
  return (
    brokenStep(step, draft, balance) === null &&
    stepComplete(step, draft, balance)
  );
}
