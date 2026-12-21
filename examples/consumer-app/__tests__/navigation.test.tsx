/**
 * The navigation shell: the four tabs, opening a screen once, and the library checks.
 *
 * @format
 */

import React, { useEffect } from 'react';
import { Keyboard } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import {
  NavigationContainer,
  StackActions,
  TabActions,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RottProvider } from '@tansuk/rott-ui';

import App from '../App';
import { navigationRef, useOpen } from '../src/navigation';
import type { RootStackParamList } from '../src/navigation';

const rootState = () => {
  const state = navigationRef.getRootState();
  if (!state) {
    throw new Error('The navigation container is not ready');
  }

  return state;
};
const rootRoutes = () => rootState().routes.map(r => r.name);

// The checks with the floating button. The iPhone Duo one goes back with its own Header, which its own
// test covers.
const scenarioKeys = [
  'entry',
  'button-contract',
  'alert-dialog-scenarios',
  'otp-input',
  'text-area',
  'chip',
  'tab-widget',
  'alert',
  'toggle-row',
  'modal',
  'common-item',
  'avatar',
];

const isSelected = (name: string) =>
  screen.getByRole('tab', { name }).props.accessibilityState?.selected;

const openChecks = () => {
  fireEvent.press(screen.getByRole('tab', { name: 'Theme' }));
  fireEvent.press(screen.getByRole('button', { name: 'Library checks' }));
};

describe('tabs', () => {
  it('shows the four tabs with Components selected', () => {
    render(<App />);

    expect(
      screen.getAllByRole('tab').map(tab => tab.props.accessibilityLabel),
    ).toEqual(['Components', 'Apps', 'Flows', 'Theme']);
    expect(isSelected('Components')).toBe(true);
    expect(isSelected('Apps')).toBe(false);
    expect(isSelected('Flows')).toBe(false);
    expect(isSelected('Theme')).toBe(false);
  });

  it('selects the tab that was pressed', () => {
    render(<App />);

    fireEvent.press(screen.getByRole('tab', { name: 'Flows' }));

    expect(isSelected('Flows')).toBe(true);
    expect(isSelected('Components')).toBe(false);
  });
});

describe('useOpen', () => {
  // A spy is put back even when an assertion before the end of its test fails.
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('pushes one screen when the link is pressed twice in the same tick', () => {
    render(<App />);
    fireEvent.press(screen.getByRole('tab', { name: 'Theme' }));
    const link = screen.getByRole('button', { name: 'Library checks' });

    act(() => {
      fireEvent.press(link);
      fireEvent.press(link);
    });

    expect(rootRoutes()).toEqual(['Tabs', 'Checks']);
  });

  it('closes the keyboard when it opens a screen, and not when the screen is already there', () => {
    const dismiss = jest.spyOn(Keyboard, 'dismiss');
    render(<App />);
    fireEvent.press(screen.getByRole('tab', { name: 'Theme' }));
    const link = screen.getByRole('button', { name: 'Library checks' });

    act(() => {
      fireEvent.press(link);
      fireEvent.press(link);
    });

    expect(rootRoutes()).toEqual(['Tabs', 'Checks']);
    expect(dismiss).toHaveBeenCalledTimes(1);
  });

  it('opens the screen again after going back', () => {
    render(<App />);
    openChecks();

    act(() => navigationRef.goBack());
    expect(rootRoutes()).toEqual(['Tabs']);

    fireEvent.press(screen.getByRole('button', { name: 'Library checks' }));
    expect(rootRoutes()).toEqual(['Tabs', 'Checks']);
  });

  it('opens a screen once while it is on top, and other screens later', () => {
    const Stack = createNativeStackNavigator<RootStackParamList>();
    let open: ReturnType<typeof useOpen> | undefined;

    const Probe = () => {
      const o = useOpen();
      useEffect(() => {
        open = o;
      }, [o]);

      return null;
    };
    const Blank = () => null;

    render(
      <RottProvider>
        <NavigationContainer ref={navigationRef}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Tabs" component={Probe} />
            <Stack.Screen name="Product" component={Blank} />
            <Stack.Screen name="Wallet" component={Blank} />
          </Stack.Navigator>
        </NavigationContainer>
      </RottProvider>,
    );

    act(() => {
      open!('Product', { id: 'lead' });
      open!('Product', { id: 'lead' });
    });
    expect(rootRoutes()).toEqual(['Tabs', 'Product']);

    // Still on top, as while it animates in: no second copy.
    act(() => open!('Product', { id: 'lead' }));
    expect(rootRoutes()).toEqual(['Tabs', 'Product']);

    act(() => open!('Product', { id: 'bowl' }));
    act(() => open!('Wallet'));
    expect(rootRoutes()).toEqual(['Tabs', 'Product', 'Product', 'Wallet']);
  });
});

