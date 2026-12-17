/**
 * Checkout: the cart, the delivery, the payment and the result, as a person goes through them.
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

import { themeConfig } from '@tansuk/rott-ui';
import type { ReactTestInstance } from 'react-test-renderer';

import { AppContent, AppProviders } from '../App';
import { styleOf } from '../test-utils/edges';
import { en } from '../src/i18n/en';
import { tr } from '../src/i18n/tr';
import { slots } from '../src/data/seed';
import { navigationRef } from '../src/navigation';
import { useDemo } from '../src/data/store';
import { useLanguage } from '../src/i18n/LanguageProvider';
import { useCoat } from '../src/theme/CoatProvider';

let demo: ReturnType<typeof useDemo> | undefined;
let language: ReturnType<typeof useLanguage> | undefined;
let coat: ReturnType<typeof useCoat> | undefined;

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

/** Lets the tab view below the stack tidy up after a mount or a remount. */
const settle = () => act(() => new Promise<void>(done => setTimeout(done, 50)));

/** The app on the Shop, with Checkout opened from it, or opened at a step from outside. */
const openCheckout = async (step?: number) => {
  render(
    <AppProviders>
      <Probe />
      <AppContent />
    </AppProviders>,
  );
  act(() => navigationRef.dispatch(StackActions.push('Shop')));
  act(() =>
    navigationRef.dispatch(
      StackActions.push('Checkout', step ? { step } : undefined),
    ),
  );
  await settle();
};

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const press = (name: string | RegExp) => fireEvent.press(button(name));
const field = (label: string) =>
  screen.getAllByLabelText(label).find(node => node.props.onChangeText)!;
const type = (label: string, text: string) =>
  fireEvent.changeText(field(label), text);
const stepShown = (n: number) => screen.getByText(`Step ${n} of 3`);
const row = (label: string) => screen.getByLabelText(label);
/** Taps a way to pay where a sighted person does: on its row. */
const chooseCard = () =>
  fireEvent.press(
    within(
      screen.getByRole('radio', { name: 'Another card, Debit or credit card' }),
    ).getByText('Another card', { includeHiddenElements: true }),
  );

/** The Android back button, through the listener React Navigation adds to BackHandler. */
let hardwareBack: (() => boolean | null | undefined)[] = [];
const pressAndroidBack = () =>
  act(() => {
    [...hardwareBack].reverse().some(listener => listener());
  });

/** Made-up numbers that fail the Luhn check, so none of them is a real card. */
const fillCard = () => {
  type('Card number', '4242424242424241');
  type('Expires', '1230');
  type('CVC', '123');
};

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
});

describe('the cart', () => {
  it('lists the lines with their totals; delivery is free from $50', async () => {
    await openCheckout();

    stepShown(1);
    expect(row('Leather lead, 1.2 m, $38, quantity 1')).toBeTruthy();
    expect(row('Steel bowl, Medium, $18, quantity 1')).toBeTruthy();
    expect(row('Subtotal, $56.00')).toBeTruthy();
    expect(row('Delivery, Free')).toBeTruthy();
    expect(row('Total, $56.00')).toBeTruthy();
    expect(screen.queryByText(/more for free delivery/)).toBeNull();
    expect(button('Continue')).toBeEnabled();
  });

  it('charges $5 for delivery below $50 and says how much is missing', async () => {
    await openCheckout();

    press('One less Leather lead');

    expect(screen.queryByLabelText(/^Leather lead/)).toBeNull();
    expect(row('Subtotal, $18.00')).toBeTruthy();
    expect(row('Delivery, $5.00')).toBeTruthy();
    expect(row('Total, $23.00')).toBeTruthy();
    expect(screen.getByText('Add $32.00 more for free delivery.')).toBeTruthy();

    press('One more Steel bowl');
    press('One more Steel bowl');
    expect(row('Subtotal, $54.00')).toBeTruthy();
    expect(row('Delivery, Free')).toBeTruthy();
    expect(screen.queryByText(/more for free delivery/)).toBeNull();
  });

  it('shows an empty cart with a way back to the shop, and no delivery cost', async () => {
    await openCheckout();

    press('One less Leather lead');
    press('One less Steel bowl');

    expect(screen.getByText('Your cart is empty')).toBeTruthy();
    expect(screen.queryByLabelText(/^Delivery,/)).toBeNull();
    expect(button('Continue')).toBeDisabled();

    press('Back to shop');
    expect(routes()).toEqual(['Tabs', 'Shop']);
  });
});

