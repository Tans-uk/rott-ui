/**
 * A tap while the keyboard is up reaches what it lands on: every scrolling screen with a text field
 * above things to tap lets taps through its scroll view (`keyboardShouldPersistTaps="handled"`,
 * the library `Content`'s default).
 * A row of chips is a scroll view of its own inside that one, so it is checked too.
 * Jest shows no keyboard, so these pin the setting; the behaviour itself is seen on a device.
 *
 * @format
 */

import React from 'react';
import { act, render, screen } from '@testing-library/react-native';
import { StackActions } from '@react-navigation/native';
import type { ReactTestInstance } from 'react-test-renderer';

import { AppContent, AppProviders } from '../App';
import { navigationRef } from '../src/navigation';
import type { RootStackParamList } from '../src/navigation/types';

const settle = () => act(() => new Promise<void>(done => setTimeout(done, 50)));

const open = async <N extends keyof RootStackParamList>(
  screens: [N, RootStackParamList[N]?][],
) => {
  render(
    <AppProviders>
      <AppContent />
    </AppProviders>,
  );
  for (const [name, params] of screens) {
    act(() => navigationRef.dispatch(StackActions.push(name, params)));
  }
  await settle();
};

/** A text field by its label: the node that takes the text. */
const field = (label: string) =>
  screen.getAllByLabelText(label).find(node => node.props.onChangeText)!;

/** The first text field inside a part of the screen. */
const fieldIn = (testID: string) =>
  screen
    .getByTestId(testID)
    .findAll(
      (node: ReactTestInstance) => (node.type as unknown) === 'TextInput',
    )[0];

/** The nearest scroll view around a node: the one a tap on the screen goes through. */
function scrollViewAround(node: ReactTestInstance) {
  for (let current = node.parent; current; current = current.parent) {
    if (
      typeof current.type === 'string' &&
      /scroll/i.test(String(current.props.testID ?? ''))
    ) {
      return current;
    }
  }
  throw new Error('no scroll view around the field');
}

const tapsGoThrough = (node: ReactTestInstance) =>
  expect(scrollViewAround(node).props.keyboardShouldPersistTaps).toBe(
    'handled',
  );

/** The scroll views of the rows of chips whose `testID` matches. */
const chipRows = (testID: RegExp) =>
  screen.getAllByTestId(testID).filter(node => typeof node.type === 'string');

const chipTapsGoThrough = (testID: RegExp) => {
  const rows = chipRows(testID);
  expect(rows.length).toBeGreaterThan(0);
  rows.forEach(row =>
    expect(row.props.keyboardShouldPersistTaps).toBe('handled'),
  );
};

describe('a tap while the keyboard is up', () => {
  it('reaches a tile or a chip below the search on the Components tab', async () => {
    await open([]);

    tapsGoThrough(field('Search components'));
    chipTapsGoThrough(/^component-categories-scroll$/);
  });

  it('reaches a product below the search in the Shop', async () => {
    await open([['Shop']]);

    tapsGoThrough(field('Search gear'));
    chipTapsGoThrough(/^chip-group-scroll$/);
  });

  it('reaches a contact below the search in Send money', async () => {
    await open([['SendMoney']]);

    tapsGoThrough(field('Search contacts'));
  });

  it('reaches the choices below the delivery fields in Checkout', async () => {
    await open([['Shop'], ['Checkout', { step: 2 }]]);

    tapsGoThrough(field('Full name'));
  });

  it('reaches the buttons below the phone number in Sign in', async () => {
    await open([['SignIn']]);

    tapsGoThrough(field('Phone number'));
  });

  it.each(['Input', 'FormContainer'])(
    'reaches the controls below the field in the preview of the %s page',
    async page => {
      await open([['Component', { page }]]);

      tapsGoThrough(fieldIn('component-preview'));
      chipTapsGoThrough(/^control-.+-scroll$/);
    },
  );
});
