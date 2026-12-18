/**
 * The Apps tab: three large blocks, Wallet, Shop and Account, each one button that opens its app.
 *
 * @format
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactTestInstance } from 'react-test-renderer';

import { AppContent, AppProviders } from '../App';
import { navigationRef } from '../src/navigation';
import { useCoat } from '../src/theme/CoatProvider';
import { useLanguage } from '../src/i18n/LanguageProvider';
import { coatNames } from '../src/theme/coats';
import { styleOf } from '../test-utils/edges';
import { textPairs } from '../test-utils/pairs';

let coat: ReturnType<typeof useCoat> | undefined;
let language: ReturnType<typeof useLanguage> | undefined;
const Probe = () => {
  coat = useCoat();
  language = useLanguage();

  return null;
};

const openApps = async () => {
  render(
    <AppProviders>
      <Probe />
      <AppContent />
    </AppProviders>,
  );
  fireEvent.press(screen.getByRole('tab', { name: 'Apps' }));
  // The tab bar finishes switching on a short timer of its own.
  await act(() => new Promise<void>(done => setTimeout(done, 50)));
};

const top = () => {
  const state = navigationRef.getRootState();

  return state?.routes[state.index];
};

const hiddenAbove = (child: ReactTestInstance, root: ReactTestInstance) => {
  for (let current = child.parent; current && current !== root; ) {
    if (
      current.props.accessibilityElementsHidden ||
      current.props.importantForAccessibility === 'no-hide-descendants'
    ) {
      return true;
    }
    current = current.parent;
  }

  return false;
};

/** Every element below `node`, itself left out, that a screen reader could reach. */
const readable = (node: ReactTestInstance) =>
  node.findAll(
    child =>
      child !== node &&
      typeof child.type === 'string' &&
      child.props.importantForAccessibility !== 'no-hide-descendants' &&
      !child.props.accessibilityElementsHidden &&
      !hiddenAbove(child, node),
  );

const blocks = [
  ['Wallet', 'Send money, freeze a card', 'Wallet', 'Total balance'],
  ['Shop', 'Fill a cart, check out', 'Shop', 'Search gear'],
  ['Account', 'Sign in, change settings', 'Account', 'Sign out'],
] as const;

describe('the blocks', () => {
  it('are three buttons, in order, each with a name and what it holds', async () => {
    await openApps();

    const scroll = screen.getByTestId('apps-scroll');
    const buttons = scroll.findAll(
      (node: ReactTestInstance) =>
        typeof node.type === 'string' &&
        node.props.accessibilityRole === 'button',
    );
    expect(
      buttons.map((b: ReactTestInstance) => b.props.accessibilityLabel),
    ).toEqual(['Wallet', 'Shop', 'Account']);
    expect(
      buttons.map((b: ReactTestInstance) => b.props.accessibilityHint),
    ).toEqual(blocks.map(([, hint]) => hint));
    for (const [name, words] of blocks) {
      expect(screen.getByText(name)).toBeTruthy();
      expect(screen.getByText(words)).toBeTruthy();
    }
  });

  it.each(blocks)('%s opens its app', async (name, _, route, seen) => {
    await openApps();

    fireEvent.press(screen.getByRole('button', { name }));

    expect(top()?.name).toBe(route);
    expect(
      screen.queryAllByLabelText(seen).length +
        screen.queryAllByText(seen).length,
    ).toBeGreaterThan(0);
  });

  it('keeps the drawings from screen readers: each block reads as its button alone', async () => {
    await openApps();

    for (const [name] of blocks) {
      const block = screen.getByRole('button', { name });
      const art = block.findAll(
        (node: ReactTestInstance) =>
          typeof node.props.testID === 'string' &&
          /^(dog-face|art-lead|art-switches)$/.test(node.props.testID),
      );
      expect(art.length).toBeGreaterThan(0);
      for (const drawing of art) {
        expect(
          drawing.props.accessibilityElementsHidden ||
            hiddenAbove(drawing, block),
        ).toBe(true);
      }
      // Inside the button, only its texts remain; the button speaks for them.
      expect(
        readable(block)
          .filter(n => n.props.accessible === true)
          .map(n => n.props.testID ?? n.type),
      ).toEqual([]);
    }
  });

  it('fill the screen together: each grows into the room left', async () => {
    await openApps();

    for (const [name] of blocks) {
      expect(styleOf(screen.getByRole('button', { name })).flexGrow).toBe(1);
    }
    const scroll = screen.getByTestId('apps-scroll');
    expect(
      styleOf({ props: { style: scroll.props.contentContainerStyle } } as never)
        .flexGrow,
    ).toBe(1);
  });
});