describe('the delivery', () => {
  it('starts with the name and the address, and asks for both', async () => {
    await openCheckout();
    press('Continue');

    stepShown(2);
    expect(field('Full name').props.value).toBe('Mara Lindqvist');
    expect(field('Address').props.value).toBe('14 Harbour Lane');
    expect(button('Continue')).toBeEnabled();

    type('Full name', ' ');
    expect(button('Continue')).toBeDisabled();
    type('Full name', 'Ada Ross');
    type('Address', '14');
    expect(button('Continue')).toBeDisabled();
  });

  it('chooses the delivery time in a sheet, which closes, and shows it on the payment', async () => {
    await openCheckout();
    press('Continue');

    press('Delivery time, Tomorrow, 9 to 12');
    const friday = await screen.findByRole('radio', {
      name: 'Friday, 9 to 12',
    });
    expect(screen.getAllByRole('radio')).toHaveLength(4);
    expect(
      screen.getByRole('radio', { name: 'Tomorrow, 9 to 12' }).props
        .accessibilityState,
    ).toMatchObject({ checked: true });

    await act(async () => {
      fireEvent(friday, 'accessibilityAction', {
        nativeEvent: { actionName: 'activate' },
      });
    });

    expect(
      screen.queryByRole('radio', { name: 'Saturday, 10 to 14' }),
    ).toBeNull();
    expect(button('Delivery time, Friday, 9 to 12')).toBeTruthy();

    press('Continue');
    stepShown(3);
    expect(row('Delivery, Friday, 9 to 12')).toBeTruthy();
  });

  it('switches "Leave it at the door"', async () => {
    await openCheckout(2);

    const door = screen.getByRole('switch', { name: /Leave it at the door/ });
    expect(door.props.accessibilityState).toMatchObject({ checked: true });
    fireEvent.press(door);
    expect(
      screen.getByRole('switch', { name: /Leave it at the door/ }).props
        .accessibilityState,
    ).toMatchObject({ checked: false });
  });
});

