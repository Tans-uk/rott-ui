/**
 * Checkout: the cart, the delivery, the payment and the result, as a person goes through them.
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
    const friday = await screen.findByRole('radio', { name: 'Friday, 9 to 12' });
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

    expect(screen.queryByRole('radio', { name: 'Saturday, 10 to 14' })).toBeNull();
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
    expect(demo?.state.messages[0]).toMatchObject({ kind: 'order', total: 5600 });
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
      screen.getByText('You have $10.00 and the order is $56.00. Pay by card instead.'),
    ).toBeTruthy();
    expect(button('Pay $56.00')).toBeDisabled();

    chooseCard();
    fillCard();
    press('Pay $56.00');

    expect(screen.getByText('Order placed')).toBeTruthy();
    expect(demo?.state.balance).toBe(1000);
  });

  it('pays once when Pay is tapped twice', async () => {
    await openCheckout(3);
    const pay = button('Pay $56.00');

    act(() => {
      fireEvent.press(pay);
      fireEvent.press(pay);
    });

    expect(demo?.state.balance).toBe(421860 - 5600);
    expect(demo?.state.messages.filter(m => m.kind === 'order')).toHaveLength(1);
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

  it('goes back to the shop', async () => {
    await pay();

    press('Back to shop');

    expect(routes()).toEqual(['Tabs', 'Shop']);
    expect(button('Cart, empty')).toBeTruthy();
  });

  it('goes to the example apps', async () => {
    await pay();

    press('See example apps');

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
      demo!.dispatch({ type: 'setQuantity', id: 'lead', option: '1.2m', quantity: 0 });
      demo!.dispatch({ type: 'setQuantity', id: 'bowl', option: 'medium', quantity: 0 });
    });
    act(() => navigationRef.dispatch(StackActions.push('Checkout', { step: 3 })));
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
      demo!.dispatch({ type: 'setQuantity', id: 'lead', option: '1.2m', quantity: 0 });
      demo!.dispatch({ type: 'setQuantity', id: 'bowl', option: 'medium', quantity: 0 });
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
