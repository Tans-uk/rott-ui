/**
 * Wallet home and Cards: what a person sees and does there.
 *
 * @format
 */

import React from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { StackActions } from '@react-navigation/native';
import Clipboard from '@react-native-clipboard/clipboard';
import { themeConfig } from '@tansuk/rott-ui';
import type { ReactTestInstance } from 'react-test-renderer';

import { AppContent, AppProviders } from '../App';
import { navigationRef } from '../src/navigation';
import { useDemo } from '../src/data/store';
import { useLanguage } from '../src/i18n/LanguageProvider';
import { waitForTabBar } from '../test-utils/tabBar';

let demo: ReturnType<typeof useDemo> | undefined;
let language: ReturnType<typeof useLanguage> | undefined;

/** Reads the store and the language from outside the screens. */
const Probe = () => {
  demo = useDemo();
  language = useLanguage();

  return null;
};

const rootRoutes = () => navigationRef.getRootState()?.routes.map(r => r.name);
const topRoute = () => {
  const state = navigationRef.getRootState();

  return state?.routes[state.index]?.name;
};

/** The app, opened on one of the Wallet's screens. */
const openOn = (name: 'Wallet' | 'Cards') => {
  render(
    <AppProviders>
      <Probe />
      <AppContent />
    </AppProviders>,
  );
  act(() => navigationRef.dispatch(StackActions.push(name)));
};

/**
 * As `openOn`, then waits until the tab bar has finished its own short timer, which it starts
 * when it mounts: a test that waits for a sheet would otherwise let it fire outside `act`.
 */
const openOnSettled = async (name: 'Wallet' | 'Cards') => {
  openOn(name);
  await waitForTabBar();
};

/** What a sighted person sees, including what screen readers hear as part of a whole row. */
const seen = { includeHiddenElements: true };

/** The drawings of the icons inside an element: what the library's Icon hands to the SVG. */
const drawings = (element: ReactTestInstance) =>
  element.findAll(node => (node.type as unknown) === 'SvgMock');

/** The Wallet's menu at the bottom of the screen. */
const menu = () => within(screen.getByTestId('bottom-menu-container'));
const menuHas = (element: ReactTestInstance) =>
  screen
    .getByTestId('bottom-menu-container')
    .findAll((node: ReactTestInstance) => node === element).length > 0;

/** "Send money" under the balance; the menu has an item of the same name. */
const sendMoneyButton = () =>
  screen.getAllByRole('button', { name: 'Send money' }).find(b => !menuHas(b))!;

const rows = () =>
  screen
    .queryAllByTestId(/^transaction-/)
    .map(row => row.props.accessibilityLabel as string);

beforeEach(() => {
  demo = undefined;
  language = undefined;
  jest.mocked(Clipboard.setString).mockClear();
});