describe('under the status bar', () => {
  const STATUS_BAR = 54;

  /** The phone has a status bar 54 points high, as a phone with a notch does. */
  const withStatusBar = () => {
    const safeArea = jest.requireMock('react-native-safe-area-context');
    const { width, height } = jest
      .requireActual('react-native')
      .Dimensions.get('screen');
    jest.spyOn(safeArea, 'useSafeAreaFrame').mockReturnValue({
      x: 0,
      y: STATUS_BAR,
      width,
      height: height - STATUS_BAR,
    });
  };

  afterEach(() => jest.restoreAllMocks());

  /** The picture of a block: the corner it is drawn from, hidden from screen readers. */
  const picture = (name: string) =>
    screen
      .getByRole('button', { name })
      .findAll(
        (node: ReactTestInstance) =>
          typeof node.type === 'string' &&
          node.props.accessibilityElementsHidden === true,
      )[0];

  it('lets the Wallet block reach up under it, with its text and picture where they were', async () => {
    withStatusBar();
    await openApps();

    // The screen keeps no strip of its own under the status bar: the block is drawn there.
    const scroll = screen.getByTestId('apps-scroll');
    let outer = scroll.parent;
    while (outer && outer.type !== 'RCTScrollView') {
      outer = outer.parent;
    }
    const inside = (node: ReactTestInstance) => {
      for (let at: ReactTestInstance | null = node; at; at = at.parent) {
        if (at === scroll) {
          return true;
        }
      }

      return false;
    };
    const strips = outer!.findAll(
      (node: ReactTestInstance) =>
        typeof node.type === 'string' &&
        !inside(node) &&
        styleOf(node).height === STATUS_BAR,
    );
    expect(strips.length).toBe(0);

    // The block grows by the status bar at its top: the text below keeps its place, and the
    // picture is drawn from under the status bar, as it was, but no longer cut at it.
    const room = (name: string) =>
      screen
        .getByRole('button', { name })
        .findAll(
          (node: ReactTestInstance) => node.props.testID === 'under-status-bar',
        )
        .filter((node: ReactTestInstance) => typeof node.type === 'string')
        .map((node: ReactTestInstance) => styleOf(node).height);
    expect(room('Wallet')).toEqual([STATUS_BAR]);
    expect(room('Shop')).toEqual([]);
    expect(styleOf(picture('Wallet')).top).toBe(STATUS_BAR);
    expect(styleOf(picture('Shop')).top).toBe(0);
  });
});

describe('in every coat and language', () => {
  it.each(coatNames)(
    'keeps to the colour pairs of the spec in %s, and stays English',
    async name => {
      await openApps();
      act(() => coat?.setCoat(name));
      act(() => language?.setLanguage('tr'));

      expect(screen.getByText('Send money, freeze a card')).toBeTruthy();
      const pairs = textPairs(screen.getByTestId('apps-scroll'));
      expect(pairs).toHaveLength(6);
      expect(pairs.filter(p => !p.allowed)).toEqual([]);
    },
  );

  it('opens the app in the chosen language', async () => {
    await openApps();
    act(() => language?.setLanguage('tr'));

    fireEvent.press(screen.getByRole('button', { name: 'Shop' }));

    expect(screen.getAllByLabelText('Ürün ara').length).toBeGreaterThan(0);
  });
});
