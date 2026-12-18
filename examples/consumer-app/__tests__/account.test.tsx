/**
 * Account: the person, the photo, the alerts, the language, the links and signing out.
 *
 * @format
 */

import React from 'react';
import { BackHandler, Linking } from 'react-native';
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
import { navigationRef } from '../src/navigation';
import { useDemo } from '../src/data/store';
import { useLanguage } from '../src/i18n/LanguageProvider';
import { SignedOut } from '../src/features/account/SignedOut';

// The real signed-out view, with a record of every time it is drawn.
jest.mock('../src/features/account/SignedOut', () => {
  const actual = jest.requireActual('../src/features/account/SignedOut');

  return { SignedOut: jest.fn(actual.SignedOut) };
});

let demo: ReturnType<typeof useDemo> | undefined;
let language: ReturnType<typeof useLanguage> | undefined;

const Probe = () => {
  demo = useDemo();
  language = useLanguage();

  return null;
};

const routes = () => navigationRef.getRootState()?.routes.map(r => r.name);
const top = () => {
  const state = navigationRef.getRootState();

  return state?.routes[state.index];
};

/** Lets the screen, the toast and the sheets finish what they do on their own. */
const settle = () => act(() => new Promise<void>(done => setTimeout(done, 50)));

/** The app on Account, opened from the Apps tab; `signedOut` signs the person out first. */
const openAccount = async ({ signedOut = false } = {}) => {
  render(
    <AppProviders>
      <Probe />
      <AppContent />
    </AppProviders>,
  );
  if (signedOut) {
    act(() => {
      demo?.run({ type: 'signOut' });
    });
  }
  act(() => navigationRef.dispatch(StackActions.push('Account')));
  await settle();
};

const seen = { includeHiddenElements: true };
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const press = async (name: string | RegExp) => {
  fireEvent.press(button(name));
  await settle();
};
const avatar = () => within(screen.getByTestId('profile-avatar', seen));
/** Activates a row as a screen reader does: the whole row is one button. */
const activate = async (name: string) => {
  fireEvent(button(name), 'accessibilityAction', {
    nativeEvent: { actionName: 'activate' },
  });
  await settle();
};
/**
 * Opens the photo menu. The library lists its items in a FlashList, which draws them only once it
 * knows its size; a phone reports it when the list is laid out, and so does this.
 */
const openPhotoMenu = async () => {
  await press('Change profile photo');
  fireEvent(screen.getByTestId('action-menu-test-id'), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 342, height: 200 } },
  });
  await settle();
};
/** Taps a row where a sighted person does: on its title. */
const tap = async (title: string) => {
  fireEvent.press(screen.getByText(title, seen));
  await settle();
};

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
});

describe('the person', () => {
  it('shows the name, the initials, the number and the verified badge', async () => {
    await openAccount();

    expect(screen.getByText('Mara Lindqvist')).toBeTruthy();
    expect(avatar().getByText('ML', seen)).toBeTruthy();
    expect(screen.getByText('0(555) 010 20 30')).toBeTruthy();
    expect(screen.getByText('Verified')).toBeTruthy();
  });

  it('leads to the Inbox from the bell, which counts the unread messages', async () => {
    await openAccount();

    await press('Inbox, 2 unread');
    expect(top()?.name).toBe('Inbox');
  });

  it('closes back to where it was opened from', async () => {
    await openAccount();

    await press('Close');
    expect(routes()).toEqual(['Tabs']);
  });
});