describe('Wallet home', () => {
  it('shows the balance and hides it behind a button', () => {
    openOn('Wallet');

    expect(screen.getByText('$4,218.60')).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: 'Hide balance' }));
    expect(screen.queryByText('$4,218.60')).toBeNull();
    expect(screen.getByLabelText('Balance hidden')).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: 'Show balance' }));
    expect(screen.getByText('$4,218.60')).toBeTruthy();
  });

  it('draws the Send money icon as lines, not as filled shapes', () => {
    openOn('Wallet');
    const [icon] = drawings(sendMoneyButton());

    // money-transfer is drawn with strokes only: filled, its shapes run together.
    expect(icon.props.stroke).toBe(themeConfig.colors.white);
    expect(icon.props.strokeWidth).toBeGreaterThan(0);
    expect(icon.props.fill).toBeUndefined();
  });

  it('reads each transaction as one sentence, with the sign of its amount', () => {
    openOn('Wallet');

    expect(rows()).toEqual([
      'Green Market, Today, 09:14, minus $23.40, Pending',
      'Jonas Okafor, Yesterday, plus $40.00',
      'City Electric, 12 December, minus $62.10',
      'Northside Studio, 10 December, plus $1,850.00',
      'Transit pass, 9 December, minus $45.00',
      'Selin Ilgaz, 7 December, plus $18.50',
    ]);
    expect(screen.getByText('−$23.40', seen)).toBeTruthy();
    expect(screen.getByText('+$1,850.00', seen)).toBeTruthy();
  });

  it('shows the note of a payment below its date, and reads it as part of the sentence', () => {
    openOn('Wallet');
    act(() =>
      demo!.dispatch({
        type: 'sendMoney',
        to: 'Jonas Okafor',
        amount: 4000,
        note: 'Dinner',
        favourite: false,
      }),
    );

    const [newest] = screen.queryAllByTestId(/^transaction-/);
    expect(newest.props.accessibilityLabel).toBe(
      'Jonas Okafor, Just now, minus $40.00, Note, Dinner',
    );
    // Below the date: the text right after it in the row.
    const texts = within(newest)
      .getAllByText(/./, seen)
      .map(node => node.props.children);
    expect(texts.indexOf('Dinner')).toBe(texts.indexOf('Just now') + 1);
    expect(texts.indexOf('Just now')).toBeGreaterThan(texts.indexOf('−$40.00'));
    // A payment without a note has no line for one.
    expect(rows()[1]).toBe('Green Market, Today, 09:14, minus $23.40, Pending');

    act(() => language?.setLanguage('tr'));
    expect(
      screen.queryAllByTestId(/^transaction-/)[0].props.accessibilityLabel,
    ).toBe('Jonas Okafor, Az önce, eksi $40.00, Not, Dinner');
  });

  it('filters the transactions by All, Income and Spending', () => {
    openOn('Wallet');
    const tab = (name: string) => screen.getByRole('tab', { name });

    fireEvent.press(tab('Income'));
    expect(rows().map(r => r.split(',')[0])).toEqual([
      'Jonas Okafor',
      'Northside Studio',
      'Selin Ilgaz',
    ]);
    expect(tab('Income').props.accessibilityState).toMatchObject({
      selected: true,
    });

    fireEvent.press(tab('Spending'));
    expect(rows().map(r => r.split(',')[0])).toEqual([
      'Green Market',
      'City Electric',
      'Transit pass',
    ]);

    fireEvent.press(tab('All'));
    expect(rows()).toHaveLength(6);
  });

  it('shows money sent elsewhere at once', () => {
    openOn('Wallet');

    act(() =>
      demo?.dispatch({
        type: 'sendMoney',
        to: 'Priya Bose',
        amount: 4000,
        note: '',
        favourite: false,
      }),
    );

    expect(screen.getByText('$4,178.60')).toBeTruthy();
    expect(rows()[0]).toBe('Priya Bose, Just now, minus $40.00');
  });

  it('speaks Turkish when the language is Turkish', () => {
    openOn('Wallet');

    act(() => language?.setLanguage('tr'));

    expect(screen.getByText('Toplam bakiye')).toBeTruthy();
    expect(rows()[4]).toBe('Ulaşım kartı, 9 Aralık, eksi $45.00');
    expect(topRoute()).toBe('Wallet');
  });

  it('leads to Send money, Cards and the Inbox from the top of the screen', async () => {
    openOn('Wallet');

    fireEvent.press(sendMoneyButton());
    expect(topRoute()).toBe('SendMoney');
    act(() => navigationRef.goBack());

    fireEvent.press(screen.getByRole('button', { name: 'My cards' }));
    expect(topRoute()).toBe('Cards');
    act(() => navigationRef.goBack());

    fireEvent.press(screen.getByRole('button', { name: 'Inbox, 2 unread' }));
    expect(topRoute()).toBe('Inbox');
    act(() => navigationRef.goBack());

    fireEvent.press(screen.getByRole('button', { name: 'Back to apps' }));
    // The tab bar finishes switching on a short timer of its own.
    await waitForTabBar();
    expect(rootRoutes()).toEqual(['Tabs']);
  });
});

