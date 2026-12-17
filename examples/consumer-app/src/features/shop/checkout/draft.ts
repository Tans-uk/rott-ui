import type { Cents } from '../../../data/money';
import type { CartLine, SavedCard, SlotId, User } from '../../../data/seed';
import { cartTotals } from '../../../data/store';
import { cardComplete, emptyCard, type CardValues } from '../../../ui/CardFields';

/** The numbered steps of Checkout; the result comes after them. */
export const CHECKOUT_STEPS = 3;

/** A way to pay: the wallet, another card typed in, or an added card. */
export type PayWay = 'wallet' | 'card' | `saved:${string}`;

/**
 * What the person has entered so far. It lives in the route's params, so it survives a remount
 * of the navigator (a coat or language change) and goes with the screen when the workflow ends.
 * The cart is not here: it is the store's, so it survives leaving the Shop.
 */
export interface CheckoutDraft {
  name: string;
  address: string;
  slot: SlotId;
  note: string;
  door: boolean;
  /** The wallet, a card typed in here, or an added card by its id. */
  pay: PayWay;
  card: CardValues;
  /** The order is placed; it is never placed twice for one draft. */
  paid: boolean;
}

/** The id of the added card a way to pay names, or `null` for the wallet and another card. */
export const savedCardOf = (pay: PayWay): string | null =>
  pay.startsWith('saved:') ? pay.slice('saved:'.length) : null;

/** A new checkout: the person's name and address, the first delivery time, the wallet. */
export const startDraft = (user: User): CheckoutDraft => ({
  name: user.name,
  address: user.address,
  slot: 'tomorrowMorning',
  note: '',
  door: true,
  pay: 'wallet',
  card: emptyCard,
  paid: false,
});

/** What the steps look at besides the draft. */
export interface CheckoutState {
  cart: CartLine[];
  balance: Cents;
  /** The Everyday card is frozen: the wallet cannot pay. */
  frozen: boolean;
  /** The cards the person added. */
  cards: SavedCard[];
}

/** Whether the values of one step alone are complete. */
function stepComplete(
  step: number,
  draft: CheckoutDraft,
  { cart, balance, frozen, cards }: CheckoutState,
): boolean {
  switch (step) {
    case 1:
      return cart.length > 0;
    case 2:
      return draft.name.trim().length > 1 && draft.address.trim().length > 3;
    case 3: {
      const saved = savedCardOf(draft.pay);

      return (
        !draft.paid &&
        (draft.pay === 'wallet'
          ? !frozen && cartTotals(cart).total <= balance
          : saved !== null
            ? cards.some(card => card.id === saved)
            : cardComplete(draft.card))
      );
    }
    default:
      return false;
  }
}

/** The first step before `step` whose values are no longer valid, or `null`. */
export function brokenStep(
  step: number,
  draft: CheckoutDraft,
  state: CheckoutState,
): number | null {
  for (let earlier = 1; earlier < step; earlier += 1) {
    if (!stepComplete(earlier, draft, state)) {
      return earlier;
    }
  }

  return null;
}

/** Whether the person may go on from a step: it and every step before it are complete. */
export function canContinue(
  step: number,
  draft: CheckoutDraft,
  state: CheckoutState,
): boolean {
  return (
    brokenStep(step, draft, state) === null && stepComplete(step, draft, state)
  );
}