describe('paying', () => {
  it('from the wallet: lowers the balance and empties the cart', async () => {
    await openCheckout(3);

    expect(
      screen.getByRole('radio', { name: 'Wallet, $4,218.60 available' }).props
        .accessibilityState,
    ).toMatchObject({ checked: true });
    expect(row('Total, $56.00')).toBeTruthy();
    press('Pay $56.00');

    expect(screen.getByText('Order placed')).toBeTruthy();
    expect(
      screen.getByText(
        'It arrives tomorrow, 9 to 12. We will message you when it ships.',
      ),
    ).toBeTruthy();
    expect(demo?.state.balance).toBe(421860 - 5600);
    expect(demo?.state.transactions[0]).toMatchObject({
      title: { text: 'shopOrder' },
      amount: -5600,
    });
    expect(demo?.state.cart).toEqual([]);
  });

  it('by card: blocked until the card is complete, and the balance stays', async () => {
    await openCheckout(3);

    chooseCard();
    expect(button('Pay $56.00')).toBeDisabled();

    type('Card number', '4242424242424241');
    type('Expires', '1230');
    expect(button('Pay $56.00')).toBeDisabled();
    type('CVC', '123');
    expect(button('Pay $56.00')).toBeEnabled();

    press('Pay $56.00');

    expect(screen.getByText('Order placed')).toBeTruthy();
    expect(demo?.state.balance).toBe(421860);
    expect(demo?.state.cart).toEqual([]);
    expect(demo?.state.messages[0]).toMatchObject({
      kind: 'order',
      total: 5600,
    });
  });

  it('says when the wallet cannot pay, and the card still can', async () => {
    await openCheckout(3);

    act(() =>
      demo!.dispatch({
        type: 'sendMoney',
        to: 'Priya Bose',
        amount: 421860 - 1000,
        note: '',
        favourite: false,
      }),
    );

    expect(screen.getByText('Not enough in your wallet')).toBeTruthy();
    expect(
      screen.getByText(
        'You have $10.00 and the order is $56.00. Pay by card instead.',
      ),
    ).toBeTruthy();
    expect(button('Pay $56.00')).toBeDisabled();

    chooseCard();
    fillCard();
    press('Pay $56.00');

    expect(screen.getByText('Order placed')).toBeTruthy();
    expect(demo?.state.balance).toBe(1000);
  });

  it('with a frozen card, refuses the wallet and says why, leaves the cart, and another card pays', async () => {
    await openCheckout(3);
    act(() =>
      demo!.dispatch({ type: 'setCard', change: { frozen: true } }),
    );

    expect(screen.getByText('Your Everyday card is frozen')).toBeTruthy();
    expect(
      screen.getByText(
        'Paying from the wallet is declined while it is frozen. Unfreeze it in Cards, or pay with another card.',
      ),
    ).toBeTruthy();
    expect(button('Pay $56.00')).toBeDisabled();
    expect(demo?.state.cart).toHaveLength(2);

    chooseCard();
    expect(screen.queryByText('Your Everyday card is frozen')).toBeNull();
    fillCard();
    press('Pay $56.00');

    expect(screen.getByText('Order placed')).toBeTruthy();
    expect(demo?.state.balance).toBe(421860);
  });

  it('with a frozen card, goes to Cards and back to the payment as it was', async () => {
    await openCheckout(3);
    act(() =>
      demo!.dispatch({ type: 'setCard', change: { frozen: true } }),
    );
    press('Go to Cards');
    expect(top()?.name).toBe('Cards');

    fireEvent.press(screen.getByRole('switch', { name: 'Freeze card' }));
    pressAndroidBack();

    expect(top()?.name).toBe('Checkout');
    stepShown(3);
    expect(screen.queryByText('Your Everyday card is frozen')).toBeNull();
    press('Pay $56.00');
    expect(screen.getByText('Order placed')).toBeTruthy();
    expect(demo?.state.balance).toBe(421860 - 5600);
  });

  it('with a card frozen just before Pay, places no order and leaves the cart', async () => {
    await openCheckout(3);
    const pay = button('Pay $56.00');

    act(() => {
      demo!.dispatch({ type: 'setCard', change: { frozen: true } });
      fireEvent.press(pay);
    });

    expect(screen.queryByText('Order placed')).toBeNull();
    stepShown(3);
    expect(demo?.state.cart).toHaveLength(2);
    expect(demo?.state.balance).toBe(421860);
    expect(screen.getByText('Your Everyday card is frozen')).toBeTruthy();
  });

  it('offers an added card beside another card; it pays without touching the balance', async () => {
    await openCheckout(3);
    act(() =>
      demo!.dispatch({ type: 'addCard', last4: '4241', expires: '12/30' }),
    );

    const saved = screen.getByRole('radio', {
      name: 'Card ending in 4241, Expires 12/30',
    });
    expect(
      screen.getByRole('radio', { name: 'Another card, Debit or credit card' }),
    ).toBeTruthy();
    fireEvent.press(
      within(saved).getByText('Card ending in 4241', {
        includeHiddenElements: true,
      }),
    );
    expect(
      screen.getByRole('radio', { name: 'Card ending in 4241, Expires 12/30' })
        .props.accessibilityState,
    ).toMatchObject({ checked: true });
    expect(screen.queryByLabelText('Card number')).toBeNull();

    press('Pay $56.00');

    expect(screen.getByText('Order placed')).toBeTruthy();
    expect(demo?.state.balance).toBe(421860);
    expect(demo?.state.cart).toEqual([]);
  });

  it('pays with an added card while the Everyday card is frozen', async () => {
    await openCheckout(3);
    act(() => {
      demo!.dispatch({ type: 'addCard', last4: '4241', expires: '12/30' });
      demo!.dispatch({ type: 'setCard', change: { frozen: true } });
    });

    fireEvent(
      screen.getByRole('radio', { name: 'Card ending in 4241, Expires 12/30' }),
      'accessibilityAction',
      { nativeEvent: { actionName: 'activate' } },
    );
    expect(screen.queryByText('Your Everyday card is frozen')).toBeNull();
    press('Pay $56.00');

    expect(screen.getByText('Order placed')).toBeTruthy();
    expect(demo?.state.balance).toBe(421860);
  });

  it('pays once when Pay is tapped twice', async () => {
    await openCheckout(3);
    const pay = button('Pay $56.00');

    act(() => {
      fireEvent.press(pay);
      fireEvent.press(pay);
    });

    expect(demo?.state.balance).toBe(421860 - 5600);
    expect(demo?.state.messages.filter(m => m.kind === 'order')).toHaveLength(
      1,
    );
  });

  it('never pays twice for one checkout, even with a cart filled again', async () => {
    await openCheckout(3);
    const pay = button('Pay $56.00');

    // Paid, then something lands in the cart and Pay is pressed again before the screen draws.
    act(() => {
      fireEvent.press(pay);
      demo!.dispatch({ type: 'addToCart', id: 'toy', quantity: 1 });
      fireEvent.press(pay);
    });

    expect(demo?.state.messages.filter(m => m.kind === 'order')).toHaveLength(
      1,
    );
    expect(demo?.state.cart).toEqual([{ id: 'toy', quantity: 1 }]);
  });

  it('cannot pay a checkout that is already paid', async () => {
    render(
      <AppProviders>
        <Probe />
        <AppContent />
      </AppProviders>,
    );
    act(() =>
      navigationRef.dispatch(
        StackActions.push('Checkout', {
          step: 3,
          draft: {
            name: 'Mara Lindqvist',
            address: '14 Harbour Lane',
            slot: 'tomorrowMorning',
            note: '',
            door: true,
            pay: 'wallet',
            card: { number: '', expiry: '', cvc: '' },
            paid: true,
          },
        }),
      ),
    );
    await settle();

    // Pay is off for a paid draft. Pressing it would prove nothing: a disabled button calls
    // nothing. That the order itself is never placed twice is "never pays twice" above.
    expect(button('Pay $56.00')).toBeDisabled();
  });

  it('forgets the card once the order is placed', async () => {
    await openCheckout(3);
    chooseCard();
    fillCard();

    press('Pay $56.00');

    expect(screen.getByText('Order placed')).toBeTruthy();
    expect(
      (top()?.params as { draft?: { card: unknown } }).draft?.card,
    ).toEqual({ number: '', expiry: '', cvc: '' });
  });

  it('shows the order placed only when it really was', async () => {
    await openCheckout(3);
    const pay = button('Pay $56.00');

    // The wallet runs low and Pay is pressed before the screen draws again.
    act(() => {
      demo!.dispatch({
        type: 'sendMoney',
        to: 'Priya Bose',
        amount: 421860 - 1000,
        note: '',
        favourite: false,
      });
      fireEvent.press(pay);
    });

    expect(screen.queryByText('Order placed')).toBeNull();
    stepShown(3);
    expect(demo?.state.cart).toHaveLength(2);
  });
});