describe('the Wallet menu', () => {
  it('names every item for screen readers, the raised Send money too', () => {
    openOn('Wallet');

    expect(
      menu()
        .getAllByRole('button')
        .map(item => item.props.accessibilityLabel),
    ).toEqual(['Wallet', 'Cards', 'Send money', 'Inbox', 'Account']);
  });

  it('marks the place the person is on as selected', () => {
    openOn('Wallet');

    expect(
      menu().getByRole('button', { name: 'Wallet', selected: true }),
    ).toBeTruthy();
    expect(
      menu().getByRole('button', { name: 'Cards' }).props.accessibilityState,
    ).toMatchObject({ selected: false });

    fireEvent.press(menu().getByRole('button', { name: 'Cards' }));

    expect(
      menu().getByRole('button', { name: 'Cards', selected: true }),
    ).toBeTruthy();
    expect(
      menu().getByRole('button', { name: 'Wallet' }).props.accessibilityState,
    ).toMatchObject({ selected: false });
  });

  it('does nothing when the current place is pressed', () => {
    openOn('Cards');
    const before = navigationRef.getRootState();

    fireEvent.press(menu().getByRole('button', { name: 'Cards' }));

    expect(navigationRef.getRootState()).toEqual(before);
    expect(rootRoutes()).toEqual(['Tabs', 'Cards']);
  });

  it('opens Send money from the raised item', () => {
    openOn('Wallet');

    fireEvent.press(menu().getByRole('button', { name: 'Send money' }));

    expect(topRoute()).toBe('SendMoney');
  });

  it('calls the Inbox "Mesajlar" in Turkish, in the menu, on the bell and as its title', () => {
    openOn('Wallet');
    act(() => language?.setLanguage('tr'));

    expect(menu().getByRole('button', { name: 'Mesajlar' })).toBeTruthy();
    fireEvent.press(
      screen.getByRole('button', { name: 'Mesajlar, 2 okunmamış' }),
    );

    expect(topRoute()).toBe('Inbox');
    // The title of the screen on top; the library's header gives it no header role.
    expect(
      screen.getAllByTestId('header-title-test-id').at(-1),
    ).toHaveTextContent('Mesajlar');
  });

  it('leads to all five places, and back without piling up screens', () => {
    openOn('Wallet');
    const item = (name: string) => screen.getAllByText(name).at(-1)!;

    fireEvent.press(item('Cards'));
    expect(rootRoutes()).toEqual(['Tabs', 'Wallet', 'Cards']);

    fireEvent.press(item('Wallet'));
    expect(rootRoutes()).toEqual(['Tabs', 'Wallet']);

    fireEvent.press(screen.getByTestId('wallet-menu-send'));
    expect(topRoute()).toBe('SendMoney');
    act(() => navigationRef.goBack());

    fireEvent.press(item('Inbox'));
    expect(topRoute()).toBe('Inbox');
    act(() => navigationRef.goBack());

    fireEvent.press(item('Account'));
    expect(topRoute()).toBe('Account');
  });
});

