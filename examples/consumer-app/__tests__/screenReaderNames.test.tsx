/**
 * Every control only the app can name has its name: the library warns about one that has none, and
 * no screen may draw such a warning. The component pages check the same in pages.test.tsx.
 *
 * @format
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { StackActions } from '@react-navigation/native';
import { Modal } from '@tansuk/rott-ui';

import App from '../App';
import { navigationRef } from '../src/navigation';
import type { RootStackParamList } from '../src/navigation/types';
import { scenarioKeys } from '../test-utils/scenarioKeys';

/** Lets the stack and the overlays finish what they do with timers. */
const settle = () => act(() => new Promise<void>(done => setTimeout(done, 50)));

const open = async (name: keyof RootStackParamList, params?: object) => {
  act(() => navigationRef.dispatch(StackActions.push(name, params)));
  await settle();
};

const press = async (name: string) => {
  fireEvent.press(screen.getByRole('button', { name }));
  await settle();
};

let warnings: jest.SpyInstance;
beforeEach(() => {
  warnings = jest.spyOn(console, 'warn').mockImplementation(() => {});
  render(<App />);
});
afterEach(async () => {
  await act(async () => Modal.hideAllModal(() => true));
  warnings.mockRestore();
});

/**
 * The library logs each text once per test file, so the first screen that draws an unnamed
 * control fails, and later ones with the same problem pass until it is named.
 */
const expectNamed = () =>
  expect(
    warnings.mock.calls
      .map(([text]) => String(text))
      .filter(text => text.startsWith('[rott-ui]')),
  ).toEqual([]);

it.each(['Components', 'Apps', 'Flows', 'Theme'])(
  'names the controls of the %s tab',
  async tab => {
    await open('Tabs', { screen: tab });

    expectNamed();
  },
);

it('names the controls of the Wallet', async () => {
  await open('Wallet');
  await open('Cards');
  await press('Add a card');
  expect(screen.getByLabelText('Card number')).toBeTruthy();

  expectNamed();
});

it('names the controls of Send money', async () => {
  for (const step of [1, 2, 3, 4]) {
    await open('SendMoney', { step });
  }

  expectNamed();
});

it('names the controls of the Shop', async () => {
  await open('Shop');
  await open('Product', { id: 'lead' });
  for (const step of [1, 2, 3]) {
    await open('Checkout', { step });
  }

  expectNamed();
});

it('names the controls of the Account', async () => {
  await open('Account');
  await open('Inbox');
  for (const step of [1, 2, 3]) {
    await open('SignIn', { step });
  }

  expectNamed();
});

/** Every library check, in the order of the menu. */
const checks = [...scenarioKeys, 'iphone-duo'];

it('names the controls of the library checks menu, which has every check below', async () => {
  await open('Checks');

  expect(
    screen.getAllByTestId(/^scenario-/).map(node => node.props.testID),
  ).toEqual(checks.map(key => `scenario-${key}`));
  expectNamed();
});

// One test each: all of them in one took longer than Jest's limit on a slow CI runner.
it.each(checks)('names the controls of the %s check', async key => {
  await open('Checks');
  fireEvent.press(screen.getByTestId(`scenario-${key}`));
  await settle();
  expect(screen.queryByTestId(`scenario-${key}`)).toBeNull();

  expectNamed();
});