describe('the result', () => {
  const pay = async () => {
    await openCheckout(3);
    press('Pay $56.00');
  };

  it('is announced once to screen readers, not again after a coat or language change', async () => {
    const said = jest
      .spyOn(AccessibilityInfo, 'announceForAccessibility')
      .mockImplementation(() => {});
    // React Native's Jest setup makes it a mock of its own, which keeps the calls of earlier tests.
    said.mockClear();
    await pay();

    expect(said).toHaveBeenCalledWith(
      'Order placed. It arrives tomorrow, 9 to 12. We will message you when it ships.',
    );
    const count = () =>
      said.mock.calls.filter(([line]) => /Order placed|Sipariş/.test(line))
        .length;
    expect(count()).toBe(1);

    act(() => language?.setLanguage('tr'));
    await settle();
    act(() => coat?.setCoat('Golden'));
    await settle();

    expect(count()).toBe(1);
  });

  it('goes back to the shop', async () => {
    await pay();

    press('Back to shop');

    expect(routes()).toEqual(['Tabs', 'Shop']);
    expect(button('Cart, empty')).toBeTruthy();
  });

  it('goes to the example apps', async () => {
    await pay();

    press('See example apps');
    // The tab bar finishes switching on a short timer of its own.
    await settle();

    expect(routes()).toEqual(['Tabs']);
    const tabs = top()?.state;
    expect(tabs?.routeNames?.[tabs.index ?? 0]).toBe('Apps');
  });

  it('leaves the workflow with Android back', async () => {
    await pay();

    pressAndroidBack();

    expect(routes()).toEqual(['Tabs', 'Shop']);
  });
});