describe('Cards', () => {
  const freeze = () => screen.getByRole('switch', { name: 'Freeze card' });
  const disabled = (name: string) =>
    screen.getByRole('switch', { name }).props.accessibilityState?.disabled;

  it('shows the Everyday card as one sentence', () => {
    openOn('Cards');

    expect(
      screen.getByLabelText(
        'Everyday card ending in 4821, Mara Lindqvist, expires 08/29',
      ),
    ).toBeTruthy();
    expect(screen.getByTestId('card-markings-awake', seen)).toBeTruthy();
  });

  it('asks before freezing, and Cancel keeps the card as it was', async () => {
    openOn('Cards');

    fireEvent.press(freeze());
    expect(await screen.findByText('Freeze this card?')).toBeTruthy();
    expect(demo?.state.card.frozen).toBe(false);

    await act(async () => {
      fireEvent.press(screen.getByText('Cancel'));
    });

    expect(demo?.state.card.frozen).toBe(false);
    expect(screen.queryByText('Freeze this card?')).toBeNull();
    expect(screen.queryByText('Frozen', seen)).toBeNull();
    expect(freeze().props.accessibilityState).toMatchObject({ checked: false });
  });

  it('freezes after the question: dims the card, puts the dog to sleep, disables its settings', async () => {
    openOn('Cards');

    fireEvent.press(freeze());
    await screen.findByText('Freeze this card?');
    await act(async () => {
      fireEvent.press(screen.getByText('Freeze'));
    });

    expect(demo?.state.card.frozen).toBe(true);
    expect(screen.queryByText('Freeze this card?')).toBeNull();
    expect(freeze().props.accessibilityState).toMatchObject({ checked: true });
    expect(screen.getByText('Frozen', seen)).toBeTruthy();
    expect(screen.getByTestId('card')).toHaveStyle({ opacity: 0.65 });
    expect(screen.getByTestId('card-markings-asleep', seen)).toBeTruthy();
    expect(
      screen.getByLabelText(
        'Everyday card ending in 4821, Mara Lindqvist, expires 08/29, Frozen',
      ),
    ).toBeTruthy();
    expect(disabled('Online payments')).toBe(true);
    expect(disabled('Contactless')).toBe(true);
  });

  it('changes nothing when a disabled switch of a frozen card is pressed', () => {
    openOn('Cards');
    act(() => demo?.dispatch({ type: 'setCard', change: { frozen: true } }));

    fireEvent.press(screen.getByRole('switch', { name: 'Online payments' }));
    fireEvent.press(screen.getByRole('switch', { name: 'Contactless' }));

    expect(demo?.state.card).toEqual({
      frozen: true,
      online: true,
      contactless: true,
    });
    expect(
      screen.getByRole('switch', { name: 'Online payments' }).props
        .accessibilityState,
    ).toMatchObject({ checked: true, disabled: true });
  });

  it('unfreezes without asking', () => {
    openOn('Cards');
    act(() => demo?.dispatch({ type: 'setCard', change: { frozen: true } }));

    fireEvent.press(freeze());

    expect(screen.queryByText('Freeze this card?')).toBeNull();
    expect(demo?.state.card.frozen).toBe(false);
    expect(disabled('Online payments')).toBe(false);
    expect(screen.getByTestId('card-markings-awake', seen)).toBeTruthy();
  });

  it('keeps payment alerts on and says why', () => {
    openOn('Cards');

    const alerts = screen.getByRole('switch', {
      name: 'Payment alerts, Required',
    });
    expect(alerts.props.accessibilityState).toMatchObject({
      checked: true,
      disabled: true,
    });
  });

  it('switches online payments and contactless', () => {
    openOn('Cards');

    fireEvent.press(screen.getByRole('switch', { name: 'Online payments' }));
    fireEvent.press(screen.getByRole('switch', { name: 'Contactless' }));

    expect(demo?.state.card).toEqual({
      frozen: false,
      online: false,
      contactless: false,
    });
  });

  it('copies the made-up card number and says so', () => {
    openOn('Cards');
    const row = screen.getByRole('button', { name: 'Copy card number' });

    // A screen reader activates the row as one control.
    fireEvent(row, 'accessibilityAction', {
      nativeEvent: { actionName: 'activate' },
    });

    expect(Clipboard.setString).toHaveBeenCalledWith('0000 0000 0000 4821');
    expect(screen.getByText('Copied', seen)).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Copy card number, Copied' }),
    ).toBeTruthy();
  });

  it('copies with a tap too', () => {
    openOn('Cards');

    fireEvent.press(screen.getByText('Copy card number', seen));

    expect(Clipboard.setString).toHaveBeenCalledTimes(1);
  });

  it('shows the spending limit as one sentence', () => {
    openOn('Cards');

    expect(screen.getByLabelText('Spending limit, $500 a day')).toBeTruthy();
  });
});

