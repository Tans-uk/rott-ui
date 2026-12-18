/**
 * The steps of a workflow: forwards, backwards, and what the Android back button and the iOS
 * back swipe do on each step.
 *
 * @format
 */

import React from 'react';
import { BackHandler, Pressable, Text } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import {
  CommonActions,
  createNavigationContainerRef,
  NavigationContainer,
  StackActions,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useSteps } from '../src/ui/useSteps';

type Params = {
  Home: undefined;
  Flow: { step?: number } | undefined;
};

const Stack = createNativeStackNavigator<Params>();
const ref = createNavigationContainerRef<Params>();

/** Three numbered steps and a result. */
function Flow() {
  const { step, done, next, back, restart } = useSteps(3);

  return (
    <>
      <Text>{done ? 'Result' : `Step ${step}`}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Next"
        onPress={next}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={back}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Again"
        onPress={restart}
      />
    </>
  );
}

const Home = () => <Text>Home</Text>;

/** The Android back button: React Navigation listens to it through BackHandler. */
let hardwareBack: (() => boolean | null | undefined)[] = [];
const pressAndroidBack = () =>
  act(() => {
    // The newest listener first, as Android calls them.
    [...hardwareBack].reverse().some(listener => listener());
  });

/** The iOS back swipe: native-stack turns the gesture into a pop of the screen. */
const swipeBack = () => act(() => ref.dispatch(StackActions.pop()));

const routes = () => ref.getRootState()?.routes.map(r => r.name);
const button = (name: string) => screen.getByRole('button', { name });

const openFlow = (params?: { step?: number }) => {
  render(
    <NavigationContainer ref={ref}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="Flow" component={Flow} />
      </Stack.Navigator>
    </NavigationContainer>,
  );
  act(() => ref.dispatch(StackActions.push('Flow', params)));
};

beforeEach(() => {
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

describe('useSteps', () => {
  it('starts on the first step and goes forward to the result', () => {
    openFlow();

    expect(screen.getByText('Step 1')).toBeTruthy();
    fireEvent.press(button('Next'));
    fireEvent.press(button('Next'));
    expect(screen.getByText('Step 3')).toBeTruthy();
    fireEvent.press(button('Next'));
    expect(screen.getByText('Result')).toBeTruthy();
  });

  it('goes back a step, and leaves the screen from the first one', () => {
    openFlow();
    fireEvent.press(button('Next'));

    fireEvent.press(button('Back'));
    expect(screen.getByText('Step 1')).toBeTruthy();
    expect(routes()).toEqual(['Home', 'Flow']);

    fireEvent.press(button('Back'));
    expect(routes()).toEqual(['Home']);
  });

  it('turns the Android back button into a step back', () => {
    openFlow({ step: 3 });

    pressAndroidBack();
    expect(screen.getByText('Step 2')).toBeTruthy();
    expect(routes()).toEqual(['Home', 'Flow']);

    pressAndroidBack();
    pressAndroidBack();
    expect(routes()).toEqual(['Home']);
  });

  it('turns the back swipe and a plain go-back into a step back', () => {
    openFlow({ step: 3 });

    swipeBack();
    expect(screen.getByText('Step 2')).toBeTruthy();

    act(() => ref.dispatch(CommonActions.goBack()));
    expect(screen.getByText('Step 1')).toBeTruthy();
    expect(routes()).toEqual(['Home', 'Flow']);

    swipeBack();
    expect(routes()).toEqual(['Home']);
  });

  it('leaves from the result instead of going back into the last step', () => {
    openFlow({ step: 4 });
    expect(screen.getByText('Result')).toBeTruthy();

    pressAndroidBack();

    expect(routes()).toEqual(['Home']);
  });

  it('leaves from the result with its own back as well', () => {
    openFlow({ step: 4 });

    fireEvent.press(button('Back'));

    expect(routes()).toEqual(['Home']);
  });

  it('opens at the step it is given, and goes back to the step before', () => {
    openFlow({ step: 2 });

    expect(screen.getByText('Step 2')).toBeTruthy();
    fireEvent.press(button('Back'));
    expect(screen.getByText('Step 1')).toBeTruthy();
  });

  it.each([0, -1, 9, 2.5, Number.NaN])(
    'keeps a step it cannot show (%p) between the first step and the result',
    step => {
      openFlow({ step });

      expect(
        screen.queryByText(/^Step [123]$/) ?? screen.queryByText('Result'),
      ).toBeTruthy();
    },
  );

  it('starts again from the first step', () => {
    openFlow({ step: 4 });

    fireEvent.press(button('Again'));

    expect(screen.getByText('Step 1')).toBeTruthy();
    expect(routes()).toEqual(['Home', 'Flow']);
  });
});