describe('opened at a step from outside', () => {
  it('has sensible values before it, and a cart that is not empty', async () => {
    render(
      <AppProviders>
        <Probe />
        <AppContent />
      </AppProviders>,
    );
    act(() => {
      demo!.dispatch({
        type: 'setQuantity',
        id: 'lead',
        option: '1.2m',
        quantity: 0,
      });
      demo!.dispatch({
        type: 'setQuantity',
        id: 'bowl',
        option: 'medium',
        quantity: 0,
      });
    });
    act(() =>
      navigationRef.dispatch(StackActions.push('Checkout', { step: 3 })),
    );
    await settle();

    stepShown(3);
    expect(row('Total, $56.00')).toBeTruthy();
    press('Previous step');
    stepShown(2);
    expect(field('Full name').props.value).toBe('Mara Lindqvist');
    expect(button('Delivery time, Tomorrow, 9 to 12')).toBeTruthy();
    press('Previous step');
    stepShown(1);
    expect(row('Leather lead, 1.2 m, $38, quantity 1')).toBeTruthy();
  });

  it('says on the payment when the cart was emptied, with the way back', async () => {
    await openCheckout(3);

    act(() => {
      demo!.dispatch({
        type: 'setQuantity',
        id: 'lead',
        option: '1.2m',
        quantity: 0,
      });
      demo!.dispatch({
        type: 'setQuantity',
        id: 'bowl',
        option: 'medium',
        quantity: 0,
      });
    });

    expect(button('Pay $0.00')).toBeDisabled();
    press('Back to the cart');
    stepShown(1);
    expect(screen.getByText('Your cart is empty')).toBeTruthy();
  });
});

describe('a coat or language change in the middle', () => {
  it('keeps the step and what was entered, in the new language', async () => {
    await openCheckout();
    press('Continue');
    type('Full name', 'Ada Ross');
    type('Note for the courier', 'Gate 4');

    act(() => language?.setLanguage('tr'));
    await settle();

    expect(screen.getByText('Adım 2/3')).toBeTruthy();
    expect(field('Ad soyad').props.value).toBe('Ada Ross');
    expect(field('Kurye için not').props.value).toBe('Gate 4');

    act(() => coat?.setCoat('Golden'));
    await settle();

    expect(screen.getByText('Adım 2/3')).toBeTruthy();
    expect(field('Ad soyad').props.value).toBe('Ada Ross');
  });

  it('keeps the card typed so far', async () => {
    await openCheckout(3);
    chooseCard();
    type('Card number', '4242424242424241');

    act(() => coat?.setCoat('Husky'));
    await settle();

    expect(field('Card number').props.value).toContain('4241');
    expect(
      screen.getByRole('radio', { name: 'Another card, Debit or credit card' })
        .props.accessibilityState,
    ).toMatchObject({ checked: true });
  });
});

describe('the delivery-time sheet', () => {
  it('draws its rows on the white sheet, in line with its title, with every radio visible', async () => {
    await openCheckout(2);
    press('Delivery time, Tomorrow, 9 to 12');
    await screen.findByRole('radio', { name: 'Friday, 9 to 12' });
    const grey = themeConfig.colors['grey-200'];
    const all = (root: ReactTestInstance) =>
      root.findAll(n => typeof n.type === 'string');

    for (const radio of screen.getAllByRole('radio')) {
      const painted = all(radio).map(n => styleOf(n).backgroundColor);
      // No grey block behind the row; only a chosen radio fills its dot.
      const clear = ['transparent', 'rgba(0, 0, 0, 0)'];
      expect(
        painted.filter(c => c && !clear.includes(c as string) && c !== grey),
      ).toEqual(
        radio.props.accessibilityState.checked
          ? [themeConfig.colors.primary]
          : [],
      );
      expect(painted).not.toContain(grey);
      // The ring of the radio, grey when it is not chosen, on white.
      const rings = all(radio).filter(n => styleOf(n).borderWidth === 2);
      expect(rings.map(n => styleOf(n).borderColor)).toContain(
        radio.props.accessibilityState.checked
          ? themeConfig.colors.primary
          : grey,
      );
      // In line with the sheet's title: the row adds no inset of its own.
      const row = all(radio).find(
        n =>
          n.props.accessibilityRole === undefined &&
          styleOf(n).paddingVertical !== undefined,
      );
      expect(
        styleOf(row!).paddingLeft ?? styleOf(row!).paddingHorizontal ?? 0,
      ).toBe(0);
    }
  });
});

