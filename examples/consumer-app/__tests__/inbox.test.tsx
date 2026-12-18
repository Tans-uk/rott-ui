/**
 * The Inbox: the store's messages, read one by one or all at once, and refreshed.
 *
 * @format
 */

import React from 'react';
import { BackHandler } from 'react-native';
import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { StackActions } from '@react-navigation/native';

import { AppContent, AppProviders } from '../App';
import { navigationRef } from '../src/navigation';
import { styleOf } from '../test-utils/edges';
import { useDemo } from '../src/data/store';
import { useLanguage } from '../src/i18n/LanguageProvider';

let demo: ReturnType<typeof useDemo> | undefined;
let language: ReturnType<typeof useLanguage> | undefined;

const Probe = () => {
  demo = useDemo();
  language = useLanguage();

  return null;
};

const routes = () => navigationRef.getRootState()?.routes.map(r => r.name);

const fakeClock = () => 'clock' in setTimeout;
const settle = () =>
  fakeClock()
    ? act(async () => {
        jest.advanceTimersByTime(50);
      })
    : act(() => new Promise<void>(done => setTimeout(done, 50)));

/** The app on the Wallet, with the Inbox opened from it. */
const openInbox = async () => {
  render(
    <AppProviders>
      <Probe />
      <AppContent />
    </AppProviders>,
  );
  act(() => navigationRef.dispatch(StackActions.push('Wallet')));
  act(() => navigationRef.dispatch(StackActions.push('Inbox')));
  await settle();
};

const seen = { includeHiddenElements: true };
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const press = async (name: string | RegExp) => {
  fireEvent.press(button(name));
  await settle();
};
/** The messages as screen readers read them, top to bottom. */
const rows = () =>
  screen
    .queryAllByTestId(/^message-/)
    .map(row => row.props.accessibilityLabel as string);
const jonas =
  'Jonas Okafor, Jonas sent you $40, For dinner on Saturday. Thanks again!';
const shipped =
  'Leather lead, Your order has shipped, The leather lead arrives tomorrow between 9 and 12.';
const bill =
  'City Electric, Bill due on 24 December, City Electric, $62.10. Auto-pay is on.';
const statement = 'Wallet, Statement ready, November is ready to read.';
/** Opens a message by tapping its title, where a sighted person taps. */
const openMessage = async (title: string) => {
  fireEvent.press(screen.getByText(title, seen));
  await settle();
};
const filter = (name: 'All' | 'Unread') =>
  fireEvent.press(screen.getAllByText(name).at(0)!);

let hardwareBack: (() => boolean | null | undefined)[] = [];
const pressAndroidBack = () =>
  act(() => {
    [...hardwareBack].reverse().some(listener => listener());
  });

beforeEach(() => {
  demo = undefined;
  language = undefined;
  hardwareBack = [];
  jest
    .spyOn(BackHandler, 'addEventListener')
    .mockImplementation((_, listener) => {
      hardwareBack.push(listener);

      return {
        remove: () => {
          hardwareBack = hardwareBack.filter(l => l !== listener);
        },
      };
    });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe('the list', () => {
  it('shows every message, the unread ones marked New', async () => {
    await openInbox();

    expect(rows()).toEqual([
      `${jonas}, New`,
      `${shipped}, New`,
      bill,
      statement,
    ]);
    expect(screen.getAllByText('New', seen)).toHaveLength(2);
    expect(screen.getByTestId('bottom-menu-container')).toBeTruthy();
  });

  it('filters the unread ones', async () => {
    await openInbox();

    filter('Unread');
    expect(rows()).toEqual([`${jonas}, New`, `${shipped}, New`]);
    filter('All');
    expect(rows()).toHaveLength(4);
  });

  it('puts an order from Checkout at the top, and the bell counts it', async () => {
    await openInbox();

    act(() => {
      demo?.run({ type: 'placeOrder', pay: 'wallet', slot: 'fridayMorning' });
    });

    expect(rows()[0]).toBe(
      'Shop order, Order placed, $56.00 in total. Delivery: Friday, 9 to 12., New',
    );
    act(() => navigationRef.goBack());
    await settle();
    expect(button('Inbox, 3 unread')).toBeTruthy();
  });
});

describe('a message', () => {
  it('opens with its text and is marked read', async () => {
    await openInbox();

    await openMessage('Jonas sent you $40');

    expect(
      screen.getByText('For dinner on Saturday. Thanks again!'),
    ).toBeTruthy();
    expect(screen.getByText('Jonas Okafor')).toBeTruthy();
    expect(demo?.state.messages.find(m => m.id === 'jonas')?.unread).toBe(
      false,
    );

    await press('Back to messages');
    expect(rows()[0]).toBe(jonas);
    expect(routes()).toEqual(['Tabs', 'Wallet', 'Inbox']);
  });

  it('closes with Android back, staying in the Inbox', async () => {
    await openInbox();
    await openMessage('Jonas sent you $40');

    pressAndroidBack();
    await settle();

    expect(routes()).toEqual(['Tabs', 'Wallet', 'Inbox']);
    expect(rows()).toHaveLength(4);
  });

  it('stays in Unread after it was read there, until the filter changes', async () => {
    await openInbox();
    filter('Unread');

    await openMessage('Jonas sent you $40');
    await press('Back to messages');

    expect(rows()).toEqual([jonas, `${shipped}, New`]);
    filter('All');
    filter('Unread');
    expect(rows()).toEqual([`${shipped}, New`]);
  });

  it('keeps the filter and the open message across a language change', async () => {
    await openInbox();
    filter('Unread');
    await openMessage('Jonas sent you $40');

    act(() => language?.setLanguage('tr'));
    await settle();

    expect(
      screen.getByText('Cumartesi akşamki yemek için. Tekrar teşekkürler!'),
    ).toBeTruthy();
    await press('Mesajlara dön');
    expect(rows()).toHaveLength(2);
  });
});

describe('mark all as read', () => {
  it('reads them all; Unread then shows the sleeping dog', async () => {
    await openInbox();
    filter('Unread');

    await press('Mark all as read');

    expect(demo?.state.messages.some(m => m.unread)).toBe(false);
    expect(rows()).toEqual([]);
    expect(screen.getByText('You are all caught up')).toBeTruthy();
    expect(screen.getByTestId('dog-face', seen)).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: 'Mark all as read' }),
    ).toBeNull();

    await press('Show all messages');
    expect(rows()).toEqual([jonas, shipped, bill, statement]);
  });
});

