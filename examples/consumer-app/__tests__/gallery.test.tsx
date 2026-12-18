/**
 * The gallery on the Components tab: a tile for every component page, by category, and the search
 * that finds them by name and by extra words.
 *
 * @format
 */

import React from 'react';
import { StyleSheet } from 'react-native';
import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { Button } from '@tansuk/rott-ui';

import { AppContent, AppProviders } from '../App';
import { navigationRef } from '../src/navigation';
import { registry } from '../src/features/components/registry';
import { categories } from '../src/features/components/types';
import { useCoat } from '../src/theme/CoatProvider';

let coat: ReturnType<typeof useCoat> | undefined;
const Probe = () => {
  coat = useCoat();

  return null;
};

const renderApp = () =>
  render(
    <AppProviders>
      <Probe />
      <AppContent />
    </AppProviders>,
  );

const settle = () => act(() => new Promise<void>(done => setTimeout(done, 50)));

const top = () => {
  const state = navigationRef.getRootState();

  return state?.routes[state.index];
};

/** The components whose tiles are shown, in the order they stand. */
const shown = () =>
  screen
    .queryAllByTestId(/^component-tile-/)
    .map(tile => tile.props.accessibilityLabel as string);

const search = (text: string) =>
  fireEvent.changeText(
    screen
      .getAllByLabelText('Search components')
      .find(node => node.props.onChangeText)!,
    text,
  );

const names = registry.map(page => page.name);

/**
 * What each search should find once every page exists. Only the pages registered so far can be
 * found, so the expectation is narrowed to them.
 */
const finds = (words: string[]) => words.filter(name => names.includes(name));

describe('the tiles', () => {
  it('shows a tile for every registered page, and a heading for each category that has one', () => {
    renderApp();

    expect(shown().sort()).toEqual([...names].sort());
    const present = categories.filter(c =>
      registry.some(page => page.category === c),
    );
    for (const category of categories) {
      const heading = screen.queryByRole('header', { name: category });
      expect(!!heading).toBe(present.includes(category));
    }
  });

  it('shows each tile under its category, and only the chips of categories that have pages', () => {
    renderApp();

    for (const page of registry) {
      fireEvent.press(screen.getByRole('radio', { name: page.category }));
      expect(shown()).toContain(page.name);
      expect(
        shown().every(
          name =>
            registry.find(p => p.name === name)!.category === page.category,
        ),
      ).toBe(true);
    }
    for (const category of categories) {
      const chip = screen.queryByRole('radio', { name: category });
      expect(!!chip).toBe(registry.some(page => page.category === category));
    }
    fireEvent.press(screen.getByRole('radio', { name: 'All' }));
    expect(shown()).toHaveLength(registry.length);
  });

  it('is one button named after the component; the component inside is hidden and still', () => {
    renderApp();

    const tile = screen.getByRole('button', { name: 'Button' });
    expect(tile.props.testID).toBe('component-tile-Button');
    const inside = screen
      .UNSAFE_getAllByType(Button)
      .find(b => b.props.children === 'Button');
    expect(inside).toBeTruthy();
    let still = false;
    for (let node = inside!.parent; node && !still; node = node.parent) {
      still = node.props.pointerEvents === 'none';
    }
    expect(still).toBe(true);
    // Only the tile answers to the name: the Button inside is out of the screen reader's reach.
    expect(screen.getAllByRole('button', { name: 'Button' })).toHaveLength(1);
  });

  it('keeps every name on one line of its tile, smaller when it does not fit', () => {
    renderApp();

    for (const name of names) {
      const tile = screen.getByTestId(`component-tile-${name}`);
      const label = within(tile).getByText(name);
      // A name is one word: it shrinks rather than break, within the tile's sides.
      expect(label.props.numberOfLines).toBe(1);
      expect(label.props.adjustsFontSizeToFit).toBe(true);
      expect(label.props.minimumFontScale).toBeLessThanOrEqual(0.5);
      const style = StyleSheet.flatten(label.props.style);
      expect(typeof style.left).toBe('number');
      expect(style.right).toBe(style.left);
    }
  });

  it('opens the page of a tile', async () => {
    renderApp();

    fireEvent.press(screen.getByRole('button', { name: 'Input' }));
    await settle();

    expect(top()?.name).toBe('Component');
    expect(top()?.params).toEqual({ page: 'Input' });
    expect(screen.getByRole('header', { name: 'Input' })).toBeTruthy();
  });
});

describe('searching', () => {
  it.each([
    ['toast', finds(['Notification'])],
    ['otp', finds(['Input'])],
    ['TOGGLE', finds(['Input', 'Toggle', 'ToggleRow'])],
    ['button', finds(['Button'])],
    ['settings', finds(['ToggleRow'])],
  ])('finds the right pages for "%s"', (text, expected) => {
    renderApp();

    search(text);

    expect(shown()).toEqual(expected);
    expect(!!screen.queryByText('Nothing by that name')).toBe(
      expected.length === 0,
    );
  });

  it('shows the curious dog when nothing matches, and clearing brings everything back', () => {
    renderApp();

    fireEvent.press(screen.getByRole('radio', { name: 'Feedback' }));
    search('zebra');

    expect(shown()).toEqual([]);
    expect(
      screen.getByTestId('gallery-dog', { includeHiddenElements: true }),
    ).toBeTruthy();
    expect(screen.getByText('Nothing by that name')).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: 'Clear the search' }));

    expect(shown()).toHaveLength(registry.length);
    expect(screen.queryByText('Nothing by that name')).toBeNull();
    expect(
      screen.getByRole('radio', { name: 'All' }).props.accessibilityState,
    ).toMatchObject({ checked: true });
  });

  it('hides the dog while there is something in the search, and brings him back', () => {
    renderApp();
    expect(screen.getByTestId('dog-line')).toBeTruthy();

    search('in');
    expect(screen.queryByTestId('dog-line')).toBeNull();
    expect(screen.queryByRole('header', { name: 'Rott UI' })).toBeNull();

    search('');
    expect(screen.getByTestId('dog-line')).toBeTruthy();
  });

  it('keeps the search and the category when the coat changes', async () => {
    renderApp();

    fireEvent.press(screen.getByRole('radio', { name: 'Input' }));
    // Only the Input page answers to "otp" (its keyword), in the Input category too.
    search('otp');
    act(() => coat?.setCoat('Golden'));
    await settle();

    expect(shown()).toEqual(['Input']);
    expect(
      screen
        .getAllByLabelText('Search components')
        .find(node => node.props.onChangeText)!.props.value,
    ).toBe('otp');
  });
});
