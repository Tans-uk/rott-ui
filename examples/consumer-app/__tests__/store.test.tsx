/**
 * The demo data: one in-memory store whose actions have effects across the apps.
 *
 * @format
 */

import React from 'react';
import { act, render } from '@testing-library/react-native';

import { AppProviders, AppTheme } from '../App';
import { seed } from '../src/data/seed';
import {
  cartTotals,
  reduce,
  useDemo,
  type DemoAction,
  type DemoState,
} from '../src/data/store';
import { useCoat } from '../src/theme/CoatProvider';
import { useLanguage } from '../src/i18n/LanguageProvider';

const run = (...actions: DemoAction[]): DemoState =>
  actions.reduce(reduce, seed);

const send = (amount: number): DemoAction => ({
  type: 'sendMoney',
  to: 'Jonas Okafor',
  amount,
  note: 'Dinner',
  favourite: false,
});

describe('the start', () => {
  it('has the balance and a cart with the lead and the bowl', () => {
    expect(seed.balance).toBe(421860);
    expect(seed.cart).toEqual([
      { id: 'lead', option: '1.2m', quantity: 1 },
      { id: 'bowl', option: 'medium', quantity: 1 },
    ]);
  });

  it('lists the transactions of the canvas, newest first', () => {
    expect(seed.transactions.map(t => t.amount)).toEqual([
      -2340, 4000, -6210, 185000, -4500, 1850,
    ]);
    expect(seed.transactions.filter(t => t.pending)).toHaveLength(1);
  });
});

