/**
 * Large system text: amounts are never cut, tab names stay on one line, the coats keep their
 * names whole, and buttons side by side go one under the other once their words no longer fit.
 * Jest draws no layout: these pin the layout rules; the sizes themselves are seen on a device.
 *
 * @format
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { StackActions } from '@react-navigation/native';
import type { ReactTestInstance } from 'react-test-renderer';

import { AppContent, AppProviders } from '../App';
import { useDemo } from '../src/data/store';
import { navigationRef } from '../src/navigation';
import type { RootStackParamList } from '../src/navigation/types';
import { styleOf } from '../test-utils/edges';
import { amountsIn, cutAmounts, setFontScale } from '../test-utils/largeText';
import { DISPLAY_TEXT_LIMIT } from '../src/ui/useLargeText';
import { RELEASE_MS } from '../src/features/home/LiveDog';

let demo: ReturnType<typeof useDemo> | undefined;
const Probe = () => {
  demo = useDemo();

  return null;
};

/** Lets a screen finish what it does on its own after it opens. */
const settle = () => act(() => new Promise<void>(done => setTimeout(done, 50)));

const renderApp = () =>
  render(
    <AppProviders>
      <Probe />
      <AppContent />
    </AppProviders>,
  );

const openScreen = async <N extends keyof RootStackParamList>(
  name: N,
  params?: RootStackParamList[N],
) => {
  renderApp();
  act(() => navigationRef.dispatch(StackActions.push(name, params)));
  await settle();
};

const root = () => screen.root;

afterEach(() => setFontScale(1));

describe('amounts', () => {
  const screens: [string, () => Promise<void>][] = [
    ['the Wallet', () => openScreen('Wallet')],
    ['Cards', () => openScreen('Cards')],
    ["Send money's review", () => openScreen('SendMoney', { step: 3 })],
    ["Send money's result", () => openScreen('SendMoney', { step: 5 })],
    ['the Shop', () => openScreen('Shop')],
    ['a product', () => openScreen('Product', { id: 'lead' })],
    ["Checkout's cart", () => openScreen('Checkout', { step: 1 })],
    ["Checkout's payment", () => openScreen('Checkout', { step: 3 })],
  ];

  it.each(screens)('are never cut or broken on %s', async (_, open) => {
    await open();

    expect(amountsIn(root())).toBeGreaterThan(0);
    expect(cutAmounts(root())).toEqual([]);
  });

  it('on the Wallet, keeps the amount of a payment with a note whole', async () => {
    await openScreen('Wallet');
    act(() =>
      demo!.dispatch({
        type: 'sendMoney',
        to: 'Jonas Okafor',
        amount: 4000,
        note: 'A long note about the dinner we had on Friday with everyone',
        favourite: false,
      }),
    );

    expect(
      screen.getByText('−$40.00', { includeHiddenElements: true }),
    ).toBeTruthy();
    expect(cutAmounts(root())).toEqual([]);
  });

  it('on the Wallet, puts "Pending" under the name, not beside the amount', async () => {
    await openScreen('Wallet');
    const pending = demo!.state.transactions.find(t => t.pending)!;
    const row = screen.getByTestId(`transaction-${pending.id}`);

    expect(row.findAllByProps({ testID: 'badges-below-test-id' })).not.toEqual(
      [],
    );
    expect(row.findAllByProps({ testID: 'badges-right-test-id' })).toEqual([]);
  });

  it.each([
    ['the Wallet', () => openScreen('Wallet')],
    ['Cards', () => openScreen('Cards')],
    ["Send money's review", () => openScreen('SendMoney', { step: 3 })],
    ['Account', () => openScreen('Account')],
  ] as [string, () => Promise<void>][])(
    'never uses the trailing text the library cuts to half a row, on %s',
    async (_, open) => {
      await open();

      expect(
        root().findAllByProps({ testID: 'trailing-text-test-id' }),
      ).toEqual([]);
    },
  );

  it('the check finds a cut amount: an amount kept to one line beside a name', () => {
    const { Item, Label } = jest.requireActual('@tansuk/rott-ui');
    const { root: drawn } = render(
      <Item row>
        <Label flexShrink={1}>Coffee</Label>
        <Label flexShrink={1} numberOfLines={1}>
          −$23.40
        </Label>
      </Item>,
    );

    expect(cutAmounts(drawn)).toEqual([
      '−$23.40: kept to 1 line(s)',
      '−$23.40: gives up width in its row',
    ]);
  });
});

