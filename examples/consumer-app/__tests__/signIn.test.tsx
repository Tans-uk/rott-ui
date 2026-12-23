/**
 * Sign in: the number and the terms, the code, then the name and the date of birth, as a person
 * goes through them. It ends on Account.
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
import type { ReactTestInstance } from 'react-test-renderer';

import { AppContent, AppProviders } from '../App';
import { navigationRef } from '../src/navigation';
import { styleOf } from '../test-utils/edges';
import { sheetButton } from '../test-utils/sheet';
import { useDemo } from '../src/data/store';
import { dayOf } from '../src/data/person';
import { useLanguage } from '../src/i18n/LanguageProvider';
import { useCoat } from '../src/theme/CoatProvider';
import { blinkPause } from '../src/features/home/LiveDog';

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

const fakeClock = () => 'clock' in setTimeout;

/** Lets the screen finish what it does on its own after an event, as in the other workflows. */
const settle = () =>
  fakeClock()
    ? act(async () => {
        jest.advanceTimersByTime(50);
      })
    : act(() => new Promise<void>(done => setTimeout(done, 50)));

/** The app, with Sign in opened on it, from the first step or at a later one. */
const openSignIn = async (params?: { step?: number }) => {
  render(
    <AppProviders>
      <Probe />
      <AppContent />
    </AppProviders>,
  );
  act(() => navigationRef.dispatch(StackActions.push('SignIn', params)));
  await settle();
};

const seen = { includeHiddenElements: true };
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const press = async (name: string | RegExp) => {
  fireEvent.press(button(name));
  await settle();
};
const field = (label: string) =>
  screen.getAllByLabelText(label).find(node => node.props.onChangeText)!;
const type = (label: string, text: string) =>
  fireEvent.changeText(field(label), text);
const stepShown = (n: number, of = 'of') =>
  screen.getByText(of === 'of' ? `Step ${n} of 3` : `Adım ${n}/3`);
const terms = (name = 'I agree to the terms') =>
  screen.getByRole('checkbox', { name });
const agree = () => fireEvent.press(terms());

/** Picks a day in the library's date field, as the native picker hands it over, and confirms. */
const pickBirthday = async (year: number, month: number, day: number) => {
  fireEvent.press(screen.getByTestId('date-input-value-container'));
  const picker = await screen.findByTestId('date-input-test-id');
  fireEvent(
    picker,
    'change',
    { type: 'set' },
    new Date(year, month - 1, day, 15, 30),
  );
  fireEvent.press(screen.getByTestId('date-input-confirm-button'));
  await settle();
};

/** The nearest view around an element. */
const hostAbove = (node: ReactTestInstance) => {
  let parent = node.parent;
  while (parent && typeof parent.type !== 'string') {
    parent = parent.parent;
  }

  return parent!;
};

/** Steps 1 and 2 with a number and a code. */
const throughTheCode = async () => {
  type('Phone number', '5550102030');
  agree();
  await press('Send the code');
  type('Confirmation code', '123456');
  await press('Continue');
};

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