describe('the photo', () => {
  it('offers to take or choose one, which is a sample and says so', async () => {
    await openAccount();

    await openPhotoMenu();
    expect(screen.getByText('Take a photo')).toBeTruthy();
    expect(screen.getByText('Choose from library')).toBeTruthy();
    // There is no photo yet to remove.
    expect(screen.queryByText('Remove photo')).toBeNull();

    fireEvent.press(screen.getByText('Take a photo'));
    await settle();

    expect(screen.queryByText('Choose from library')).toBeNull();
    expect(screen.getByText('Sample photo added')).toBeTruthy();
    expect(
      screen.getByText('This demo opens no camera; a sample photo stands in.'),
    ).toBeTruthy();
    expect(avatar().getByTestId('profile-photo', seen)).toBeTruthy();
    expect(demo?.state.user.photo).toBe(true);
  });

  it('chooses one from the library, also a sample', async () => {
    await openAccount();

    await openPhotoMenu();
    fireEvent.press(screen.getByText('Choose from library'));
    await settle();

    expect(
      screen.getByText(
        'This demo opens no photo library; a sample photo stands in.',
      ),
    ).toBeTruthy();
    expect(avatar().getByTestId('profile-photo', seen)).toBeTruthy();
  });

  it('removes it, and the initials stand in again', async () => {
    await openAccount();
    act(() => {
      demo?.run({ type: 'setPhoto', on: true });
    });

    await openPhotoMenu();
    fireEvent.press(screen.getByText('Remove photo'));
    await settle();

    expect(screen.getByText('Photo removed')).toBeTruthy();
    expect(avatar().queryByTestId('profile-photo', seen)).toBeNull();
    expect(avatar().getByText('ML', seen)).toBeTruthy();
    expect(demo?.state.user.photo).toBe(false);
  });
});

describe('the alerts', () => {
  it('keeps payment alerts and haptics in the store; sign-in alerts are required', async () => {
    await openAccount();
    const toggle = (name: string) => screen.getByRole('switch', { name });

    fireEvent.press(toggle('Haptics'));
    expect(demo?.state.alerts.haptics).toBe(true);
    fireEvent.press(toggle('Payment alerts'));
    expect(demo?.state.alerts.payments).toBe(false);

    expect(screen.getByText('Required')).toBeTruthy();
    expect(toggle('Sign-in alerts').props.accessibilityState).toMatchObject({
      checked: true,
      disabled: true,
    });
  });
});

describe('the language', () => {
  it('switches the texts, and stays on Account at the same place', async () => {
    await openAccount();
    const scroll = () => screen.getByTestId('account-scroll');
    // The person scrolls down and lets go.
    fireEvent(scroll(), 'scrollEndDrag', {
      nativeEvent: { contentOffset: { x: 0, y: 240 } },
    });
    // The place is read once, when the screen opens: a scroll does not move the list back.
    expect(scroll().props.contentOffset).toEqual({ x: 0, y: 0 });

    await tap('Language');
    const turkish = await screen.findByRole('radio', { name: 'Türkçe' });
    expect(
      screen.getByRole('radio', { name: 'English' }).props.accessibilityState,
    ).toMatchObject({ checked: true });
    // Tapped where a sighted person taps: on its name.
    fireEvent.press(within(turkish).getByText('Türkçe', seen));
    await settle();

    expect(language?.language).toBe('tr');
    expect(routes()).toEqual(['Tabs', 'Account']);
    expect(screen.getByText('Hesap')).toBeTruthy();
    expect(button('Dil, Türkçe')).toBeTruthy();
    expect(screen.getByText('Bildirimler')).toBeTruthy();
    expect(screen.getByText('Çıkış yap')).toBeTruthy();
    // The sheet went with the remount; the person is where they were.
    expect(screen.queryByRole('radio', { name: 'English' })).toBeNull();
    expect(scroll().props.contentOffset).toEqual({ x: 0, y: 240 });
  });
});

