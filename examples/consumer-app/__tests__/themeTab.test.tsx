/**
 * The Theme tab: picking a coat recolours the app and keeps the person where they were, the
 * rott.config.ts for the coat, the tones, the status bar, and the way to the library checks.
 *
 * @format
 */

import React, { useEffect } from 'react';
import { NativeModules, processColor, StatusBar } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { Label, Modal, RottProvider } from '@tansuk/rott-ui';

import App, { AppContent, AppProviders } from '../App';
import { navigationRef } from '../src/navigation';
import { useCoat, type CoatName } from '../src/theme/CoatProvider';
import { CodeBlock } from '../src/ui/CodeBlock';

const rootRoutes = () =>
  navigationRef.getRootState()?.routes.map(route => route.name);

const isSelected = (name: string) =>
  screen.getByRole('tab', { name }).props.accessibilityState?.selected;

const openTheme = () =>
  fireEvent.press(screen.getByRole('tab', { name: 'Theme' }));

const coat = (name: string) => screen.getByRole('radio', { name });

/**
 * What React Native last told its native status bar module. It sends only what changed since the
 * last time, also when that was in another test, so this is never reset.
 */
const told: { style?: string; hidden?: boolean } = {};

/** The status bar on screen once the frame's updates have run: its icons and whether it shows. */
const statusBar = async () => {
  await act(() => new Promise<void>(resolve => setImmediate(resolve)));

  return { ...told };
};

beforeAll(() => {
  const { setStyle, setHidden } = NativeModules.StatusBarManager;
  setStyle.mockImplementation((style: string) => {
    told.style = style;
  });
  setHidden.mockImplementation((hidden: boolean) => {
    told.hidden = hidden;
  });
});

let underTheApp: ReturnType<typeof StatusBar.pushStackEntry>;

beforeEach(() => {
  // A known start, which the app's screens have to win over: hidden, dark icons.
  underTheApp = StatusBar.pushStackEntry({
    hidden: true,
    barStyle: 'dark-content',
  });
});

afterEach(() => {
  StatusBar.popStackEntry(underTheApp);
  jest.restoreAllMocks();
});

describe('Pick a coat', () => {
  it('offers the four coats with the Rottweiler picked', () => {
    render(<App />);
    openTheme();

    expect(screen.getByRole('header', { name: 'Pick a coat' })).toBeTruthy();
    expect(
      screen
        .getAllByRole('radio')
        .map(button => button.props.accessibilityLabel),
    ).toEqual(['Rottweiler', 'Weimaraner', 'Golden', 'Husky']);
    expect(coat('Rottweiler').props.accessibilityState?.checked).toBe(true);
    expect(coat('Husky').props.accessibilityState?.checked).toBe(false);
  });

  it('recolours the components and stays on the Theme tab when Husky is picked', () => {
    render(<App />);
    openTheme();
    expect(screen.getByRole('button', { name: 'Button' })).toHaveStyle({
      backgroundColor: '#A33C08',
    });

    fireEvent.press(coat('Husky'));

    expect(screen.getByRole('button', { name: 'Button' })).toHaveStyle({
      backgroundColor: '#1F6A8C',
    });
    expect(isSelected('Theme')).toBe(true);
    expect(coat('Husky').props.accessibilityState?.checked).toBe(true);
    expect(coat('Rottweiler').props.accessibilityState?.checked).toBe(false);
  });

  it('draws the dog in the picked coat, only ears and markings on the coat', () => {
    render(<App />);
    openTheme();
    const fill = (testID: string) =>
      screen.getByTestId(testID, { includeHiddenElements: true }).props.fill
        ?.payload;

    fireEvent.press(coat('Husky'));

    expect(fill('dog-muzzle')).toBe(processColor('#DCE6EC'));
    expect(fill('dog-nose')).toBe(processColor('#26323D'));
    // The header has the colour of his coat: no head, no outline.
    expect(
      screen.queryByTestId('dog-head', { includeHiddenElements: true }),
    ).toBeNull();
    expect(
      screen.queryAllByTestId('dog-outline', { includeHiddenElements: true }),
    ).toHaveLength(0);
  });

  it('paints the neutral solid tone of the coat', () => {
    render(<App />);
    openTheme();
    const neutralSolid = () => screen.getByTestId('tone-neutral-solid');

    expect(neutralSolid()).toHaveStyle({
      backgroundColor: 'rgba(162, 150, 138, 1)',
    });

    fireEvent.press(coat('Weimaraner'));
    expect(neutralSolid()).toHaveStyle({ backgroundColor: '#C9C9D1' });

    fireEvent.press(coat('Golden'));
    expect(neutralSolid()).toHaveStyle({ backgroundColor: '#E6D5BB' });
  });

  it('colours the tab bar from the coat', () => {
    render(<App />);
    openTheme();

    fireEvent.press(coat('Golden'));

    // The active tab is a tan pill: the coat's secondary.
    expect(screen.getByRole('tab', { name: 'Theme' })).toHaveStyle({
      backgroundColor: '#FFD58A',
    });
  });
});