describe('Sign in, the whole way', () => {
  it('goes from the number to Account, with the name and its initials', async () => {
    await openSignIn();

    stepShown(1);
    expect(screen.getByText('What is your number?')).toBeTruthy();
    expect(button('Send the code')).toBeDisabled();
    await throughTheCode();

    stepShown(3);
    expect(button('Create account')).toBeDisabled();
    type('Full name', '  ilgaz   ışık ');
    await pickBirthday(1990, 5, 14);
    expect(screen.getByText('1990-05-14')).toBeTruthy();
    fireEvent.press(screen.getByRole('switch', { name: 'Product news' }));
    await press('Create account');

    expect(routes()).toEqual(['Tabs', 'Account']);
    expect(demo?.state.user).toMatchObject({
      signedIn: true,
      name: 'ilgaz ışık',
      phone: '5550102030',
      born: '1990-05-14',
      news: true,
      address: '14 Harbour Lane',
    });
    expect(screen.getByText('ilgaz ışık')).toBeTruthy();
    expect(
      within(screen.getByTestId('profile-avatar', seen)).getByText('II', seen),
    ).toBeTruthy();
  });

  it('writes the initials the Turkish way in Turkish', async () => {
    await openSignIn({ step: 3 });
    act(() => language?.setLanguage('tr'));
    await settle();

    type('Ad soyad', 'ilgaz ışık');
    await pickBirthday(1990, 5, 14);
    await press('Hesabı oluştur');

    expect(top()?.name).toBe('Account');
    expect(screen.getByText('İI', seen)).toBeTruthy();
  });

  it('leaves Sign in out of the back stack: Android back and the swipe leave Account', async () => {
    await openSignIn({ step: 3 });
    await pickBirthday(1990, 5, 14);
    await press('Create account');
    expect(routes()).toEqual(['Tabs', 'Account']);

    pressAndroidBack();
    expect(routes()).toEqual(['Tabs']);
  });

  it('leaves Account with the back swipe, not into Sign in', async () => {
    await openSignIn({ step: 3 });
    await pickBirthday(1990, 5, 14);
    await press('Create account');

    act(() => navigationRef.dispatch(StackActions.pop()));
    expect(routes()).toEqual(['Tabs']);
  });

  it('shows the new name on the card in the Wallet and in Checkout', async () => {
    await openSignIn({ step: 3 });
    type('Full name', 'Ada Ross');
    await pickBirthday(1990, 5, 14);
    await press('Create account');

    act(() => navigationRef.dispatch(StackActions.push('Cards')));
    await settle();
    expect(
      screen.getByLabelText(/^Everyday card ending in 4821, Ada Ross/),
    ).toBeTruthy();

    act(() => navigationRef.dispatch(StackActions.push('Checkout')));
    await settle();
    await press('Continue');
    expect(field('Full name').props.value).toBe('Ada Ross');
  });

  it('starts empty the next time: the values went with the workflow', async () => {
    await openSignIn();
    await throughTheCode();
    type('Full name', 'Ada Ross');
    await pickBirthday(1990, 5, 14);
    await press('Create account');

    act(() => navigationRef.dispatch(StackActions.push('SignIn')));
    await settle();

    stepShown(1);
    expect(field('Phone number').props.value).toBe('');
    expect(terms().props.accessibilityState).toMatchObject({ checked: false });
    expect(top()?.params).toBeUndefined();
  });
});

describe('the number and the terms', () => {
  it('says how many digits are still missing', async () => {
    await openSignIn();

    expect(
      screen.getByText('Any ten digits work here. Nothing is sent.'),
    ).toBeTruthy();
    type('Phone number', '555010');
    expect(screen.getByText('4 more digits')).toBeTruthy();
    type('Phone number', '555010203');
    expect(screen.getByText('1 more digit')).toBeTruthy();
    type('Phone number', '5550102030');
    expect(screen.queryByText(/more digit/)).toBeNull();
    expect(field('Phone number').props.value).toBe('0(555) 010 20 30');
  });

  it('takes all ten digits of a number pasted with the country code', async () => {
    await openSignIn();

    type('Phone number', '+90 555 010 20 30');
    agree();

    expect(field('Phone number').props.value).toBe('0(555) 010 20 30');
    expect(screen.queryByText(/more digit/)).toBeNull();
    expect(button('Send the code')).toBeEnabled();
  });

  it('says what is missing when a pasted number really is too short', async () => {
    await openSignIn();

    type('Phone number', '+90 555 010 20');
    agree();

    expect(field('Phone number').props.value).toBe('0(555) 010 20');
    expect(screen.getByText('2 more digits')).toBeTruthy();
    expect(button('Send the code')).toBeDisabled();
  });

  it('has no button that opens the phone’s contacts', async () => {
    await openSignIn();

    expect(screen.queryByTestId('input-field-right-icon')).toBeNull();
  });

  it('asks for the terms to be accepted', async () => {
    await openSignIn();
    type('Phone number', '5550102030');

    expect(button('Send the code')).toBeDisabled();
    agree();
    expect(terms().props.accessibilityState).toMatchObject({ checked: true });
    expect(button('Send the code')).toBeEnabled();
    agree();
    expect(button('Send the code')).toBeDisabled();
  });

  it('opens the terms in a sheet, which closes again', async () => {
    await openSignIn();

    await press('Read the terms');
    expect(await screen.findByText(/This is a demo app\./)).toBeTruthy();
    fireEvent.press(sheetButton('Close'));
    await settle();

    expect(screen.queryByText(/This is a demo app\./)).toBeNull();
    stepShown(1);
  });
});

