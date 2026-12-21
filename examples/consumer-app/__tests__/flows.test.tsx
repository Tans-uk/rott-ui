/**
 * The Flows tab: Send money, Checkout and Sign in, each step a button that opens the workflow at
 * that step, and Start, which opens the first.
 *
 * @format
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { AppContent, AppProviders } from '../App';
import { useDemo } from '../src/data/store';
import { useLanguage } from '../src/i18n/LanguageProvider';
import { navigationRef } from '../src/navigation';
import { coatNames } from '../src/theme/coats';
import { useCoat } from '../src/theme/CoatProvider';
import { textPairs } from '../test-utils/pairs';

let demo: ReturnType<typeof useDemo> | undefined;
let language: ReturnType<typeof useLanguage> | undefined;
let coat: ReturnType<typeof useCoat> | undefined;
const Probe = () => {
  demo = useDemo();
  language = useLanguage();
  coat = useCoat();

  return null;
};

/** Lets a workflow finish what it does on its own after it opens. */
const settle = () => act(() => new Promise<void>(done => setTimeout(done, 50)));

const openFlows = async () => {
  render(
    <AppProviders>
      <Probe />
      <AppContent />
    </AppProviders>,
  );
  fireEvent.press(screen.getByRole('tab', { name: 'Flows' }));
  // The tab bar finishes switching on a short timer of its own.
  await act(() => new Promise<void>(done => setTimeout(done, 50)));
};

const top = () => {
  const state = navigationRef.getRootState();

  return state?.routes[state.index];
};
const routes = () => navigationRef.getRootState()?.routes.map(r => r.name);
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const press = async (name: string | RegExp) => {
  fireEvent.press(button(name));
  await settle();
};
const field = (label: string) =>
  screen.getAllByLabelText(label).find(node => node.props.onChangeText)!;
const flowsSelected = () =>
  screen.getByRole('tab', { name: 'Flows' }).props.accessibilityState?.selected;
/** Some text or a field's name, whichever the step shows it as. */
const shows = (seen: string | RegExp) =>
  screen.queryAllByText(seen).length +
    (typeof seen === 'string' ? screen.queryAllByLabelText(seen).length : 0) >
  0;

type Case = [
  button: string,
  route: 'SendMoney' | 'Checkout' | 'SignIn',
  step: number,
  counter: string | null,
  seen: (string | RegExp)[],
];

/** The 12 steps: the button, the screen and step it opens, its counter, and what it shows. */
const steps: Case[] = [
  [
    'Send money, step 1: Choose who',
    'SendMoney',
    1,
    'Step 1 of 4',
    ['Search contacts'],
  ],
  [
    'Send money, step 2: Set the amount',
    'SendMoney',
    2,
    'Step 2 of 4',
    ['Quick amounts'],
  ],
  [
    'Send money, step 3: Check the details',
    'SendMoney',
    3,
    'Step 3 of 4',
    ['You are sending', 'To, Jonas Okafor'],
  ],
  [
    'Send money, step 4: Type the code',
    'SendMoney',
    4,
    'Step 4 of 4',
    ['Confirmation code'],
  ],
  [
    'Send money, step 5: Payment sent',
    'SendMoney',
    5,
    null,
    ['Payment sent', 'Jonas Okafor received $40.00.'],
  ],
  [
    'Checkout, step 1: Review the cart',
    'Checkout',
    1,
    'Step 1 of 3',
    ['Subtotal'],
  ],
  [
    'Checkout, step 2: Add an address',
    'Checkout',
    2,
    'Step 2 of 3',
    ['Address', 'Delivery time'],
  ],
  ['Checkout, step 3: Pay', 'Checkout', 3, 'Step 3 of 3', [/^Pay \$/]],
  ['Checkout, step 4: Order placed', 'Checkout', 4, null, ['Order placed']],
  [
    'Sign in, step 1: Enter a number',
    'SignIn',
    1,
    'Step 1 of 3',
    ['What is your number?'],
  ],
  [
    'Sign in, step 2: Type the code',
    'SignIn',
    2,
    'Step 2 of 3',
    ['Nobody is looking'],
  ],
  [
    'Sign in, step 3: Say who you are',
    'SignIn',
    3,
    'Step 3 of 3',
    ['Nice to meet you', 'Full name'],
  ],
];