describe('rott.config.ts', () => {
  it('shows the config of the picked coat with every colour it sets', () => {
    render(<App />);
    openTheme();
    fireEvent.press(coat('Weimaraner'));

    const code = screen.getByTestId('code-block-text');
    const text = [code.props.children].flat().join('');

    expect(text).toContain(
      "import { defaultThemeConfig, defineRottConfig } from '@tansuk/rott-ui/config';",
    );
    expect(text).toContain(
      '    neutral: {\n      ...defaultThemeConfig.tones.neutral,',
    );
    for (const line of [
      "'grey-900': '#4A4A55',",
      "'grey-800': '#505059',",
      "secondary: '#C9C3CF',",
      "primary: '#5B4B8A',",
      "'primary-100': '#E6E1F2',",
      "'primary-800': '#453873',",
      "'primary-700': '#5B4B8A',",
      "'neutral-alpha-900': 'rgba(74, 74, 85, 0.9)',",
      "solidBackground: '#C9C9D1',",
    ]) {
      expect(text).toContain(line);
    }
  });

  it('copies the config and says so for a moment', () => {
    jest.useFakeTimers();
    try {
      render(<App />);
      openTheme();
      const text = [screen.getByTestId('code-block-text').props.children]
        .flat()
        .join('');

      fireEvent.press(screen.getByRole('button', { name: 'Copy' }));

      expect(Clipboard.setString).toHaveBeenLastCalledWith(text);
      expect(screen.getByRole('button', { name: 'Copied' })).toBeTruthy();

      act(() => jest.advanceTimersByTime(2000));
      expect(screen.getByRole('button', { name: 'Copy' })).toBeTruthy();
    } finally {
      jest.useRealTimers();
    }
  });

  it('leaves no timer behind when it goes away right after copying', () => {
    jest.useFakeTimers();
    try {
      render(
        <RottProvider>
          <CodeBlock code="const a = 1;" />
        </RottProvider>,
      );
      const setTimer = jest.spyOn(global, 'setTimeout');
      const clearTimer = jest.spyOn(global, 'clearTimeout');

      fireEvent.press(screen.getByRole('button', { name: 'Copy' }));
      const copied =
        setTimer.mock.results[
          setTimer.mock.calls.findIndex(([, delay]) => delay === 2000)
        ]?.value;
      expect(copied).toBeDefined();

      screen.unmount();
      expect(clearTimer).toHaveBeenCalledWith(copied);
    } finally {
      jest.useRealTimers();
    }
  });
});