describe('the code', () => {
  it('names the number, says any six digits work, and needs all six', async () => {
    await openSignIn();
    type('Phone number', '5550102030');
    agree();
    await press('Send the code');

    stepShown(2);
    expect(
      screen.getByText(
        'Type the code we sent to 0(555) 010 20 30. Any six digits work here.',
      ),
    ).toBeTruthy();
    expect(screen.getByText('New code in')).toBeTruthy();
    expect(button('Continue')).toBeDisabled();
    type('Confirmation code', '12345');
    expect(button('Continue')).toBeDisabled();
    type('Confirmation code', '123456');
    expect(button('Continue')).toBeEnabled();
  });

  it('goes back a step with Android back, keeping the number', async () => {
    await openSignIn();
    type('Phone number', '5550102030');
    agree();
    await press('Send the code');

    pressAndroidBack();
    await settle();

    stepShown(1);
    expect(field('Phone number').props.value).toBe('0(555) 010 20 30');
  });

  it('leaves no timer behind when the code step is left', async () => {
    jest.useFakeTimers();
    const dogWaits = jest.spyOn(blinkPause, 'next');
    await openSignIn();
    const before = jest.getTimerCount();
    type('Phone number', '5550102030');
    agree();
    await press('Send the code');
    expect(jest.getTimerCount()).toBeGreaterThan(before);

    // Every way out of the code step is a step back, which takes the timer with it.
    pressAndroidBack();
    await settle();
    stepShown(1);
    expect(jest.getTimerCount()).toBe(before);

    const waitsBefore = dogWaits.mock.calls.length;
    await press('Back');
    expect(routes()).toEqual(['Tabs']);
    // Back on the tabs, the dog of the Components tab starts one wait for his next blink: one
    // timer more than on the first step, his, and none left by the code.
    expect(dogWaits.mock.calls.length).toBe(waitsBefore + 1);
    expect(jest.getTimerCount()).toBe(before + 1);
  });
});

describe('the name and the date of birth', () => {
  const nameError = 'Write your name with at least one letter.';

  it('does not take spaces, or no letter at all, as a name', async () => {
    await openSignIn({ step: 3 });
    await pickBirthday(1990, 5, 14);
    expect(button('Create account')).toBeEnabled();

    type('Full name', '   ');
    expect(screen.getByText(nameError)).toBeTruthy();
    expect(button('Create account')).toBeDisabled();

    type('Full name', '😀');
    expect(screen.getByText(nameError)).toBeTruthy();
    expect(button('Create account')).toBeDisabled();

    type('Full name', 'Anne-Marie 😀 Ross');
    expect(screen.queryByText(nameError)).toBeNull();
    expect(screen.getByText('AR', seen)).toBeTruthy();
    expect(button('Create account')).toBeEnabled();
  });

  it('asks for a date of birth', async () => {
    await openSignIn({ step: 3 });

    expect(screen.getByText('Choose a date')).toBeTruthy();
    expect(button('Create account')).toBeDisabled();
  });

  it('opens the picker at 1 January 1995, up to the last birthday of someone 18 today, and fills nothing until OK', async () => {
    jest.useFakeTimers({ now: new Date(2026, 11, 17, 12) });
    await openSignIn({ step: 3 });

    fireEvent.press(screen.getByTestId('date-input-value-container'));
    const picker = await screen.findByTestId('date-input-test-id');

    // The library hands the native picker noon of each day, so only the days are compared.
    expect(dayOf(picker.props.value)).toBe('1995-01-01');
    expect(dayOf(picker.props.maximumDate)).toBe('2008-12-17');
    expect(screen.getByText('Choose a date')).toBeTruthy();
    expect(button('Create account')).toBeDisabled();

    fireEvent.press(screen.getByTestId('date-input-confirm-button'));
    await settle();
    expect(screen.getByText('1995-01-01')).toBeTruthy();
    expect(button('Create account')).toBeEnabled();
  });

  it('stops at the 18th birthday: a later day becomes that day', async () => {
    jest.useFakeTimers({ now: new Date(2026, 11, 17, 12) });
    await openSignIn({ step: 3 });

    await pickBirthday(2008, 12, 18);

    expect(screen.getByText('2008-12-17')).toBeTruthy();
    expect(screen.queryByText(/18 or older/)).toBeNull();
  });

  it('stops a day still to come at the 18th birthday too', async () => {
    jest.useFakeTimers({ now: new Date(2026, 11, 17, 12) });
    await openSignIn({ step: 3 });

    await pickBirthday(2027, 1, 1);

    expect(screen.getByText('2008-12-17')).toBeTruthy();
    expect(screen.queryByText('That date is still to come.')).toBeNull();
  });

  it('does not offer the 29th of February on the 28th, 18 years on', async () => {
    jest.useFakeTimers({ now: new Date(2026, 1, 28, 12) });
    await openSignIn({ step: 3 });

    await pickBirthday(2008, 2, 29);
    expect(screen.getByText('2008-02-28')).toBeTruthy();
  });

  it('lets the 29th of February in on the 1st of March', async () => {
    jest.useFakeTimers({ now: new Date(2026, 2, 1, 12) });
    await openSignIn({ step: 3 });

    await pickBirthday(2008, 2, 29);
    expect(screen.getByText('2008-02-29')).toBeTruthy();
    expect(screen.queryByText(/18 or older/)).toBeNull();
    expect(button('Create account')).toBeEnabled();
  });

  it('wraps the line beside the initials inside the content', async () => {
    await openSignIn({ step: 3 });
    const hint = screen.getByText(
      'Your initials stand in until you add a photo.',
    );

    // A text that grows into a row's space overran the margin on iOS; a view takes the space
    // and the text wraps inside it.
    expect(styleOf(hint).flex ?? 0).toBe(0);
    expect(styleOf(hostAbove(hint)).flex).toBe(1);
  });
});

