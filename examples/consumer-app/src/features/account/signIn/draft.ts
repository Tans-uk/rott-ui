import { CODE_LENGTH } from '../../../ui/CodeEntry';
import {
  bornProblem,
  nameProblem,
  PHONE_DIGITS,
  type Day,
} from '../../../data/person';

/** The numbered steps of Sign in: the number, the code, the person. */
export const SIGN_IN_STEPS = 3;

/**
 * What the person has entered so far. It lives in the route's params, so it survives a remount
 * of the navigator (a coat or language change) and goes with the screen when the workflow ends.
 */
export interface SignInDraft {
  /** The ten digits after the leading 0. */
  phone: string;
  terms: boolean;
  code: string;
  /** When the code was sent (`Date.now()`), or `null` before one is; the wait counts from it. */
  codeSentAt: number | null;
  /** As typed; trimmed when it is kept. */
  name: string;
  born: Day | null;
  news: boolean;
  /** The person is signed in; the screen is on its way to Account. */
  finished: boolean;
}

export const emptyDraft: SignInDraft = {
  phone: '',
  terms: false,
  code: '',
  codeSentAt: null,
  name: '',
  born: null,
  news: false,
  finished: false,
};

/**
 * For a workflow opened at a later step: the steps before it are filled in, as on the canvas. The
 * date of birth is left for the person, so nothing is made up about them.
 */
export const sampleDraft = (step: number): SignInDraft => ({
  ...emptyDraft,
  phone: '5550102030',
  terms: true,
  code: step > 2 ? '123456' : '',
  name: 'Mara Lindqvist',
});

/** Whether the values of one step alone are complete, on a given calendar day. */
function stepComplete(step: number, draft: SignInDraft, today: Day): boolean {
  switch (step) {
    case 1:
      return draft.phone.length === PHONE_DIGITS && draft.terms;
    case 2:
      return draft.code.length === CODE_LENGTH;
    case 3:
      return (
        !draft.finished &&
        nameProblem(draft.name) === null &&
        bornProblem(draft.born, today) === null
      );
    default:
      return false;
  }
}

/** Whether the person may go on from a step: it and every step before it are complete. */
export function canContinue(
  step: number,
  draft: SignInDraft,
  today: Day,
): boolean {
  for (let earlier = 1; earlier <= step; earlier += 1) {
    if (!stepComplete(earlier, draft, today)) {
      return false;
    }
  }

  return true;
}