describe('the delivery time inside a sentence', () => {
  const english = {
    tomorrowMorning:
      'It arrives tomorrow, 9 to 12. We will message you when it ships.',
    tomorrowAfternoon:
      'It arrives tomorrow, 14 to 18. We will message you when it ships.',
    fridayMorning:
      'It arrives Friday, 9 to 12. We will message you when it ships.',
    saturday:
      'It arrives Saturday, 10 to 14. We will message you when it ships.',
  };
  const turkish = {
    tomorrowMorning:
      'Siparişin yarın 09.00–12.00 arasında gelecek. Kargoya verilince sana haber vereceğiz.',
    tomorrowAfternoon:
      'Siparişin yarın 14.00–18.00 arasında gelecek. Kargoya verilince sana haber vereceğiz.',
    fridayMorning:
      'Siparişin cuma 09.00–12.00 arasında gelecek. Kargoya verilince sana haber vereceğiz.',
    saturday:
      'Siparişin cumartesi 10.00–14.00 arasında gelecek. Kargoya verilince sana haber vereceğiz.',
  };

  it.each(slots)('says when %s arrives, in both languages', slot => {
    expect(en.checkout.arrives(en.seed.slotInSentence[slot])).toBe(
      english[slot],
    );
    expect(tr.checkout.arrives(tr.seed.slotInSentence[slot])).toBe(
      turkish[slot],
    );
  });

  it('keeps the day as it is written', async () => {
    await openCheckout(2);
    press('Delivery time, Tomorrow, 9 to 12');
    const friday = await screen.findByRole('radio', {
      name: 'Friday, 9 to 12',
    });
    await act(async () => {
      fireEvent(friday, 'accessibilityAction', {
        nativeEvent: { actionName: 'activate' },
      });
    });
    press('Continue');
    press('Pay $56.00');

    expect(screen.getByText(english.fridayMorning)).toBeTruthy();
  });
});

describe('opened at a step with an empty cart', () => {
  it('never shows or says that the cart is empty before the sample cart arrives', async () => {
    const said = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    // The mock may already be one that other tests called.
    said.mockClear();
    render(
      <AppProviders>
        <Probe />
        <AppContent />
      </AppProviders>,
    );
    act(() => {
      demo!.dispatch({
        type: 'setQuantity',
        id: 'lead',
        option: '1.2m',
        quantity: 0,
      });
      demo!.dispatch({
        type: 'setQuantity',
        id: 'bowl',
        option: 'medium',
        quantity: 0,
      });
    });
    act(() =>
      navigationRef.dispatch(StackActions.push('Checkout', { step: 3 })),
    );
    await settle();

    expect(said.mock.calls.flat().join(' ')).not.toMatch(/cart is empty/i);
    expect(screen.queryByText('Your cart is empty')).toBeNull();
    expect(button('Pay $56.00')).toBeEnabled();
  });
});

describe('a coat change while the delivery-time sheet is open', () => {
  it('leaves no sheet behind, and the sheet opens once again', async () => {
    await openCheckout(2);
    press('Delivery time, Tomorrow, 9 to 12');
    await screen.findByRole('radio', { name: 'Friday, 9 to 12' });

    act(() => coat?.setCoat('Husky'));
    await settle();

    expect(screen.queryAllByRole('radio')).toHaveLength(0);
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    stepShown(2);

    press('Delivery time, Tomorrow, 9 to 12');
    await screen.findByRole('radio', { name: 'Friday, 9 to 12' });
    expect(screen.getAllByRole('radio')).toHaveLength(4);
  });
});