describe('every step', () => {
  it.each(steps)(
    '%s opens %s at step %i',
    async (name, route, step, counter, seen) => {
      await openFlows();

      await press(name);

      expect(top()?.name).toBe(route);
      expect((top()?.params as { step?: number } | undefined)?.step).toBe(step);
      if (counter) {
        expect(screen.getByText(counter)).toBeTruthy();
      } else {
        expect(screen.queryByText(/^Step \d of \d$/)).toBeNull();
      }
      for (const text of seen) {
        expect(shows(text)).toBe(true);
      }
    },
  );

  it('opens one screen when a step is pressed twice at once', async () => {
    await openFlows();
    const step = button('Checkout, step 2: Add an address');

    act(() => {
      fireEvent.press(step);
      fireEvent.press(step);
    });

    expect(routes()).toEqual(['Tabs', 'Checkout']);
  });

  it.each([
    ['Checkout, step 2: Add an address', 'Checkout'],
    ['Send money, step 3: Check the details', 'SendMoney'],
  ])(
    'opens one screen when %s is pressed again once the first has drawn',
    async (name, route) => {
      await openFlows();
      const step = button(name);

      // The second tap of a slow double tap: the workflow has drawn and written its draft into
      // its params by then.
      fireEvent.press(step);
      await settle();
      expect((top()?.params as { draft?: unknown }).draft).toBeDefined();
      fireEvent.press(step);
      await settle();

      expect(routes()).toEqual(['Tabs', route]);
    },
  );
});

/**
 * What each step says it shows: only components its code draws (checked by hand against the
 * steps on 2026-12-19). Change a step, and check its line here.
 */
const uses: [button: string, hint: string][] = [
  ['Send money, step 1: Choose who', 'Shows CommonItem and Input'],
  ['Send money, step 2: Set the amount', 'Shows Input, Chip and Alert'],
  ['Send money, step 3: Check the details', 'Shows CommonItemGroup'],
  ['Send money, step 4: Type the code', 'Shows Input and useTimer'],
  ['Send money, step 5: Payment sent', 'Shows EmptyState and Footer'],
  ['Checkout, step 1: Review the cart', 'Shows Icon, Alert and Footer'],
  ['Checkout, step 2: Add an address', 'Shows Input, Modal and ToggleRow'],
  ['Checkout, step 3: Pay', 'Shows CommonItem and Input'],
  ['Checkout, step 4: Order placed', 'Shows EmptyState and Footer'],
  ['Sign in, step 1: Enter a number', 'Shows Input and Button'],
  ['Sign in, step 2: Type the code', 'Shows Input and useTimer'],
  ['Sign in, step 3: Say who you are', 'Shows Avatar and ToggleRow'],
];

describe('the components a step names', () => {
  it.each(uses)('%s: %s', async (name, hint) => {
    await openFlows();

    expect(screen.getByRole('button', { name }).props.accessibilityHint).toBe(
      hint,
    );
  });
});

describe('Start', () => {
  it.each([
    ['Start Send money', 'SendMoney', 'Step 1 of 4', 'Continue'],
    ['Start Sign in', 'SignIn', 'Step 1 of 3', 'Send the code'],
  ])(
    '%s opens the first step, with nothing filled in',
    async (name, route, counter, next) => {
      await openFlows();

      await press(name);

      expect(top()?.name).toBe(route);
      expect(top()?.params).toBeUndefined();
      expect(screen.getByText(counter)).toBeTruthy();
      expect(button(next)).toBeDisabled();
    },
  );

  it('Start Checkout opens the cart as it is', async () => {
    await openFlows();
    const cart = demo!.state.cart;

    await press('Start Checkout');

    expect(top()?.name).toBe('Checkout');
    expect(screen.getByText('Step 1 of 3')).toBeTruthy();
    expect(demo!.state.cart).toBe(cart);
  });
});

describe('the results', () => {
  it('Send money opens as a payment already made, and no money moves', async () => {
    await openFlows();
    const before = demo!.state;

    await press('Send money, step 5: Payment sent');

    expect(screen.getByText('Payment sent')).toBeTruthy();
    expect(demo!.state.balance).toBe(before.balance);
    expect(demo!.state.transactions).toBe(before.transactions);
    expect(demo!.state.messages).toBe(before.messages);
  });

  it('Checkout opens as an order already placed: nothing is ordered and the cart stays', async () => {
    await openFlows();
    const before = demo!.state;

    await press('Checkout, step 4: Order placed');

    expect(screen.getByText('Order placed')).toBeTruthy();
    expect(demo!.state).toBe(before);
  });

  it('Checkout opened at its result with an empty cart leaves the cart empty', async () => {
    await openFlows();
    act(() => {
      for (const line of demo!.state.cart) {
        demo!.run({
          type: 'setQuantity',
          id: line.id,
          option: line.option,
          quantity: 0,
        });
      }
    });
    expect(demo!.state.cart).toEqual([]);

    await press('Checkout, step 4: Order placed');

    expect(screen.getByText('Order placed')).toBeTruthy();
    expect(demo!.state.cart).toEqual([]);
  });
});