describe('adding a card', () => {
  const add = () => screen.getByRole('button', { name: 'Add card' });

  it('enables Add card only when the number, the expiry and the CVC are complete', async () => {
    await openOnSettled('Cards');

    fireEvent.press(screen.getByRole('button', { name: 'Add a card' }));
    expect(await screen.findByLabelText('Card number')).toBeTruthy();
    expect(add()).toBeDisabled();

    // Made-up numbers that fail the Luhn check, so none of them is a real card.
    fireEvent.changeText(
      screen.getByLabelText('Card number'),
      '4242 4242 4242 424',
    );
    fireEvent.changeText(screen.getByLabelText('Expires'), '1230');
    fireEvent.changeText(screen.getByLabelText('CVC'), '123');
    expect(add()).toBeDisabled();

    fireEvent.changeText(
      screen.getByLabelText('Card number'),
      '4242424242424241',
    );
    fireEvent.changeText(screen.getByLabelText('CVC'), '12');
    expect(add()).toBeDisabled();

    fireEvent.changeText(screen.getByLabelText('CVC'), '123');
    fireEvent.changeText(screen.getByLabelText('Expires'), '12');
    expect(add()).toBeDisabled();

    fireEvent.changeText(screen.getByLabelText('Expires'), '1230');
    expect(add()).toBeEnabled();

    await act(async () => {
      fireEvent.press(add());
    });

    expect(demo?.state.cards).toEqual([
      { id: expect.any(String), last4: '4241', expires: '12/30' },
    ]);
    expect(screen.queryByLabelText('Card number')).toBeNull();
    expect(screen.getByText('Card added')).toBeTruthy();
    expect(
      screen.getByText('The card ending in 4241 is ready to use.'),
    ).toBeTruthy();
  });

  it('draws the card number field icon in the text colour of the field', async () => {
    await openOnSettled('Cards');

    fireEvent.press(screen.getByRole('button', { name: 'Add a card' }));
    await screen.findByLabelText('Card number');
    // The icon slot of the field that holds the card number, not of the settings behind the sheet.
    let field: ReactTestInstance | null = screen.getByLabelText('Card number');
    while (
      field &&
      !field.findAll(n => n.props.testID === 'input-field-left-icon').length
    ) {
      field = field.parent;
    }
    const [icon] = drawings(field!);

    expect(icon.props.fill).toBe(themeConfig.colors['grey-900']);
  });

  it('opens empty the second time', async () => {
    await openOnSettled('Cards');
    const openSheet = () =>
      fireEvent.press(screen.getByRole('button', { name: 'Add a card' }));

    openSheet();
    fireEvent.changeText(
      await screen.findByLabelText('Card number'),
      '4242424242424241',
    );
    fireEvent.changeText(screen.getByLabelText('Expires'), '1230');
    fireEvent.changeText(screen.getByLabelText('CVC'), '123');
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Close' }));
    });

    openSheet();

    expect((await screen.findByLabelText('Card number')).props.value).toBe('');
    expect(screen.getByLabelText('Expires').props.value).toBe('');
    expect(screen.getByLabelText('CVC').props.value).toBe('');
    expect(screen.getByRole('button', { name: 'Add card' })).toBeDisabled();
  });

  it('says in Turkish that the card is ready', async () => {
    await openOnSettled('Cards');
    act(() => language?.setLanguage('tr'));

    fireEvent.press(screen.getByRole('button', { name: 'Kart ekle' }));
    fireEvent.changeText(
      await screen.findByLabelText('Kart numarası'),
      '4242424242424241',
    );
    fireEvent.changeText(screen.getByLabelText('Son kullanma'), '1230');
    fireEvent.changeText(screen.getByLabelText('CVC'), '123');
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Kartı ekle' }));
    });

    expect(
      screen.getByText('Son dört hanesi 4241 olan kart kullanıma hazır.'),
    ).toBeTruthy();
  });

  it('lists the added cards below the Everyday card, with the last four digits and the expiry', async () => {
    await openOnSettled('Cards');
    act(() => {
      demo!.dispatch({ type: 'addCard', last4: '4241', expires: '12/30' });
      demo!.dispatch({ type: 'addCard', last4: '5551', expires: '03/28' });
    });

    expect(screen.getByRole('header', { name: 'Added cards' })).toBeTruthy();
    const first = screen.getByLabelText('Card ending in 4241, Expires 12/30');
    const second = screen.getByLabelText('Card ending in 5551, Expires 03/28');
    expect(within(first).getByText('Card ending in 4241', seen)).toBeTruthy();
    expect(within(first).getByText('Expires 12/30', seen)).toBeTruthy();
    expect(second).toBeTruthy();

    act(() => language?.setLanguage('tr'));
    expect(
      screen.getByLabelText(
        'Son dört hanesi 4241 olan kart, Son kullanma 12/30',
      ),
    ).toBeTruthy();
  });

  it('shows no list while no card was added', async () => {
    await openOnSettled('Cards');

    expect(screen.queryByText('Added cards')).toBeNull();
  });

  it('closes without adding anything', async () => {
    await openOnSettled('Cards');

    fireEvent.press(screen.getByRole('button', { name: 'Add a card' }));
    await screen.findByLabelText('Card number');
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Close' }));
    });

    expect(screen.queryByLabelText('Card number')).toBeNull();
    expect(demo?.state.cards).toEqual([]);
    expect(screen.queryByText('Card added')).toBeNull();
  });
});