describe('the rest of the tab', () => {
  it('lists the six tones', () => {
    render(<App />);
    openTheme();

    for (const tone of [
      'neutral',
      'primary',
      'success',
      'warning',
      'danger',
      'info',
    ]) {
      expect(screen.getByText(tone)).toBeTruthy();
    }
    // The app's own tone, for the dog's brows, is not one of them.
    expect(screen.getAllByTestId(/^tone-.*-soft$/)).toHaveLength(6);
    expect(screen.queryByText('markings')).toBeNull();
  });

  it('ends with the way to the library checks', () => {
    render(<App />);
    openTheme();

    fireEvent.press(screen.getByRole('button', { name: 'Library checks' }));

    expect(rootRoutes()).toEqual(['Tabs', 'Checks']);
  });
});

describe('the status bar', () => {
  it('shows dark icons over the tan top of Flows', async () => {
    render(<App />);
    expect(await statusBar()).toEqual({
      style: 'light-content',
      hidden: false,
    });

    fireEvent.press(screen.getByRole('tab', { name: 'Flows' }));

    expect(await statusBar()).toEqual({
      style: 'dark-content',
      hidden: false,
    });
  });

  it('shows light icons over the dark tops of the tabs, the checks and their screens', async () => {
    const shown = { style: 'light-content', hidden: false };
    render(<App />);
    expect(await statusBar()).toEqual(shown);

    for (const tab of ['Apps', 'Theme']) {
      fireEvent.press(screen.getByRole('tab', { name: tab }));
      expect(await statusBar()).toEqual(shown);
    }

    fireEvent.press(coat('Husky'));
    expect(await statusBar()).toEqual(shown);

    fireEvent.press(screen.getByRole('button', { name: 'Library checks' }));
    expect(await statusBar()).toEqual(shown);

    // A check mounts a Container of its own, which hides the status bar, while Checks stays open.
    fireEvent.press(screen.getByTestId('scenario-chip'));
    expect(await statusBar()).toEqual(shown);

    fireEvent.press(screen.getByTestId('scenario-back-button'));
    expect(await statusBar()).toEqual(shown);

    act(() => navigationRef.goBack());
    fireEvent.press(screen.getByRole('tab', { name: 'Components' }));
    expect(await statusBar()).toEqual(shown);
  });
});

describe('a coat change while a sheet is open', () => {
  let setCoat: ((name: CoatName) => void) | undefined;
  const Probe = () => {
    const current = useCoat();
    useEffect(() => {
      setCoat = current.setCoat;
    }, [current]);

    return null;
  };

  it('closes the sheet and keeps the checks open', () => {
    render(
      <AppProviders>
        <Probe />
        <AppContent />
      </AppProviders>,
    );
    openTheme();
    fireEvent.press(screen.getByRole('button', { name: 'Library checks' }));
    act(() => {
      Modal.showModal({
        id: 4401,
        visible: true,
        height: 40,
        children: <Label>Sheet body</Label>,
      });
    });
    expect(screen.getByText('Sheet body')).toBeTruthy();

    act(() => setCoat!('Husky'));

    expect(screen.queryByText('Sheet body')).toBeNull();
    expect(rootRoutes()).toEqual(['Tabs', 'Checks']);
    expect(screen.getByText('Library checks')).toBeTruthy();
  });
});

describe('a coat change three screens deep', () => {
  let setCoat: ((name: CoatName) => void) | undefined;
  const Probe = () => {
    const current = useCoat();
    useEffect(() => {
      setCoat = current.setCoat;
    }, [current]);

    return null;
  };

  it('lands on the third screen', () => {
    render(
      <AppProviders>
        <Probe />
        <AppContent />
      </AppProviders>,
    );
    act(() => navigationRef.navigate('Wallet'));
    act(() => navigationRef.navigate('Cards'));
    act(() => navigationRef.navigate('Shop'));

    act(() => setCoat!('Golden'));

    expect(rootRoutes()).toEqual(['Tabs', 'Wallet', 'Cards', 'Shop']);
    expect(screen.getByText('Shop')).toBeTruthy();

    act(() => navigationRef.goBack());
    expect(screen.getByRole('switch', { name: 'Freeze card' })).toBeTruthy();
  });
});