describe('coming back', () => {
  it('a draft from an earlier visit does not come back in', async () => {
    await openFlows();
    await press('Send money, step 2: Set the amount');
    fireEvent.changeText(field('Amount'), '12');
    await settle();
    await press('Previous step');
    await press('Back');
    expect(routes()).toEqual(['Tabs']);

    await press('Send money, step 3: Check the details');

    expect(screen.getAllByText('$40.00').length).toBeGreaterThan(0);
    expect(screen.queryByText('$12.00')).toBeNull();
  });

  it('going back from a workflow lands on Flows, at the same place', async () => {
    await openFlows();
    const scroll = screen.getByTestId('flows-scroll');

    await press('Checkout, step 3: Pay');
    await press('Previous step');
    await press('Previous step');
    await press('Back');

    expect(routes()).toEqual(['Tabs']);
    expect(flowsSelected()).toBe(true);
    // The same scroll view: Flows was not drawn anew, so it is where the person left it.
    expect(screen.getByTestId('flows-scroll')).toBe(scroll);
  });

  it('keeps the place on Flows when the language changed inside the workflow', async () => {
    await openFlows();
    fireEvent(screen.getByTestId('flows-scroll'), 'scrollEndDrag', {
      nativeEvent: { contentOffset: { x: 0, y: 300 } },
    });

    await press('Start Checkout');
    act(() => language?.setLanguage('tr'));
    await settle();
    await press('Geri');

    expect(routes()).toEqual(['Tabs']);
    expect(flowsSelected()).toBe(true);
    expect(screen.getByTestId('flows-scroll').props.contentOffset).toEqual({
      x: 0,
      y: 300,
    });
  });
});

describe('leaving a workflow opened from Flows', () => {
  const selectedTab = () =>
    ['Components', 'Apps', 'Flows', 'Theme'].filter(
      name =>
        screen.getByRole('tab', { name }).props.accessibilityState?.selected,
    );
  /** The tab bar finishes switching on a short timer of its own. */
  const tabsSettle = () => settle();

  it('"Done" lands on the Wallet, with only the tabs behind it, Flows among them', async () => {
    await openFlows();
    await press('Send money, step 5: Payment sent');

    await press('Done');

    expect(routes()).toEqual(['Tabs', 'Wallet']);
    act(() => navigationRef.goBack());
    await tabsSettle();
    expect(routes()).toEqual(['Tabs']);
    expect(selectedTab()).toEqual(['Flows']);
  });

  it("the Wallet's close button then lands on the Apps tab, with nothing behind it", async () => {
    await openFlows();
    await press('Send money, step 5: Payment sent');
    await press('Done');

    await press('Back to apps');
    await tabsSettle();

    expect(routes()).toEqual(['Tabs']);
    expect(selectedTab()).toEqual(['Apps']);
  });

  it('"Back to shop" lands on the Shop, whose close button lands on the Apps tab', async () => {
    await openFlows();
    await press('Checkout, step 4: Order placed');

    await press('Back to shop');

    expect(routes()).toEqual(['Tabs', 'Shop']);
    expect(screen.queryByText('Order placed')).toBeNull();

    await press('Back to apps');
    await tabsSettle();

    expect(routes()).toEqual(['Tabs']);
    expect(selectedTab()).toEqual(['Apps']);
  });

  it('"See example apps" lands on the Apps tab, with nothing behind it', async () => {
    await openFlows();
    await press('Checkout, step 4: Order placed');

    await press('See example apps');
    await tabsSettle();

    expect(routes()).toEqual(['Tabs']);
    expect(selectedTab()).toEqual(['Apps']);
    expect(screen.queryByText('Order placed')).toBeNull();
  });
});

describe('in every coat and language', () => {
  it.each(coatNames)(
    'keeps to the colour pairs of the spec in %s, and stays English',
    async name => {
      await openFlows();
      act(() => coat?.setCoat(name));
      act(() => language?.setLanguage('tr'));

      expect(screen.getByText('Choose who')).toBeTruthy();
      const pairs = textPairs(screen.getByTestId('flows-scroll'));
      // Three titles, 12 numbers, 12 names, 12 notes and three Starts.
      expect(pairs).toHaveLength(42);
      expect(pairs.filter(p => !p.allowed)).toEqual([]);
    },
  );

  it('opens the workflow in the chosen language', async () => {
    await openFlows();
    act(() => language?.setLanguage('tr'));

    await press('Send money, step 2: Set the amount');

    expect(screen.getByText('Adım 2/4')).toBeTruthy();
  });
});
