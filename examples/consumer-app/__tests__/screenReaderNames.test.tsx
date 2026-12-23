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

it('names the controls of every library check', async () => {
  await open('Checks');
  const checks = screen
    .getAllByTestId(/^scenario-/)
    .map(node => node.props.testID as string);
  expect(checks.length).toBeGreaterThan(0);

  for (const check of checks) {
    fireEvent.press(screen.getByTestId(check));
    await settle();
    expect(screen.queryByTestId(check)).toBeNull();
    // Back to the list, as the Android back button and the back swipe do it.
    act(() => navigationRef.goBack());
    await settle();
  }

  expectNamed();
});