describe('useOpen with Tabs', () => {
  it('goes back to the tabs, to the tab it names, instead of pushing them', () => {
    const Stack = createNativeStackNavigator<RootStackParamList>();
    const Tab = createBottomTabNavigator();
    let open: ReturnType<typeof useOpen> | undefined;

    const Probe = () => {
      const o = useOpen();
      useEffect(() => {
        open = o;
      }, [o]);

      return null;
    };
    const Blank = () => null;
    const Tabs = () => (
      <Tab.Navigator>
        <Tab.Screen name="Components" component={Blank} />
        <Tab.Screen name="Theme" component={Blank} />
      </Tab.Navigator>
    );

    render(
      <RottProvider>
        <NavigationContainer ref={navigationRef}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Tabs" component={Tabs} />
            <Stack.Screen name="Wallet" component={Probe} />
            <Stack.Screen name="Cards" component={Blank} />
          </Stack.Navigator>
        </NavigationContainer>
      </RottProvider>,
    );

    act(() => navigationRef.navigate('Wallet'));
    act(() => navigationRef.navigate('Cards'));
    act(() => open!('Tabs', { screen: 'Theme' }));

    const root = rootState();
    expect(root.routes.map(r => r.name)).toEqual(['Tabs']);
    const tabs = root.routes[0].state!;
    expect(tabs.routes[tabs.index!].name).toBe('Theme');
  });

  it('picks the tab again after it was changed by hand', () => {
    const Stack = createNativeStackNavigator<RootStackParamList>();
    const Tab = createBottomTabNavigator();
    let open: ReturnType<typeof useOpen> | undefined;

    const Probe = () => {
      const o = useOpen();
      useEffect(() => {
        open = o;
      }, [o]);

      return null;
    };
    const Blank = () => null;
    const Tabs = () => (
      <Tab.Navigator>
        <Tab.Screen name="Components" component={Probe} />
        <Tab.Screen name="Theme" component={Blank} />
      </Tab.Navigator>
    );
    const selectedTab = () => {
      const tabs = rootState().routes[0].state!;

      return tabs.routes[tabs.index!].name;
    };

    render(
      <RottProvider>
        <NavigationContainer ref={navigationRef}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Tabs" component={Tabs} />
          </Stack.Navigator>
        </NavigationContainer>
      </RottProvider>,
    );

    act(() => open!('Tabs', { screen: 'Theme' }));
    expect(selectedTab()).toBe('Theme');

    // What pressing a tab does: the tabs change, the params of the Tabs route stay.
    act(() =>
      navigationRef.dispatch({
        ...TabActions.jumpTo('Components'),
        target: rootState().routes[0].state!.key,
      }),
    );
    expect(selectedTab()).toBe('Components');

    act(() => open!('Tabs', { screen: 'Theme' }));
    expect(selectedTab()).toBe('Theme');
  });
});

describe('library checks', () => {
  it('opens each of the 12 screens and comes back to the menu with the floating button', () => {
    render(<App />);
    openChecks();

    for (const key of scenarioKeys) {
      fireEvent.press(screen.getByTestId(`scenario-${key}`));
      expect(screen.getByTestId('scenario-back-button')).toBeTruthy();

      fireEvent.press(screen.getByTestId('scenario-back-button'));
      expect(screen.queryByTestId('scenario-back-button')).toBeNull();
    }

    expect(rootRoutes()).toEqual(['Tabs', 'Checks']);
  });

  it('gives the floating "Scenarios" button a touch target at least 44 points tall', () => {
    render(<App />);
    openChecks();
    fireEvent.press(screen.getByTestId('scenario-chip'));

    const back = screen.getByTestId('scenario-back-button');
    const style = Object.assign(
      {},
      ...[back.props.style].flat(Infinity).filter(Boolean),
    );
    expect(style.minHeight ?? style.height).toBeGreaterThanOrEqual(44);
  });

  it('goes back from a scenario to the menu before leaving the menu', () => {
    render(<App />);
    openChecks();
    fireEvent.press(screen.getByTestId('scenario-chip'));

    // What the Android back button does.
    act(() => navigationRef.goBack());
    expect(screen.queryByTestId('scenario-back-button')).toBeNull();
    expect(screen.getByTestId('scenario-chip')).toBeTruthy();
    expect(rootRoutes()).toEqual(['Tabs', 'Checks']);

    // What the back swipe does.
    fireEvent.press(screen.getByTestId('scenario-chip'));
    act(() => navigationRef.dispatch(StackActions.pop()));
    expect(screen.queryByTestId('scenario-back-button')).toBeNull();
    expect(rootRoutes()).toEqual(['Tabs', 'Checks']);

    act(() => navigationRef.goBack());
    expect(rootRoutes()).toEqual(['Tabs']);
  });

  it('leaves the menu with its back button', () => {
    render(<App />);
    openChecks();

    fireEvent.press(screen.getByRole('button', { name: 'Back' }));

    expect(rootRoutes()).toEqual(['Tabs']);
  });
});