describe('opened at a step from outside', () => {
  it('fills the steps before it with sensible values', async () => {
    await openSignIn({ step: 3 });

    stepShown(3);
    expect(field('Full name').props.value).toBe('Mara Lindqvist');

    await press('Previous step');
    stepShown(2);
    expect(field('Confirmation code').props.value).toBe('123456');
    expect(button('Continue')).toBeEnabled();

    await press('Previous step');
    stepShown(1);
    expect(field('Phone number').props.value).toBe('0(555) 010 20 30');
    expect(terms().props.accessibilityState).toMatchObject({ checked: true });

    await press('Back');
    expect(routes()).toEqual(['Tabs']);
  });

  it('opened past the last step, shows the last step and signs nobody in', async () => {
    await openSignIn({ step: 4 });

    stepShown(3);
    expect(routes()).toEqual(['Tabs', 'SignIn']);
  });
});

describe('a coat or language change in the middle', () => {
  it('goes on with the wait for a new code, and keeps a wait that ran out', async () => {
    jest.useFakeTimers();
    await openSignIn();
    type('Phone number', '5550102030');
    agree();
    await press('Send the code');
    act(() => jest.advanceTimersByTime(30_000));
    expect(screen.getByText('1:00', seen)).toBeTruthy();

    act(() => language?.setLanguage('tr'));
    await settle();
    expect(screen.getByText('1:00', seen)).toBeTruthy();

    act(() => jest.advanceTimersByTime(20_000));
    act(() => coat?.setCoat('Husky'));
    await settle();
    expect(screen.getByText('0:40', seen)).toBeTruthy();

    act(() => jest.advanceTimersByTime(45_000));
    expect(button('Yenisini gönder')).toBeTruthy();
    act(() => language?.setLanguage('en'));
    await settle();
    expect(button('Send a new one')).toBeTruthy();
    expect(screen.queryByText('New code in')).toBeNull();
  });

  it('goes on with the wait when opened at the code step from outside', async () => {
    jest.useFakeTimers();
    await openSignIn({ step: 2 });
    act(() => jest.advanceTimersByTime(30_000));

    act(() => coat?.setCoat('Husky'));
    await settle();

    expect(screen.getByText('1:00', seen)).toBeTruthy();
  });

  it('starts the wait again when the code is sent again from the first step', async () => {
    jest.useFakeTimers();
    await openSignIn();
    type('Phone number', '5550102030');
    agree();
    await press('Send the code');
    act(() => jest.advanceTimersByTime(30_000));

    await press('Previous step');
    await press('Send the code');

    expect(screen.getByText('1:30', seen)).toBeTruthy();
  });

  it('keeps the step and the values', async () => {
    await openSignIn();
    type('Phone number', '5550102030');
    agree();
    await press('Send the code');
    type('Confirmation code', '12');

    act(() => language?.setLanguage('tr'));
    await settle();
    act(() => coat?.setCoat('Husky'));
    await settle();

    stepShown(2, 'tr');
    expect(
      screen.getByText(
        '0(555) 010 20 30 numarasına gönderdiğimiz kodu yaz. Burada herhangi altı rakam işe yarar.',
      ),
    ).toBeTruthy();
    expect(field('Onay kodu').props.value).toBe('12');

    await press('Önceki adım');
    expect(field('Telefon numarası').props.value).toBe('0(555) 010 20 30');
    expect(
      terms('Koşulları kabul ediyorum').props.accessibilityState,
    ).toMatchObject({ checked: true });
  });
});
