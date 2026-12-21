/**
 * Send money: choosing who, the amount, the review, the code and the result, as a person goes
 * through them.
 *
 * @format
 */

import React from 'react';
import { AccessibilityInfo, BackHandler } from 'react-native';
import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { StackActions } from '@react-navigation/native';
import type { ReactTestInstance } from 'react-test-renderer';

import { AppContent, AppProviders } from '../App';
import { edgeToEdge } from '../test-utils/edges';
import { navigationRef } from '../src/navigation';
import { useDemo } from '../src/data/store';
import { useLanguage } from '../src/i18n/LanguageProvider';
import { useCoat } from '../src/theme/CoatProvider';

let demo: ReturnType<typeof useDemo> | undefined;
let language: ReturnType<typeof useLanguage> | undefined;
let coat: ReturnType<typeof useCoat> | undefined;

/** Reads the store, the language and the coat from outside the screens. */
const Probe = () => {
  demo = useDemo();
  language = useLanguage();
  coat = useCoat();

  return null;
};

const routes = () => navigationRef.getRootState()?.routes.map(r => r.name);
const top = () => {
  const state = navigationRef.getRootState();

  return state?.routes[state.index];
};

/** Whether the test runs on Jest's fake clock. */
const fakeClock = () => 'clock' in setTimeout;

/**
 * Lets the screen finish what it does on its own after an event: the code field reads the
 * system's reduce-motion setting once it mounts, and the tab view below the stack tidies up 32 ms
 * after it mounts or remounts.
 */
const settle = () =>
  fakeClock()
    ? act(async () => {
        jest.advanceTimersByTime(50);
      })
    : act(() => new Promise<void>(done => setTimeout(done, 50)));

/** The app, on the Wallet, or opened at Send money from outside. */
const openApp = async (send?: { step?: number }) => {
  render(
    <AppProviders>
      <Probe />
      <AppContent />
    </AppProviders>,
  );
  act(() => navigationRef.dispatch(StackActions.push('Wallet')));
  if (send) {
    act(() => navigationRef.dispatch(StackActions.push('SendMoney', send)));
  }
  await settle();
};

/** What a sighted person sees, including what screen readers hear as part of a whole row. */
const seen = { includeHiddenElements: true };

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const press = (name: string | RegExp) => fireEvent.press(button(name));
/** The field a person types into, by its name; a tab may share the name, as IBAN does. */
const field = (label: string) =>
  screen.getAllByLabelText(label).find(node => node.props.onChangeText)!;
const type = (label: string, text: string) =>
  fireEvent.changeText(field(label), text);
const stepShown = (n: number) => screen.getByText(`Step ${n} of 4`);
const contact = (name: string) =>
  screen.getByRole('radio', { name: new RegExp(`^${name}`) });

/** "Send money" under the balance; the Wallet's menu has an item of the same name. */
const startFromWallet = () => {
  const menu = screen.getByTestId('bottom-menu-container');
  const [underBalance] = screen
    .getAllByRole('button', { name: 'Send money' })
    .filter(b => !menu.findAll((n: ReactTestInstance) => n === b).length);
  fireEvent.press(underBalance);
};

/** Picks a contact as a screen reader does: the row is one control. */
const choose = (name: string) =>
  fireEvent(contact(name), 'accessibilityAction', {
    nativeEvent: { actionName: 'activate' },
  });

/** The Android back button, through the listener React Navigation adds to BackHandler. */
let hardwareBack: (() => boolean | null | undefined)[] = [];
const pressAndroidBack = () =>
  act(() => {
    [...hardwareBack].reverse().some(listener => listener());
  });