/** The view that holds both, nearest to them. */
const commonView = (a: ReactTestInstance, b: ReactTestInstance) => {
  const above = new Set<ReactTestInstance>();
  for (let at: ReactTestInstance | null = a; at; at = at.parent) {
    above.add(at);
  }
  for (let at: ReactTestInstance | null = b; at; at = at.parent) {
    if (above.has(at) && typeof at.type === 'string') {
      return at;
    }
  }
  throw new Error('nothing holds both');
};

describe('side by side', () => {
  it('the Wallet puts Send money and My cards one under the other with large text', async () => {
    await openScreen('Wallet');
    const both = () =>
      commonView(
        // The first: the one in the balance, not the menu's at the bottom.
        screen.getAllByRole('button', { name: 'Send money' })[0],
        screen.getByRole('button', { name: 'My cards' }),
      );
    expect(styleOf(both()).flexDirection).toBe('row');

    setFontScale(1.3);

    expect(styleOf(both()).flexDirection).not.toBe('row');
  });

  it('a product puts the quantity above "Add for …" with large text', async () => {
    await openScreen('Product', { id: 'bowl' });
    const both = () =>
      commonView(
        screen.getByRole('button', { name: /^Add for/ }),
        screen.getByRole('button', { name: 'One more' }),
      );
    expect(styleOf(both()).flexDirection).toBe('row');

    setFontScale(1.3);

    expect(styleOf(both()).flexDirection).not.toBe('row');
  });

  it('a product lets its badges wrap instead of cutting them', async () => {
    await openScreen('Product', { id: 'bowl' });
    const holder = commonView(
      screen.getByText('Ships tomorrow'),
      screen.getByText(/In stock|Few left/),
    );

    expect(styleOf(holder).flexDirection).toBe('row');
    expect(styleOf(holder).flexWrap).toBe('wrap');
  });
});

describe('small buttons', () => {
  const widthOf = (name: string) =>
    styleOf(screen.getByRole('button', { name })).width;

  it.each([
    [
      'Copy',
      'on the Theme tab',
      () => fireEvent.press(screen.getByRole('tab', { name: 'Theme' })),
    ],
  ] as [string, string, () => void][])(
    '"%s" %s takes the full width with large text, so its word is not cut',
    async (name, _, open) => {
      renderApp();
      open();
      await settle();
      const usual = widthOf(name);
      expect(typeof usual).toBe('number');

      setFontScale(1.3);

      expect(widthOf(name)).toBe('100%');
    },
  );

  it('"Back to shop" in an empty cart takes the full width with large text', async () => {
    await openScreen('Checkout', { step: 1 });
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
    expect(typeof widthOf('Back to shop')).toBe('number');

    setFontScale(1.3);

    expect(widthOf('Back to shop')).toBe('100%');
  });
});