describe('the links', () => {
  it('asks for the Help icon as for the other rows: in grey-900, the default way', async () => {
    await openAccount();
    const iconOf = (name: string) =>
      screen
        .getByRole('button', { name })
        .findAll(
          (node: ReactTestInstance) => (node.type as unknown) === 'SvgMock',
        )[0];
    const help = iconOf('Help, opens the docs in your browser');
    const cards = iconOf('Cards');

    // The library draws help.svg's lines in the colour it is given (its own test pins the
    // drawing), so the row no longer needs a stroke mode of its own.
    expect(help.props.fill).toBe(themeConfig.colors['grey-900']);
    expect(help.props.stroke).toBeUndefined();
    expect(help.props).toEqual(cards.props);
  });

  it('opens Cards', async () => {
    await openAccount();

    await tap('Cards');
    expect(top()?.name).toBe('Cards');
  });

  it('opens Cards for a screen reader too', async () => {
    await openAccount();

    await activate('Cards');
    expect(top()?.name).toBe('Cards');
  });

  it('opens the docs in the browser', async () => {
    await openAccount();
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);

    await activate('Help, opens the docs in your browser');

    expect(open).toHaveBeenCalledWith('https://docs-rottui.tansuk.dev');
    expect(screen.queryByText('The docs did not open')).toBeNull();
  });

  it('says so when the docs cannot be opened', async () => {
    await openAccount();
    jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('no browser'));

    await tap('Help');

    expect(screen.getByText('The docs did not open')).toBeTruthy();
    expect(
      screen.getByText('Open docs-rottui.tansuk.dev in a browser.'),
    ).toBeTruthy();
  });
});

describe('signing out', () => {
  it('asks first; Stay keeps the person signed in', async () => {
    await openAccount();

    await press('Sign out');
    expect(await screen.findByText('Sign out?')).toBeTruthy();
    expect(
      screen.getByText('You will need a new code to get back in.'),
    ).toBeTruthy();
    fireEvent.press(screen.getByText('Stay'));
    await settle();

    expect(screen.queryByText('Sign out?')).toBeNull();
    expect(demo?.state.user.signedIn).toBe(true);
    expect(routes()).toEqual(['Tabs', 'Account']);
  });

  it('leaves Account before the person is forgotten, so it never shows nobody', async () => {
    await openAccount();
    const signedOut = jest.mocked(SignedOut);
    signedOut.mockClear();

    await press('Sign out');
    await screen.findByText('Sign out?');
    fireEvent.press(screen.getAllByText('Sign out').at(-1)!);
    await settle();

    expect(signedOut).not.toHaveBeenCalled();
    expect(routes()).toEqual(['Tabs', 'SignIn']);
  });

  it('then opens Sign in with nothing behind it that shows the old person', async () => {
    await openAccount();
    act(() => navigationRef.dispatch(StackActions.push('Inbox')));
    act(() => navigationRef.dispatch(StackActions.push('Account')));
    await settle();

    await press('Sign out');
    await screen.findByText('Sign out?');
    fireEvent.press(screen.getAllByText('Sign out').at(-1)!);
    await settle();

    expect(routes()).toEqual(['Tabs', 'SignIn']);
    expect(screen.getByText('Step 1 of 3')).toBeTruthy();
    expect(screen.queryByText('Mara Lindqvist')).toBeNull();
    // What signing out resets: the person and their settings; the demo's money, cart,
    // messages and the delivery address stay.
    expect(demo?.state.user).toEqual({
      signedIn: false,
      name: '',
      phone: '',
      born: null,
      news: false,
      photo: false,
      address: '14 Harbour Lane',
    });
    expect(demo?.state.alerts).toEqual({ payments: true, haptics: false });
    expect(demo?.state.balance).toBe(421860);

    pressAndroidBack();
    expect(routes()).toEqual(['Tabs']);
  });

  it('resets the alerts the person changed', async () => {
    await openAccount();
    fireEvent.press(screen.getByRole('switch', { name: 'Haptics' }));

    await press('Sign out');
    await screen.findByText('Sign out?');
    fireEvent.press(screen.getAllByText('Sign out').at(-1)!);
    await settle();

    expect(demo?.state.alerts.haptics).toBe(false);
  });
});

describe('with nobody signed in', () => {
  it('says so, with a way to sign in', async () => {
    await openAccount({ signedOut: true });

    expect(screen.getByText('Nobody is signed in')).toBeTruthy();
    expect(screen.queryByText('Sign out')).toBeNull();

    await press('Sign in');
    expect(routes()).toEqual(['Tabs', 'SignIn']);
    expect(screen.getByText('Step 1 of 3')).toBeTruthy();
  });
});