beforeEach(() => {
  demo = undefined;
  language = undefined;
  coat = undefined;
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

describe('Send money, the whole way', () => {
  it('sends to a contact, lowers the balance once and shows it on the Wallet', async () => {
    await openApp();
    startFromWallet();

    stepShown(1);
    expect(button('Continue')).toBeDisabled();
    choose('Jonas Okafor');
    expect(contact('Jonas Okafor').props.accessibilityState).toMatchObject({
      checked: true,
    });
    press('Continue');

    stepShown(2);
    expect(screen.getByText('Jonas Okafor')).toBeTruthy();
    type('Amount', '25.50');
    type('Note', 'Pizza');
    press('Continue');

    stepShown(3);
    expect(screen.getByText('$25.50')).toBeTruthy();
    expect(screen.getByLabelText('To, Jonas Okafor')).toBeTruthy();
    expect(screen.getByLabelText('From, Everyday 4821')).toBeTruthy();
    expect(screen.getByLabelText('Note, Pizza')).toBeTruthy();
    expect(screen.getByLabelText('Fee, Free')).toBeTruthy();
    press('Send money');
    await settle();

    stepShown(4);
    expect(screen.getByText(/Any six digits work here\./)).toBeTruthy();
    expect(button('Confirm')).toBeDisabled();
    type('Confirmation code', '123456');
    expect(demo?.state.balance).toBe(421860);
    press('Confirm');

    expect(screen.getByText('Payment sent')).toBeTruthy();
    expect(screen.getByText('Jonas Okafor received $25.50.')).toBeTruthy();
    expect(screen.queryByText(/of 4$/)).toBeNull();
    expect(demo?.state.balance).toBe(421860 - 2550);
    expect(demo?.state.transactions[0]).toMatchObject({
      title: { name: 'Jonas Okafor' },
      amount: -2550,
      note: 'Pizza',
    });

    press('Done');

    expect(routes()).toEqual(['Tabs', 'Wallet']);
    expect(screen.getByText('$4,193.10')).toBeTruthy();
    expect(
      screen.getByTestId(/^transaction-t-new/).props.accessibilityLabel,
    ).toBe('Jonas Okafor, Just now, minus $25.50, Note, Pizza');
  });

  it('picks a contact with a tap as well', async () => {
    await openApp({ step: 1 });

    fireEvent.press(
      within(contact('Selin Ilgaz')).getByText('Selin Ilgaz', seen),
    );

    expect(contact('Selin Ilgaz').props.accessibilityState).toMatchObject({
      checked: true,
    });
    expect(button('Continue')).toBeEnabled();
  });

  it('sends to an IBAN and an account holder, and saves them as a favourite', async () => {
    await openApp({ step: 1 });

    fireEvent.press(screen.getByRole('tab', { name: 'IBAN' }));
    expect(screen.getByText(/Any 24 digits work here\./)).toBeTruthy();
    expect(button('Continue')).toBeDisabled();

    // Check digits 00 are never given to an account: this IBAN cannot be a real one.
    type('IBAN', 'TR00 0000 0000 0000 0000 0000 00');
    expect(button('Continue')).toBeDisabled();
    type('Account holder', 'Ada Demir');
    expect(button('Continue')).toBeEnabled();
    press('Continue');

    expect(screen.getByText('Ada Demir')).toBeTruthy();
    type('Amount', '10');
    press('Continue');
    fireEvent.press(
      screen.getByRole('checkbox', { name: 'Save as a favourite' }),
    );
    expect(
      screen.getByRole('checkbox', { name: 'Save as a favourite' }).props
        .accessibilityState,
    ).toMatchObject({ checked: true });
    press('Send money');
    await settle();
    type('Confirmation code', '000000');
    press('Confirm');

    expect(screen.getByText('Ada Demir received $10.00.')).toBeTruthy();
    expect(demo?.state.balance).toBe(421860 - 1000);
    expect(demo?.state.contacts.at(-1)).toMatchObject({
      name: 'Ada Demir',
      favourite: true,
    });
  });

  it('asks for an IBAN of full length', async () => {
    await openApp({ step: 1 });
    fireEvent.press(screen.getByRole('tab', { name: 'IBAN' }));

    type('IBAN', 'TR00 0000 0000');
    type('Account holder', 'Ada Demir');

    expect(button('Continue')).toBeDisabled();
  });
});

describe('choosing who', () => {
  it('finds a contact by part of the name', async () => {
    await openApp({ step: 1 });

    type('Search contacts', 'pri');

    expect(
      screen.getAllByRole('radio').map(r => r.props.accessibilityLabel),
    ).toEqual(['Priya Bose, Rent, every month']);
  });

  it('says so when no contact has that name', async () => {
    await openApp({ step: 1 });

    type('Search contacts', 'zz');

    expect(screen.queryAllByRole('radio')).toHaveLength(0);
    expect(screen.getByText('No contact by that name')).toBeTruthy();
    expect(button('Continue')).toBeDisabled();
  });
});

describe('favourites', () => {
  const contactOrder = () =>
    screen
      .getAllByRole('radio')
      .map(r => (r.props.accessibilityLabel as string).split(',')[0]);
  const sendTo = (to: string, favourite: boolean) =>
    act(() =>
      demo!.dispatch({
        type: 'sendMoney',
        to,
        amount: 100,
        note: '',
        favourite,
      }),
    );

  it('come first, with a star that screen readers name', async () => {
    await openApp({ step: 1 });
    expect(contactOrder()).toEqual([
      'Jonas Okafor',
      'Selin Ilgaz',
      'Priya Bose',
      'Tomas Keller',
    ]);
    expect(screen.queryAllByTestId('favourite-star', seen)).toHaveLength(0);

    sendTo('Priya Bose', true);

    expect(contactOrder()).toEqual([
      'Priya Bose',
      'Jonas Okafor',
      'Selin Ilgaz',
      'Tomas Keller',
    ]);
    expect(contact('Priya Bose').props.accessibilityLabel).toBe(
      'Priya Bose, Favourite, Rent, every month',
    );
    expect(
      within(contact('Priya Bose')).getByTestId('favourite-star', seen),
    ).toBeTruthy();
    expect(contact('Jonas Okafor').props.accessibilityLabel).toBe(
      'Jonas Okafor, Paid you back yesterday',
    );
  });

  it('keep their own order among themselves, and a new favourite joins them', async () => {
    await openApp({ step: 1 });
    sendTo('Tomas Keller', true);
    sendTo('Selin Ilgaz', true);

    expect(contactOrder()).toEqual([
      'Selin Ilgaz',
      'Tomas Keller',
      'Jonas Okafor',
      'Priya Bose',
    ]);

    sendTo('Ada Novak', true);
    expect(contactOrder()[2]).toBe('Ada Novak');
  });

  it('are named in Turkish too', async () => {
    await openApp({ step: 1 });
    sendTo('Priya Bose', true);
    act(() => language?.setLanguage('tr'));
    await settle();

    expect(
      screen.getByRole('radio', { name: /^Priya Bose, Sık kullanılan,/ }),
    ).toBeTruthy();
  });
});

describe('the amount', () => {
  const toAmount = async () => {
    await openApp({ step: 1 });
    choose('Jonas Okafor');
    press('Continue');
  };

  it('blocks an empty amount, without an error', async () => {
    await toAmount();

    expect(button('Continue')).toBeDisabled();
    expect(screen.queryByText('More than your balance')).toBeNull();
    type('Amount', '0');
    expect(button('Continue')).toBeDisabled();
  });

  it('allows the whole balance', async () => {
    await toAmount();

    type('Amount', '4218.60');

    expect(button('Continue')).toBeEnabled();
    expect(screen.queryByText('More than your balance')).toBeNull();
  });

  it('says while typing that an amount is above the balance', async () => {
    await toAmount();

    type('Amount', '4218.61');

    expect(screen.getByText('More than your balance')).toBeTruthy();
    expect(screen.getByText('You have $4,218.60 available.')).toBeTruthy();
    expect(button('Continue')).toBeDisabled();

    type('Amount', '4218.6');
    expect(screen.queryByText('More than your balance')).toBeNull();
  });

  it('says so when the text is not an amount', async () => {
    await toAmount();

    type('Amount', '1.005');

    expect(screen.getByText('Write an amount like 40 or 40.50.')).toBeTruthy();
    expect(button('Continue')).toBeDisabled();
  });

  it('fills the amount with a quick amount and marks it', async () => {
    await toAmount();
    const quick = within(screen.getByLabelText('Quick amounts'));

    fireEvent.press(quick.getByRole('radio', { name: '$100' }));

    expect(field('Amount').props.value).toBe('100');
    expect(
      quick.getByRole('radio', { name: '$100' }).props.accessibilityState,
    ).toMatchObject({ selected: true });
    type('Amount', '100.00');
    expect(
      quick.getByRole('radio', { name: '$100' }).props.accessibilityState,
    ).toMatchObject({ selected: true });
    type('Amount', '99');
    expect(
      quick.getByRole('radio', { name: '$100' }).props.accessibilityState,
    ).toMatchObject({ selected: false });
  });
});

describe('going back', () => {
  it('goes from step 3 to step 2 with the Android back button, keeping the amount', async () => {
    await openApp({ step: 1 });
    choose('Jonas Okafor');
    press('Continue');
    type('Amount', '12.34');
    press('Continue');
    stepShown(3);

    pressAndroidBack();

    stepShown(2);
    expect(top()?.name).toBe('SendMoney');
    expect(field('Amount').props.value).toBe('12.34');
  });

  it('goes back a step with the back swipe too', async () => {
    await openApp({ step: 3 });

    act(() => navigationRef.dispatch(StackActions.pop()));

    stepShown(2);
    expect(top()?.name).toBe('SendMoney');
  });

  it('leaves the workflow with Back on the first step', async () => {
    await openApp({ step: 1 });

    press('Back');

    expect(routes()).toEqual(['Tabs', 'Wallet']);
  });

  it('leaves from the result instead of going back to the code', async () => {
    await openApp({ step: 4 });
    type('Confirmation code', '123456');
    press('Confirm');

    pressAndroidBack();

    expect(routes()).toEqual(['Tabs', 'Wallet']);
    expect(demo?.state.balance).toBe(421860 - 4000);
  });
});

describe('opened at a step', () => {
  it('at step 4, has sensible values in the steps before', async () => {
    await openApp({ step: 4 });

    stepShown(4);
    press('Previous step');
    stepShown(3);
    expect(screen.getByText('$40.00')).toBeTruthy();
    expect(screen.getByLabelText('To, Jonas Okafor')).toBeTruthy();

    press('Previous step');
    stepShown(2);
    expect(field('Amount').props.value).toBe('40.00');

    press('Previous step');
    stepShown(1);
    expect(contact('Jonas Okafor').props.accessibilityState).toMatchObject({
      checked: true,
    });

    press('Back');
    expect(routes()).toEqual(['Tabs', 'Wallet']);
  });

  it('at step 1, starts empty', async () => {
    await openApp({ step: 1 });

    expect(screen.queryAllByRole('radio', { checked: true })).toHaveLength(0);
    expect(button('Continue')).toBeDisabled();
  });
});

describe('the code', () => {
  it('counts down 90 seconds, then offers a new code that starts the clock again', async () => {
    jest.useFakeTimers();
    await openApp({ step: 4 });

    expect(screen.getByText('1:30', seen)).toBeTruthy();
    act(() => jest.advanceTimersByTime(26_000));
    expect(screen.getByText('1:04', seen)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Send a new one' })).toBeNull();

    type('Confirmation code', '12');
    act(() => jest.advanceTimersByTime(64_000));

    expect(screen.getByText('No code yet?')).toBeTruthy();
    press('Send a new one');

    expect(screen.getByText('1:30', seen)).toBeTruthy();
    expect(field('Confirmation code').props.value).toBe('');
  });

  it('leaves no timer behind when the code step goes away', async () => {
    jest.useFakeTimers();
    await openApp({ step: 3 });
    // Timers that run out, such as those of a press, go; what is left keeps running.
    const running = () => {
      act(() => jest.runOnlyPendingTimers());

      return jest.getTimerCount();
    };
    const before = running();

    press('Send money');
    await settle();
    stepShown(4);
    await settle();
    expect(running()).toBe(before + 1);

    press('Previous step');
    stepShown(3);
    expect(running()).toBe(before);

    press('Send money');
    await settle();
    screen.unmount();
    expect(running()).toBe(0);
  });

  it('sends once when Confirm is tapped twice', async () => {
    await openApp({ step: 4 });
    type('Confirmation code', '654321');
    const confirm = button('Confirm');

    // Both taps land before the screen draws again, as a quick double tap does.
    act(() => {
      fireEvent.press(confirm);
      fireEvent.press(confirm);
    });

    expect(demo?.state.balance).toBe(421860 - 4000);
    expect(
      demo?.state.transactions.filter(t => t.id.startsWith('t-new')),
    ).toHaveLength(1);
  });
});

describe('the result', () => {
  it('is announced once to screen readers, not again after a coat or language change', async () => {
    const said = jest
      .spyOn(AccessibilityInfo, 'announceForAccessibility')
      .mockImplementation(() => {});
    // React Native's Jest setup makes it a mock of its own, which keeps the calls of earlier tests.
    said.mockClear();
    await openApp({ step: 4 });
    type('Confirmation code', '123456');
    press('Confirm');

    const result = 'Payment sent. Jonas Okafor received $40.00.';
    expect(said.mock.calls.filter(([line]) => line === result)).toHaveLength(1);

    act(() => coat?.setCoat('Husky'));
    await settle();
    act(() => language?.setLanguage('tr'));
    await settle();

    expect(screen.getByText('Para gönderildi')).toBeTruthy();
    expect(
      said.mock.calls.filter(([line]) => /gönderildi|sent/.test(line)),
    ).toHaveLength(1);

    // Another payment is another result.
    act(() => language?.setLanguage('en'));
    await settle();
    press('Send another');
    choose('Selin Ilgaz');
    press('Continue');
    type('Amount', '5');
    press('Continue');
    press('Send money');
    await settle();
    type('Confirmation code', '123456');
    press('Confirm');

    expect(said).toHaveBeenLastCalledWith(
      'Payment sent. Selin Ilgaz received $5.00.',
    );
    expect(said.mock.calls.filter(([line]) => /sent/.test(line))).toHaveLength(
      2,
    );
  });

  it('starts again from the first step with "Send another"', async () => {
    await openApp({ step: 4 });
    type('Confirmation code', '123456');
    press('Confirm');

    press('Send another');

    stepShown(1);
    expect(screen.queryAllByRole('radio', { checked: true })).toHaveLength(0);
    expect(button('Continue')).toBeDisabled();
    expect(demo?.state.balance).toBe(421860 - 4000);
  });

  it('forgets the values once the workflow ends', async () => {
    await openApp();
    startFromWallet();
    choose('Priya Bose');
    press('Continue');
    type('Amount', '5');
    press('Continue');
    press('Send money');
    await settle();
    type('Confirmation code', '123456');
    press('Confirm');
    press('Done');

    startFromWallet();

    stepShown(1);
    expect(
      (top()?.params as { draft?: unknown } | undefined)?.draft,
    ).toBeUndefined();
    expect(screen.queryAllByRole('radio', { checked: true })).toHaveLength(0);
  });
});

describe('a coat or language change in the middle', () => {
  it('keeps the step and the values, in the new language', async () => {
    await openApp({ step: 1 });
    choose('Selin Ilgaz');
    press('Continue');
    type('Amount', '12.34');
    type('Note', 'Tickets');

    act(() => language?.setLanguage('tr'));
    await settle();

    expect(screen.getByText('Adım 2/4')).toBeTruthy();
    expect(field('Tutar').props.value).toBe('12.34');
    expect(field('Not').props.value).toBe('Tickets');

    act(() => coat?.setCoat('Husky'));
    await settle();

    expect(screen.getByText('Adım 2/4')).toBeTruthy();
    expect(field('Tutar').props.value).toBe('12.34');
    expect(screen.getByText('Selin Ilgaz')).toBeTruthy();
  });

  it('keeps the code typed so far', async () => {
    await openApp({ step: 4 });
    type('Confirmation code', '123');

    act(() => coat?.setCoat('Golden'));
    await settle();

    expect(field('Confirmation code').props.value).toBe('123');
  });

  it('goes on with the wait for a new code, and keeps a wait that ran out', async () => {
    jest.useFakeTimers();
    await openApp({ step: 4 });
    act(() => jest.advanceTimersByTime(30_000));
    expect(screen.getByText('1:00', seen)).toBeTruthy();

    act(() => coat?.setCoat('Husky'));
    await settle();
    expect(screen.getByText('1:00', seen)).toBeTruthy();

    act(() => jest.advanceTimersByTime(20_000));
    act(() => language?.setLanguage('tr'));
    await settle();
    expect(screen.getByText('0:40', seen)).toBeTruthy();

    act(() => jest.advanceTimersByTime(45_000));
    expect(button('Yenisini gönder')).toBeTruthy();
    act(() => coat?.setCoat('Golden'));
    await settle();
    expect(button('Yenisini gönder')).toBeTruthy();
    expect(screen.queryByText('Yeni kod için kalan süre')).toBeNull();
  });

  it('does not send again after the result, and stays on it', async () => {
    await openApp({ step: 4 });
    type('Confirmation code', '123456');
    press('Confirm');

    act(() => language?.setLanguage('tr'));
    await settle();
    act(() => coat?.setCoat('Weimaraner'));
    await settle();

    expect(screen.getByText('Para gönderildi')).toBeTruthy();
    expect(demo?.state.balance).toBe(421860 - 4000);
  });
});

describe('the search, in any phone language', () => {
  it.each(['ilgaz', 'ILGAZ', 'ılgaz', 'İlgaz'])(
    'finds Selin Ilgaz by %j',
    async query => {
      await openApp({ step: 1 });

      type('Search contacts', query);

      expect(
        screen.getAllByRole('radio').map(r => r.props.accessibilityLabel),
      ).toEqual(['Selin Ilgaz, Shared a bill last week']);
    },
  );
});

describe('when an earlier step is no longer valid', () => {
  /** Money that leaves the wallet elsewhere, for example in the Shop. */
  const spendElsewhere = (amount: number) =>
    demo!.dispatch({
      type: 'sendMoney',
      to: 'Priya Bose',
      amount,
      note: '',
      favourite: false,
    });

  it('on the review, says the amount is now above the balance and goes back to it', async () => {
    await openApp({ step: 3 });
    expect(button('Send money')).toBeEnabled();

    act(() => spendElsewhere(421860 - 1000));

    expect(screen.getByText('More than your balance')).toBeTruthy();
    expect(screen.getByText('You have $10.00 available.')).toBeTruthy();
    expect(button('Send money')).toBeDisabled();

    press('Change the amount');

    stepShown(2);
    expect(field('Amount').props.value).toBe('40.00');
    expect(screen.getByText('More than your balance')).toBeTruthy();
  });

  it('on the code step, blocks Confirm and says why', async () => {
    await openApp({ step: 4 });
    type('Confirmation code', '123456');
    expect(button('Confirm')).toBeEnabled();

    act(() => spendElsewhere(421860 - 1000));

    expect(button('Confirm')).toBeDisabled();
    expect(screen.getByText('More than your balance')).toBeTruthy();
    press('Change the amount');
    stepShown(2);
  });

  it('without a recipient, says so and goes back to the first step', async () => {
    render(
      <AppProviders>
        <Probe />
        <AppContent />
      </AppProviders>,
    );
    act(() =>
      navigationRef.dispatch(
        StackActions.push('SendMoney', {
          step: 3,
          draft: {
            how: 'contacts',
            query: '',
            contact: null,
            iban: '',
            holder: '',
            amount: '12',
            note: '',
            favourite: false,
            code: '',
            sent: false,
          },
        }),
      ),
    );
    await settle();

    expect(screen.getByText('No recipient yet')).toBeTruthy();
    expect(button('Send money')).toBeDisabled();
    press('Choose a recipient');
    stepShown(1);
  });

  it('shows success only when the money really moved', async () => {
    await openApp({ step: 4 });
    type('Confirmation code', '123456');
    const confirm = button('Confirm');

    // The balance drops and Confirm is pressed before the screen draws again.
    act(() => {
      spendElsewhere(421860 - 1000);
      fireEvent.press(confirm);
    });

    expect(screen.queryByText('Payment sent')).toBeNull();
    stepShown(4);
    expect(demo?.state.balance).toBe(1000);
    expect(
      demo?.state.transactions.filter(t => t.id.startsWith('t-new')),
    ).toHaveLength(1);
    expect(screen.getByText('More than your balance')).toBeTruthy();
  });
});

describe('a frozen Everyday card', () => {
  const freeze = (frozen = true) =>
    act(() => demo!.dispatch({ type: 'setCard', change: { frozen } }));
  const frozenTitle = 'Your Everyday card is frozen';

  it('on the review, says why and blocks Send; after unfreezing in Cards, the same step comes back', async () => {
    await openApp();
    freeze();
    startFromWallet();
    choose('Selin Ilgaz');
    press('Continue');
    type('Amount', '12.34');
    type('Note', 'Tickets');
    press('Continue');

    stepShown(3);
    expect(screen.getByText(frozenTitle)).toBeTruthy();
    expect(
      screen.getByText(
        'Payments are declined while it is frozen. Unfreeze it in Cards to send this money.',
      ),
    ).toBeTruthy();
    expect(button('Send money')).toBeDisabled();

    press('Go to Cards');
    expect(top()?.name).toBe('Cards');
    fireEvent.press(screen.getByRole('switch', { name: 'Freeze card' }));
    expect(demo?.state.card.frozen).toBe(false);
    pressAndroidBack();

    expect(top()?.name).toBe('SendMoney');
    stepShown(3);
    expect(screen.queryByText(frozenTitle)).toBeNull();
    expect(screen.getByText('$12.34')).toBeTruthy();
    expect(screen.getByLabelText('To, Selin Ilgaz')).toBeTruthy();
    expect(screen.getByLabelText('Note, Tickets')).toBeTruthy();
    expect(button('Send money')).toBeEnabled();
  });

  it('opened at the code step from outside, blocks Confirm and moves no money', async () => {
    await openApp();
    freeze();
    act(() =>
      navigationRef.dispatch(StackActions.push('SendMoney', { step: 4 })),
    );
    await settle();

    type('Confirmation code', '123456');
    expect(screen.getByText(frozenTitle)).toBeTruthy();
    expect(button('Confirm')).toBeDisabled();
    expect(demo?.state.balance).toBe(421860);
  });

  it('decides on the newest data: frozen just before Confirm, nothing is sent', async () => {
    await openApp({ step: 4 });
    type('Confirmation code', '123456');
    const confirm = button('Confirm');

    act(() => {
      demo!.dispatch({ type: 'setCard', change: { frozen: true } });
      fireEvent.press(confirm);
    });

    expect(screen.queryByText('Payment sent')).toBeNull();
    stepShown(4);
    expect(demo?.state.balance).toBe(421860);
    expect(screen.getByText(frozenTitle)).toBeTruthy();
    expect(field('Confirmation code').props.value).toBe('123456');
  });

  it('says it in Turkish after a language change, and keeps the step', async () => {
    await openApp({ step: 3 });
    freeze();

    act(() => language?.setLanguage('tr'));
    await settle();

    expect(screen.getByText('Adım 3/4')).toBeTruthy();
    expect(screen.getByText('Günlük kartın donduruldu')).toBeTruthy();
    expect(screen.getByRole('button', { name: "Kartlar'a git" })).toBeTruthy();
  });
});

describe('the favourite on the review', () => {
  it('stands on the step itself, without a strip of its own, and is easy to press', async () => {
    await openApp({ step: 3 });
    const box = screen.getByRole('checkbox', { name: 'Save as a favourite' });
    const style = (node: ReactTestInstance) =>
      Object.assign({}, ...[node.props.style].flat(Infinity).filter(Boolean));

    expect(style(box).minHeight).toBeGreaterThanOrEqual(44);
    // From the checkbox up to the step's scroll view, nothing paints a background.
    const painted: unknown[] = [];
    let node: ReactTestInstance | null = box;
    while (node && node.props.testID !== 'scroll-view-test-id') {
      if (typeof node.type === 'string') {
        painted.push(style(node).backgroundColor);
      }
      node = node.parent;
    }
    expect(node).not.toBeNull();
    expect(painted.filter(c => c !== undefined && c !== 'transparent')).toEqual(
      [],
    );

    fireEvent.press(box);
    expect(box.props.accessibilityState).toMatchObject({ checked: true });
  });
});

describe('the quick amounts', () => {
  it('scroll out to the edges of the screen', async () => {
    await openApp({ step: 2 });

    expect(edgeToEdge(screen.getByTestId('chip-group-scroll'))).toEqual({
      scroll: [0, 0],
      inside: [0, 0],
    });
  });
});