describe('refreshing', () => {
  it('shows loading rows for a moment when pulled down', async () => {
    jest.useFakeTimers();
    await openInbox();
    const scroll = screen.getByTestId('inbox-scroll');

    act(() => scroll.props.refreshControl.props.onRefresh());

    expect(rows()).toEqual([]);
    expect(screen.getAllByTestId('inbox-loading-row')).toHaveLength(4);
    expect(screen.getByLabelText('Loading messages')).toBeTruthy();

    await act(async () => {
      jest.advanceTimersByTime(1200);
    });
    expect(screen.queryAllByTestId('inbox-loading-row')).toHaveLength(0);
    expect(rows()).toHaveLength(4);
  });

  it('keeps the rows mounted while the loading rows show, so a touch on them can end', async () => {
    jest.useFakeTimers();
    await openInbox();
    const row = screen.getByTestId('message-jonas');

    // The finger is on a row as the list is pulled down.
    await act(async () =>
      screen.getByTestId('inbox-scroll').props.refreshControl.props.onRefresh(),
    );

    // The same row, not a new one: hidden from sight, from touch and from screen readers.
    expect(screen.getByTestId('message-jonas', seen)).toBe(row);
    expect(screen.queryByTestId('message-jonas')).toBeNull();
    const list = screen.getByTestId('inbox-list', seen);
    expect(list.props.pointerEvents).toBe('none');
    expect(list.props.style).toEqual(expect.objectContaining({ opacity: 0 }));
    expect(screen.getAllByTestId('inbox-loading-row')).toHaveLength(4);

    await act(async () => {
      jest.advanceTimersByTime(1200);
    });
    expect(screen.getByTestId('message-jonas')).toBe(row);
    expect(screen.getByTestId('inbox-list').props.pointerEvents).toBe('auto');
  });

  it('refreshes from the button at the top as well', async () => {
    jest.useFakeTimers();
    await openInbox();

    await press('Refresh');
    expect(screen.getAllByTestId('inbox-loading-row')).toHaveLength(4);
  });

  it('leaves no timer behind when the Inbox closes while it loads', async () => {
    jest.useFakeTimers();
    await openInbox();
    const before = jest.getTimerCount();

    await press('Refresh');
    expect(jest.getTimerCount()).toBeGreaterThan(before);
    act(() => navigationRef.goBack());
    await settle();

    expect(routes()).toEqual(['Tabs', 'Wallet']);
    expect(jest.getTimerCount()).toBeLessThanOrEqual(before);
  });
});

describe('the layout', () => {
  it('wraps the sender beside the avatar inside the message', async () => {
    await openInbox();
    await openMessage('Jonas sent you $40');
    const sender = screen.getByText('Jonas Okafor');
    let parent = sender.parent;
    while (parent && typeof parent.type !== 'string') {
      parent = parent.parent;
    }

    expect(styleOf(sender).flex ?? 0).toBe(0);
    expect(styleOf(parent!).flex).toBe(1);
  });
});

describe('in Turkish', () => {
  it('has the filters, the rows and the link in Turkish', async () => {
    await openInbox();
    act(() => language?.setLanguage('tr'));
    await settle();

    expect(screen.getAllByText('Okunmamış').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Yeni', seen)).toHaveLength(2);
    expect(button('Tümünü okundu say')).toBeTruthy();
    expect(
      within(screen.getByTestId('message-jonas')).getByText(
        'Jonas sana $40 gönderdi',
        seen,
      ),
    ).toBeTruthy();
  });
});
