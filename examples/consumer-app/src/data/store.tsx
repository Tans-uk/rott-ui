import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type PropsWithChildren,
} from 'react';

import type { ProductId } from '../navigation/types';
import type { Cents } from './money';
import { bornProblem, cleanName, nameProblem, type Day } from './person';
import {
  DELIVERY,
  FREE_DELIVERY_FROM,
  nobody,
  products,
  seed,
  type CardState,
  type CartLine,
  type DemoState,
  type OptionId,
  type SlotId,
} from './seed';

export type { DemoState } from './seed';

export type DemoAction =
  | {
      type: 'sendMoney';
      to: string;
      amount: Cents;
      note: string;
      favourite: boolean;
    }
  | { type: 'setQuantity'; id: ProductId; option?: OptionId; quantity: number }
  /** Adds to the line of the same product and option, or starts one. */
  | { type: 'addToCart'; id: ProductId; option?: OptionId; quantity: number }
  /** Fills an empty cart with the lead and the bowl, for a checkout opened at a later step. */
  | { type: 'sampleCart' }
  | { type: 'toggleFavourite'; id: ProductId }
  /**
   * Pays the cart from the wallet, with a card typed in (`card`), or with an added card (`saved`,
   * whose id is `card`). Only the wallet lowers the balance.
   */
  | {
      type: 'placeOrder';
      pay: 'wallet' | 'card' | 'saved';
      card?: string;
      slot: SlotId;
    }
  | { type: 'setCard'; change: Partial<CardState> }
  /** Keeps the last four digits and the expiry ("MM/YY"); nothing else of the card. */
  | { type: 'addCard'; last4: string; expires: string }
  /**
   * Signs in with a name that has a letter and the date of birth of someone 18 or older on
   * `today`, the calendar day on the phone; the address stays as it is.
   */
  | {
      type: 'signIn';
      name: string;
      phone: string;
      born: Day | null;
      news: boolean;
      today: Day;
    }
  /**
   * Forgets the person and their settings; the money, the cards (the Everyday card and the ones
   * added), the cart and the messages stay.
   */
  | { type: 'signOut' }
  /** The sample photo in or out; there is no camera or photo library in the demo. */
  | { type: 'setPhoto'; on: boolean }
  | { type: 'read'; id: string }
  | { type: 'readAll' }
  | { type: 'setAlert'; key: 'payments' | 'haptics'; on: boolean };

export interface CartTotals {
  subtotal: Cents;
  delivery: Cents;
  total: Cents;
  /** How much more makes delivery free; 0 when it is free or the cart is empty. */
  toFreeDelivery: Cents;
}

/** What the cart costs. Delivery is free from $50, otherwise $5; an empty cart costs nothing. */
export function cartTotals(cart: CartLine[]): CartTotals {
  const subtotal = cart.reduce(
    (sum, line) => sum + products[line.id].price * line.quantity,
    0,
  );
  const free = subtotal === 0 || subtotal >= FREE_DELIVERY_FROM;
  const delivery = free ? 0 : DELIVERY;

  return {
    subtotal,
    delivery,
    total: subtotal + delivery,
    toFreeDelivery: free ? 0 : FREE_DELIVERY_FROM - subtotal,
  };
}

/** The most of one line the cart holds. */
export const MAX_QUANTITY = 99;

const sameLine = (line: CartLine, id: ProductId, option?: OptionId) =>
  line.id === id && line.option === option;

/**
 * The option a line of this product can have: none for a product without a choice, and the
 * product's own first choice for an option that is not one of its own.
 */
export function ownOption(
  id: ProductId,
  option?: OptionId,
): OptionId | undefined {
  const choice = products[id].choice;
  if (!choice) {
    return undefined;
  }

  return option && choice.options.includes(option) ? option : choice.initial;
}

/** How many of one product and option the cart holds. */
export function quantityIn(
  cart: CartLine[],
  id: ProductId,
  option?: OptionId,
): number {
  const own = ownOption(id, option);

  return cart.find(line => sameLine(line, id, own))?.quantity ?? 0;
}

/**
 * The cart with one line set to `quantity`, which is a whole number: at zero the line goes. The
 * same cart when the line already holds that many.
 */
function withQuantity(
  cart: CartLine[],
  id: ProductId,
  option: OptionId | undefined,
  quantity: number,
): CartLine[] {
  const capped = Math.max(Math.min(quantity, MAX_QUANTITY), 0);
  if (
    capped === (cart.find(line => sameLine(line, id, option))?.quantity ?? 0)
  ) {
    return cart;
  }
  if (capped === 0) {
    return cart.filter(line => !sameLine(line, id, option));
  }

  return cart.some(line => sameLine(line, id, option))
    ? cart.map(line =>
        sameLine(line, id, option) ? { ...line, quantity: capped } : line,
      )
    : [...cart, { id, ...(option ? { option } : null), quantity: capped }];
}

/**
 * Every change to the demo data. Pure: an action that cannot happen (more than the balance, an
 * empty cart, an amount or a quantity that is not a whole number, a payment while the Everyday card
 * is frozen) returns the same state object, so nothing renders again.
 */
