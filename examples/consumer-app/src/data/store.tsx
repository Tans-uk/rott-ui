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
import {
  DELIVERY,
  FREE_DELIVERY_FROM,
  products,
  seed,
  type CardState,
  type CartLine,
  type DemoState,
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
  | { type: 'setQuantity'; id: ProductId; length?: string; quantity: number }
  | { type: 'placeOrder'; pay: 'wallet' | 'card'; slot: SlotId }
  | { type: 'setCard'; change: Partial<CardState> }
  | { type: 'addCard'; last4: string }
  | { type: 'signIn'; name: string; news: boolean }
  | { type: 'signOut' }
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

const sameLine = (line: CartLine, id: ProductId, length?: string) =>
  line.id === id && line.length === length;

/**
 * Every change to the demo data. Pure: an action that cannot happen (more than the balance, an
 * empty cart, an amount or a quantity that is not a whole number) returns the same state object,
 * so nothing renders again.
 */
export function reduce(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case 'sendMoney': {
      const { to, amount, note, favourite } = action;
      if (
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
        ? state.contacts.map(c => (c === contact ? { ...c, favourite: true } : c))
        : [
            ...state.contacts,
            { name: to, tone: 'neutral' as const, note: 'newContact' as const, favourite: true },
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
      const { id, length } = action;
      if (!Number.isSafeInteger(action.quantity)) {
        return state;
      }
      const quantity = Math.min(action.quantity, MAX_QUANTITY);

      const exists = state.cart.some(line => sameLine(line, id, length));
      const cart =
        quantity <= 0
          ? state.cart.filter(line => !sameLine(line, id, length))
          : exists
          ? state.cart.map(line =>
              sameLine(line, id, length) ? { ...line, quantity } : line,
            )
          : [...state.cart, { id, ...(length ? { length } : null), quantity }];

      return { ...state, cart };
    }

    case 'placeOrder': {
      const { total } = cartTotals(state.cart);
      const fromWallet = action.pay === 'wallet';
      if (total === 0 || (fromWallet && total > state.balance)) {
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
      return { ...state, cards: [...state.cards, action.last4] };

    case 'signIn':
      return {
        ...state,
        user: { signedIn: true, name: action.name, news: action.news },
      };

    case 'signOut':
      return { ...state, user: { ...state.user, signedIn: false } };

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
  const value = useMemo(
    () => ({ state, dispatch, run }),
    [state, dispatch, run],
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