describe('sendMoney', () => {
  it('lowers the balance and adds the transaction on top', () => {
    const state = run(send(4000));

    expect(state.balance).toBe(417860);
    expect(state.transactions).toHaveLength(seed.transactions.length + 1);
    expect(state.transactions[0]).toMatchObject({
      title: { name: 'Jonas Okafor' },
      amount: -4000,
      day: { kind: 'now' },
      note: 'Dinner',
    });
  });

  it('allows the whole balance', () => {
    expect(run(send(421860)).balance).toBe(0);
  });

  it('leaves everything as it was above the balance, at zero or below', () => {
    expect(run(send(421861))).toBe(seed);
    expect(run(send(0))).toBe(seed);
    expect(run(send(-100))).toBe(seed);
  });

  it.each([
    ['not a number', NaN],
    ['a fraction of a cent', 40.5],
    ['infinite', Infinity],
    ['beyond the safe integers', Number.MAX_SAFE_INTEGER + 2],
  ])('leaves everything as it was for an amount that is %s', (_, amount) => {
    expect(run(send(amount))).toBe(seed);
  });

  it('gives every new transaction its own id', () => {
    const ids = run(send(100), send(100)).transactions.map(t => t.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('keeps a favourite, once', () => {
    const fav = (to: string): DemoAction => ({
      ...(send(100) as Extract<DemoAction, { type: 'sendMoney' }>),
      to,
      favourite: true,
    });
    const state = run(fav('Priya Bose'), fav('Priya Bose'), fav('Ada Ross'));

    expect(state.contacts.filter(c => c.favourite).map(c => c.name)).toEqual([
      'Priya Bose',
      'Ada Ross',
    ]);
    expect(state.contacts.filter(c => c.name === 'Priya Bose')).toHaveLength(1);
  });
});

describe('cartTotals', () => {
  it('delivers free from $50', () => {
    // lead $38 + bowl $18 = $56
    expect(cartTotals(seed.cart)).toEqual({
      subtotal: 5600,
      delivery: 0,
      total: 5600,
      toFreeDelivery: 0,
    });
  });

  it('charges $5 below $50 and says how much is missing', () => {
    expect(cartTotals([{ id: 'lead', option: '1.2m', quantity: 1 }])).toEqual({
      subtotal: 3800,
      delivery: 500,
      total: 4300,
      toFreeDelivery: 1200,
    });
  });

  it('delivers free at exactly $50', () => {
    // lead $38 + toy $12
    expect(
      cartTotals([
        { id: 'lead', option: '1.2m', quantity: 1 },
        { id: 'toy', quantity: 1 },
      ]),
    ).toEqual({ subtotal: 5000, delivery: 0, total: 5000, toFreeDelivery: 0 });
  });

  it('charges $5 just below $50', () => {
    // two flasks, $48: the nearest the prices come to $50 from below
    expect(cartTotals([{ id: 'flask', quantity: 2 }])).toEqual({
      subtotal: 4800,
      delivery: 500,
      total: 5300,
      toFreeDelivery: 200,
    });
  });

  it('counts 99 of a product exactly', () => {
    expect(cartTotals([{ id: 'bed', option: 'large', quantity: 99 }])).toEqual({
      subtotal: 831600,
      delivery: 0,
      total: 831600,
      toFreeDelivery: 0,
    });
  });

  it('is all zero for an empty cart', () => {
    expect(cartTotals([])).toEqual({
      subtotal: 0,
      delivery: 0,
      total: 0,
      toFreeDelivery: 0,
    });
  });
});

describe('setQuantity', () => {
  it('changes a line, adds a new one, and removes one at zero', () => {
    const state = run(
      { type: 'setQuantity', id: 'lead', option: '1.2m', quantity: 3 },
      { type: 'setQuantity', id: 'lead', option: '2.4m', quantity: 1 },
      { type: 'setQuantity', id: 'bowl', option: 'medium', quantity: 0 },
    );

    expect(state.cart).toEqual([
      { id: 'lead', option: '1.2m', quantity: 3 },
      { id: 'lead', option: '2.4m', quantity: 1 },
    ]);
  });

  it.each([
    ['not a number', NaN],
    ['a fraction', 1.5],
    ['infinite', Infinity],
    ['negative infinity', -Infinity],
  ])('leaves the cart as it was for a quantity that is %s', (_, quantity) => {
    expect(run({ type: 'setQuantity', id: 'bowl', quantity })).toBe(seed);
    expect(run({ type: 'setQuantity', id: 'toy', quantity })).toBe(seed);
  });
});

describe('quantities', () => {
  it('stops at 99 of one line', () => {
    expect(
      run({ type: 'setQuantity', id: 'bowl', option: 'medium', quantity: 100 })
        .cart,
    ).toContainEqual({ id: 'bowl', option: 'medium', quantity: 99 });
    expect(
      run({ type: 'setQuantity', id: 'toy', quantity: 1000 }).cart,
    ).toContainEqual({ id: 'toy', quantity: 99 });
    expect(
      run({ type: 'setQuantity', id: 'toy', quantity: 99 }).cart,
    ).toContainEqual({ id: 'toy', quantity: 99 });
  });
});

describe('addToCart', () => {
  it('adds to the line of the same product and option, and starts a new line otherwise', () => {
    const state = run(
      { type: 'addToCart', id: 'lead', option: '1.2m', quantity: 2 },
      { type: 'addToCart', id: 'lead', option: '2.4m', quantity: 1 },
      { type: 'addToCart', id: 'toy', quantity: 3 },
    );

    expect(state.cart).toEqual([
      { id: 'lead', option: '1.2m', quantity: 3 },
      { id: 'bowl', option: 'medium', quantity: 1 },
      { id: 'lead', option: '2.4m', quantity: 1 },
      { id: 'toy', quantity: 3 },
    ]);
  });

  it('stops at 99', () => {
    const state = run(
      { type: 'addToCart', id: 'toy', quantity: 60 },
      { type: 'addToCart', id: 'toy', quantity: 60 },
    );

    expect(state.cart).toContainEqual({ id: 'toy', quantity: 99 });
  });

  it('changes nothing for a line already at 99', () => {
    const full = run({ type: 'addToCart', id: 'toy', quantity: 99 });

    expect(reduce(full, { type: 'addToCart', id: 'toy', quantity: 1 })).toBe(
      full,
    );
    expect(
      reduce(full, { type: 'setQuantity', id: 'toy', quantity: 120 }),
    ).toBe(full);
  });

  it('keeps only options that belong to the product', () => {
    const state = run(
      { type: 'addToCart', id: 'toy', option: '2.4m', quantity: 1 },
      { type: 'addToCart', id: 'lead', option: 'medium', quantity: 1 },
      { type: 'addToCart', id: 'bed', quantity: 1 },
    );

    expect(state.cart).toEqual([
      { id: 'lead', option: '1.2m', quantity: 2 },
      { id: 'bowl', option: 'medium', quantity: 1 },
      { id: 'toy', quantity: 1 },
      { id: 'bed', option: 'medium', quantity: 1 },
    ]);
    expect(
      run({ type: 'setQuantity', id: 'toy', option: 'large', quantity: 2 })
        .cart,
    ).toContainEqual({ id: 'toy', quantity: 2 });
  });

  it.each([0, -1, 1.5, NaN, Infinity])(
    'leaves the cart as it was for a quantity of %p',
    quantity => {
      expect(run({ type: 'addToCart', id: 'toy', quantity })).toBe(seed);
    },
  );
});

describe('sampleCart', () => {
  it('fills an empty cart with the lead and the bowl', () => {
    const empty = run(
      { type: 'setQuantity', id: 'lead', option: '1.2m', quantity: 0 },
      { type: 'setQuantity', id: 'bowl', option: 'medium', quantity: 0 },
    );

    expect(reduce(empty, { type: 'sampleCart' }).cart).toEqual(seed.cart);
  });

  it('leaves a cart with something in it', () => {
    expect(run({ type: 'sampleCart' })).toBe(seed);
  });
});

describe('favourites', () => {
  it('marks a product and unmarks it', () => {
    const on = run({ type: 'toggleFavourite', id: 'bed' });
    expect(on.favourites).toEqual(['bed']);
    expect(
      reduce(on, { type: 'toggleFavourite', id: 'bed' }).favourites,
    ).toEqual([]);
  });
});

describe('placeOrder', () => {
  const order = (pay: 'wallet' | 'card'): DemoAction => ({
    type: 'placeOrder',
    pay,
    slot: 'tomorrowMorning',
  });

  it('from the wallet: lowers the balance, adds a transaction and a message, empties the cart', () => {
    const state = run(order('wallet'));

    expect(state.balance).toBe(421860 - 5600);
    expect(state.transactions[0]).toMatchObject({
      title: { text: 'shopOrder' },
      amount: -5600,
    });
    expect(state.messages[0]).toMatchObject({
      kind: 'order',
      unread: true,
      total: 5600,
      slot: 'tomorrowMorning',
    });
    expect(state.cart).toEqual([]);
  });

  it('by card: leaves the balance and the transactions, still adds the message', () => {
    const state = run(order('card'));

    expect(state.balance).toBe(seed.balance);
    expect(state.transactions).toBe(seed.transactions);
    expect(state.messages[0]).toMatchObject({ kind: 'order', total: 5600 });
    expect(state.cart).toEqual([]);
  });

  it('does nothing for an empty cart, or from a wallet that cannot pay', () => {
    const empty = run(
      { type: 'setQuantity', id: 'lead', option: '1.2m', quantity: 0 },
      { type: 'setQuantity', id: 'bowl', option: 'medium', quantity: 0 },
    );
    expect(reduce(empty, order('wallet'))).toBe(empty);

    const poor = run(send(421860 - 100));
    expect(reduce(poor, order('wallet'))).toBe(poor);
  });
});

describe('a frozen Everyday card', () => {
  const frozen = run({ type: 'setCard', change: { frozen: true } });

  it('refuses to send money, and sends again once it is unfrozen', () => {
    expect(reduce(frozen, send(4000))).toBe(frozen);

    const thawed = reduce(frozen, {
      type: 'setCard',
      change: { frozen: false },
    });
    expect(reduce(thawed, send(4000)).balance).toBe(421860 - 4000);
  });

  it('refuses to pay an order from the wallet and leaves the cart, while another card pays', () => {
    const fromWallet = reduce(frozen, {
      type: 'placeOrder',
      pay: 'wallet',
      slot: 'tomorrowMorning',
    });
    expect(fromWallet).toBe(frozen);
    expect(fromWallet.cart).toEqual(seed.cart);

    const byCard = reduce(frozen, {
      type: 'placeOrder',
      pay: 'card',
      slot: 'tomorrowMorning',
    });
    expect(byCard.cart).toEqual([]);
    expect(byCard.balance).toBe(seed.balance);
  });
});

describe('cards, account and inbox', () => {
  it('freezes the card and adds cards, keeping only the last four digits and the expiry', () => {
    const state = run(
      { type: 'setCard', change: { frozen: true } },
      { type: 'addCard', last4: '4242', expires: '12/30' },
      { type: 'addCard', last4: '4242', expires: '01/31' },
    );

    expect(state.card).toEqual({
      frozen: true,
      online: true,
      contactless: true,
    });
    expect(state.cards).toEqual([
      { id: expect.any(String), last4: '4242', expires: '12/30' },
      { id: expect.any(String), last4: '4242', expires: '01/31' },
    ]);
    expect(state.cards[0].id).not.toBe(state.cards[1].id);
  });

  it('pays an order with an added card without touching the balance, and only with a card it has', () => {
    const withCard = run({ type: 'addCard', last4: '4242', expires: '12/30' });
    const id = withCard.cards[0].id;

    const paid = reduce(withCard, {
      type: 'placeOrder',
      pay: 'saved',
      card: id,
      slot: 'saturday',
    });
    expect(paid.balance).toBe(seed.balance);
    expect(paid.transactions).toBe(seed.transactions);
    expect(paid.cart).toEqual([]);
    expect(paid.messages[0]).toMatchObject({ kind: 'order', total: 5600 });

    const unknown = reduce(withCard, {
      type: 'placeOrder',
      pay: 'saved',
      card: 'no-such-card',
      slot: 'saturday',
    });
    expect(unknown).toBe(withCard);
  });

  it('keeps the added cards when the person signs out, like the money', () => {
    const withCard = run({ type: 'addCard', last4: '4242', expires: '12/30' });

    expect(reduce(withCard, { type: 'signOut' }).cards).toEqual(withCard.cards);
  });

  it('signs out and in again, keeping the address', () => {
    const out = reduce(
      run(
        { type: 'setAlert', key: 'haptics', on: true },
        { type: 'setPhoto', on: true },
      ),
      { type: 'signOut' },
    );
    expect(out.user).toEqual({
      signedIn: false,
      name: '',
      phone: '',
      born: null,
      news: false,
      photo: false,
      address: '14 Harbour Lane',
    });
    expect(out.alerts).toEqual(seed.alerts);

    const back = reduce(out, {
      type: 'signIn',
      name: '  Ada   Ross ',
      phone: '5550102030',
      born: '1990-05-14',
      news: true,
      today: '2026-12-17',
    });
    expect(back.user).toEqual({
      signedIn: true,
      name: 'Ada Ross',
      phone: '5550102030',
      born: '1990-05-14',
      news: true,
      photo: false,
      address: '14 Harbour Lane',
    });
  });

  it('signs nobody in without a name', () => {
    const out = run({ type: 'signOut' });
    const action = {
      type: 'signIn' as const,
      name: '   ',
      phone: '5550102030',
      born: '1990-05-14',
      news: false,
      today: '2026-12-17',
    };

    expect(reduce(out, action)).toBe(out);
  });

  it.each([
    ['no date of birth', null],
    ['a date of birth still to come', '2026-12-18'],
    ['someone younger than 18', '2008-12-18'],
    ['a day that does not exist', '2010-02-29'],
  ])('signs nobody in with %s', (_, born) => {
    const out = run({ type: 'signOut' });

    expect(
      reduce(out, {
        type: 'signIn',
        name: 'Ada Ross',
        phone: '5550102030',
        born,
        news: false,
        today: '2026-12-17',
      }),
    ).toBe(out);
  });

  it('signs in someone who turns 18 today', () => {
    const out = run({ type: 'signOut' });
    const back = reduce(out, {
      type: 'signIn',
      name: 'Ada Ross',
      phone: '5550102030',
      born: '2008-12-17',
      news: false,
      today: '2026-12-17',
    });

    expect(back.user.signedIn).toBe(true);
  });

  it('puts in and takes out the sample photo', () => {
    expect(run({ type: 'setPhoto', on: true }).user.photo).toBe(true);
    expect(
      run({ type: 'setPhoto', on: true }, { type: 'setPhoto', on: false }).user
        .photo,
    ).toBe(false);
  });

  it('marks one message read, then all', () => {
    const unread = (s: DemoState) =>
      s.messages.filter(m => m.unread).map(m => m.id);

    expect(unread(seed)).toEqual(['jonas', 'shipped']);
    expect(unread(run({ type: 'read', id: 'jonas' }))).toEqual(['shipped']);
    expect(unread(run({ type: 'readAll' }))).toEqual([]);
  });

  it('switches an alert', () => {
    expect(run({ type: 'setAlert', key: 'haptics', on: true }).alerts).toEqual({
      payments: true,
      haptics: true,
    });
  });
});

describe('the provider', () => {
  it('says whether an action changed anything, from the newest data', () => {
    let demo: ReturnType<typeof useDemo> | undefined;
    const Probe = () => {
      demo = useDemo();

      return null;
    };
    render(
      <AppProviders>
        <Probe />
      </AppProviders>,
    );

    const results: boolean[] = [];
    // Both before the provider renders again: the second sees what the first left.
    act(() => {
      results.push(demo!.run(send(421860 - 1000)));
      results.push(demo!.run(send(2000)));
    });

    expect(results).toEqual([true, false]);
    expect(demo?.state.balance).toBe(1000);
  });

  it('keeps the data when the coat or the language changes', () => {
    let mounts = 0;
    let demo: ReturnType<typeof useDemo> | undefined;
    let coat: ReturnType<typeof useCoat> | undefined;
    let language: ReturnType<typeof useLanguage> | undefined;
    const Probe = () => {
      React.useEffect(() => {
        mounts += 1;
      }, []);
      demo = useDemo();
      coat = useCoat();
      language = useLanguage();

      return null;
    };

    render(
      <AppProviders>
        <AppTheme>
          <Probe />
        </AppTheme>
      </AppProviders>,
    );

    act(() => demo?.dispatch(send(4000)));
    act(() => coat?.setCoat('Husky'));
    act(() => language?.setLanguage('tr'));

    // Below the library, so each change mounted it again.
    expect(mounts).toBe(3);
    expect(demo?.state.balance).toBe(417860);
  });
});