describe('display titles', () => {
  /**
   * Every text in the display font at 28 points or more, with how far it may grow with the system
   * text. (The library's own large texts, such as an avatar's initials, are not the app's titles.)
   */
  const bigTexts = (): { text: string; limit?: number }[] =>
    root()
      .findAll(
        (node: ReactTestInstance) =>
          (node.type as unknown) === 'Text' &&
          /Bricolage/.test(String(styleOf(node).fontFamily)) &&
          ((styleOf(node).fontSize as number | undefined) ?? 0) >= 28,
      )
      .map((node: ReactTestInstance) => ({
        text: [node.props.children].flat().join(''),
        limit: node.props.maxFontSizeMultiplier as number | undefined,
      }));
  const tab = (name: string) => async () => {
    renderApp();
    fireEvent.press(screen.getByRole('tab', { name }));
    await settle();
  };

  it.each([
    ['the Apps tab', tab('Apps')],
    ['the Flows tab', tab('Flows')],
    ['the Theme tab', tab('Theme')],
    ['the Wallet', () => openScreen('Wallet')],
    ['the Shop', () => openScreen('Shop')],
    ['a product', () => openScreen('Product', { id: 'lead' })],
    ["Send money's review", () => openScreen('SendMoney', { step: 3 })],
    ["Send money's result", () => openScreen('SendMoney', { step: 5 })],
    ["Sign in's first step", () => openScreen('SignIn', { step: 1 })],
  ] as [string, () => Promise<void>][])(
    'grow only so far on %s, so no word breaks on a 375 point wide screen',
    async (_, open) => {
      await open();
      const big = bigTexts();

      expect(big.length).toBeGreaterThan(0);
      expect(big.filter(text => text.limit !== DISPLAY_TEXT_LIMIT)).toEqual([]);
    },
  );

  it("include the dog's line on the Components tab, while its small print grows freely", async () => {
    renderApp();
    await settle();

    expect(screen.getByTestId('dog-line').props.maxFontSizeMultiplier).toBe(
      DISPLAY_TEXT_LIMIT,
    );
    expect(
      screen.getByText(/^Version /).props.maxFontSizeMultiplier,
    ).toBeUndefined();
  });

  it('let the version on the Components tab go below "Rott UI" when both do not fit', async () => {
    renderApp();
    await settle();
    const holder = commonView(
      screen.getByText('Rott UI'),
      screen.getByText(/^Version /),
    );

    expect(styleOf(holder).flexDirection).toBe('row');
    expect(styleOf(holder).flexWrap).toBe('wrap');
  });

  it("put the dog's link below his line with large text, where the line beside it would break its words", async () => {
    renderApp();
    await settle();
    fireEvent.press(screen.getByRole('button', { name: 'Press the nose' }));
    const line = () => screen.getByTestId('dog-line');
    const both = () =>
      commonView(
        line(),
        screen.getByRole('link', { name: 'Open the Button page' }),
      );
    expect(styleOf(both()).flexDirection).toBe('row');
    // Beside the link, the line wraps within the room left rather than pushing the link out.
    expect(styleOf(line()).flexShrink).toBe(1);

    setFontScale(1.3);

    expect(styleOf(both()).flexDirection).not.toBe('row');
  });

  it("keep the room of the dog's link below his line with large text, so nothing below moves", async () => {
    setFontScale(1.3);
    renderApp();
    await settle();
    // Before the first press the room is kept by the link's own box, unseen, untouchable and unheard.
    const room = screen.getByTestId('dog-link-room', {
      includeHiddenElements: true,
    });
    expect(styleOf(room).opacity).toBe(0);
    expect(room.props.pointerEvents).toBe('none');
    expect(screen.queryByRole('link')).toBeNull();
    const holder = commonView(screen.getByTestId('dog-line'), room);
    const usual = { ...styleOf(room) };
    delete usual.opacity;
    // `Item` leaves `flex: 0` unset, `Pressable` writes it: the same in React Native.
    delete usual.flex;

    fireEvent.press(screen.getByRole('button', { name: 'Press the nose' }));

    const link = screen.getByRole('link', { name: 'Open the Button page' });
    expect(commonView(screen.getByTestId('dog-line'), link)).toBe(holder);
    expect(styleOf(link)).toEqual(expect.objectContaining(usual));
  });

  it("keep the dog's link, and no room for it, once he has let go by himself", async () => {
    setFontScale(1.3);
    renderApp();
    await settle();
    jest.useFakeTimers();
    try {
      fireEvent.press(screen.getByRole('button', { name: 'Press the nose' }));
      act(() => jest.advanceTimersByTime(RELEASE_MS));

      // He is back at rest, named by what a press on his nose does.
      expect(
        screen.getByRole('button', { name: 'Press the nose' }),
      ).toBeTruthy();
      expect(
        screen.getByRole('link', { name: 'Open the Button page' }),
      ).toBeTruthy();
      expect(
        screen.queryByTestId('dog-link-room', { includeHiddenElements: true }),
      ).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });

  it('keep no room for the link at the usual size, where it stands beside the line', async () => {
    renderApp();
    await settle();

    expect(
      screen.queryByTestId('dog-link-room', { includeHiddenElements: true }),
    ).toBeNull();
  });
});

describe('the step header', () => {
  /** How tall the header row is drawn: the room its title and "Step n of 4" have. */
  const headerHeight = () =>
    styleOf(screen.getAllByTestId('header-test-id')[0]).minHeight as number;

  it('grows with the text, so "Step n of 4" never reaches the bar below it', async () => {
    await openScreen('SendMoney', { step: 3 });
    expect(screen.getByText('Step 3 of 4')).toBeTruthy();
    const usual = headerHeight();

    // At the default size the title and the count take about 44 of the 56 points; both grow
    // with the text, so the header grows as much and keeps room above the bar.
    for (const fontScale of [1.5, 2.4]) {
      setFontScale(fontScale);
      expect(headerHeight()).toBeGreaterThanOrEqual(usual * fontScale - 1);
    }

    setFontScale(1);
    expect(headerHeight()).toBe(usual);
  });
});

describe('the tab bar', () => {
  it('keeps each name on one line, readable, and lets it grow only so far', async () => {
    renderApp();

    for (const name of ['Components', 'Apps', 'Flows', 'Theme']) {
      const label = screen
        .getByRole('tab', { name })
        .findAll(
          (node: ReactTestInstance) =>
            (node.type as unknown) === 'Text' && node.props.children === name,
        )[0];
      expect([name, label.props.numberOfLines]).toEqual([name, 1]);
      expect([name, label.props.adjustsFontSizeToFit]).toEqual([name, true]);
      expect([name, label.props.maxFontSizeMultiplier]).toEqual([name, 1.3]);
    }
  });
});

describe('the coats', () => {
  const rows = () =>
    screen
      .getByLabelText('Coat')
      .findAll(
        (node: ReactTestInstance) =>
          typeof node.type === 'string' && node.props.testID === 'coat-row',
      )
      .map((row: ReactTestInstance) =>
        row
          .findAll(
            (node: ReactTestInstance) =>
              typeof node.type === 'string' &&
              node.props.accessibilityRole === 'radio',
          )
          .map((node: ReactTestInstance) => node.props.accessibilityLabel),
      );

  const openTheme = () => {
    renderApp();
    fireEvent.press(screen.getByRole('tab', { name: 'Theme' }));
  };

  it('stand four in a row at the usual size', async () => {
    openTheme();
    await settle();

    expect(rows()).toEqual([['Rottweiler', 'Weimaraner', 'Golden', 'Husky']]);
  });

  it('stand two in a row with large text, so their names stay whole', async () => {
    openTheme();
    await settle();
    setFontScale(2);

    expect(rows()).toEqual([
      ['Rottweiler', 'Weimaraner'],
      ['Golden', 'Husky'],
    ]);
  });

  it('keep each name on one line, shrinking it a little rather than breaking it', async () => {
    openTheme();
    await settle();

    for (const name of ['Rottweiler', 'Weimaraner', 'Golden', 'Husky']) {
      const label = screen
        .getByRole('radio', { name })
        .findAll(
          (node: ReactTestInstance) =>
            (node.type as unknown) === 'Text' && node.props.children === name,
        )[0];
      expect([name, label.props.numberOfLines]).toEqual([name, 1]);
      expect([name, label.props.adjustsFontSizeToFit]).toEqual([name, true]);
    }
  });
});