export function reduce(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case 'sendMoney': {
      const { to, amount, note, favourite } = action;
      // A frozen card declines payments, as Cards says when it is frozen.
      if (
        state.card.frozen ||
        !Number.isSafeInteger(amount) ||
        amount <= 0 ||
        amount > state.balance
      ) {
        return state;
      }

      const contact = state.contacts.find(c => c.name === to);
      const contacts = !favourite
        ? state.contacts
        : contact
          ? state.contacts.map(c =>
              c === contact ? { ...c, favourite: true } : c,
            )
          : [
              ...state.contacts,
              {
                name: to,
                tone: 'neutral' as const,
                note: 'newContact' as const,
                favourite: true,
              },
            ];

      return {
        ...state,
        balance: state.balance - amount,
        contacts,
        transactions: [
          {
            id: `t-new-${state.next}`,
            title: { name: to },
            tone: contact?.tone ?? 'neutral',
            day: { kind: 'now' },
            amount: -amount,
            ...(note.trim() ? { note: note.trim() } : null),
          },
          ...state.transactions,
        ],
        next: state.next + 1,
      };
    }

    case 'setQuantity': {
      const { id, quantity } = action;
      if (!Number.isSafeInteger(quantity)) {
        return state;
      }
      const cart = withQuantity(
        state.cart,
        id,
        ownOption(id, action.option),
        quantity,
      );

      return cart === state.cart ? state : { ...state, cart };
    }

    case 'addToCart': {
      const { id, quantity } = action;
      if (!Number.isSafeInteger(quantity) || quantity <= 0) {
        return state;
      }
      const option = ownOption(id, action.option);
      const cart = withQuantity(
        state.cart,
        id,
        option,
        quantityIn(state.cart, id, option) + quantity,
      );

      return cart === state.cart ? state : { ...state, cart };
    }

    case 'sampleCart':
      return state.cart.length > 0 ? state : { ...state, cart: seed.cart };

    case 'toggleFavourite':
      return {
        ...state,
        favourites: state.favourites.includes(action.id)
          ? state.favourites.filter(id => id !== action.id)
          : [...state.favourites, action.id],
      };

    case 'placeOrder': {
      const { total } = cartTotals(state.cart);
      const fromWallet = action.pay === 'wallet';
      // The wallet pays with the Everyday card, which declines while it is frozen.
      if (
        total === 0 ||
        (fromWallet && (state.card.frozen || total > state.balance)) ||
        (action.pay === 'saved' &&
          !state.cards.some(card => card.id === action.card))
      ) {
        return state;
      }

      return {
        ...state,
        cart: [],
        balance: fromWallet ? state.balance - total : state.balance,
        transactions: fromWallet
          ? [
              {
                id: `t-new-${state.next}`,
                title: { text: 'shopOrder' },
                tone: 'primary',
                day: { kind: 'now' },
                amount: -total,
              },
              ...state.transactions,
            ]
          : state.transactions,
        messages: [
          {
            id: `m-new-${state.next}`,
            kind: 'order',
            tone: 'primary',
            unread: true,
            total,
            slot: action.slot,
          },
          ...state.messages,
        ],
        next: state.next + 1,
      };
    }

    case 'setCard':
      return { ...state, card: { ...state.card, ...action.change } };

    case 'addCard':
      return {
        ...state,
        cards: [
          ...state.cards,
          {
            id: `card-${state.next}`,
            last4: action.last4,
            expires: action.expires,
          },
        ],
        next: state.next + 1,
      };

    case 'signIn': {
      const name = cleanName(action.name);
      if (
        nameProblem(name) !== null ||
        bornProblem(action.born, action.today) !== null
      ) {
        return state;
      }

      return {
        ...state,
        user: {
          ...state.user,
          signedIn: true,
          name,
          phone: action.phone,
          born: action.born,
          news: action.news,
          photo: false,
        },
      };
    }

    case 'signOut':
      return {
        ...state,
        user: { ...nobody, address: state.user.address },
        alerts: seed.alerts,
      };

    case 'setPhoto':
      return state.user.photo === action.on
        ? state
        : { ...state, user: { ...state.user, photo: action.on } };

    case 'read':
      return {
        ...state,
        messages: state.messages.map(m =>
          m.id === action.id && m.unread ? { ...m, unread: false } : m,
        ),
      };

    case 'readAll':
      return {
        ...state,
        messages: state.messages.map(m =>
          m.unread ? { ...m, unread: false } : m,
        ),
      };

    case 'setAlert':
      return {
        ...state,
        alerts: { ...state.alerts, [action.key]: action.on },
      };
  }
}

type Demo = {
  state: DemoState;
  dispatch: Dispatch<DemoAction>;
  /**
   * Applies an action at once and says whether it changed anything. It reads the newest data, even
   * one the screen has not drawn yet, so a screen that shows a result decides on what really
   * happened: money that could not move returns `false`.
   */
  run(action: DemoAction): boolean;
  /** The newest data, ahead of the render, as `run` sees it. */
  read(): DemoState;
};

const DemoContext = createContext<Demo | null>(null);

/**
 * The demo data, in memory until the app closes. It lives above RottProvider, which remounts when
 * the coat or the language changes, so the data survives both.
 */
export function DemoProvider({
  children,
  initial = seed,
}: PropsWithChildren<{ initial?: DemoState }>) {
  const [state, setState] = useState(initial);
  // The newest data, ahead of the render: two actions in one go build on each other.
  const latest = useRef(state);

  const run = useCallback((action: DemoAction) => {
    const next = reduce(latest.current, action);
    if (next === latest.current) {
      return false;
    }
    latest.current = next;
    setState(next);

    return true;
  }, []);
  const dispatch = useCallback(
    (action: DemoAction) => {
      run(action);
    },
    [run],
  );
  const read = useCallback(() => latest.current, []);
  const value = useMemo(
    () => ({ state, dispatch, run, read }),
    [state, dispatch, run, read],
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo(): Demo {
  const demo = useContext(DemoContext);
  if (!demo) {
    throw new Error('useDemo needs a DemoProvider above it');
  }

  return demo;
}
