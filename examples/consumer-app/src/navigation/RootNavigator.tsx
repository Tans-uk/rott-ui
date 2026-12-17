import React, { useMemo } from 'react';

import {
  createBottomTabNavigator,
  type BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import {
  DarkTheme,
  NavigationContainer,
  type InitialState,
  type NavigationState,
  type Theme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { themeConfig } from '@tansuk/rott-ui';

import { AccountScreen } from '../features/account/AccountScreen';
import { InboxScreen } from '../features/account/InboxScreen';
import { SignInScreen } from '../features/account/signIn/SignInScreen';
import { AppsScreen } from '../features/apps/AppsScreen';
import { ChecksScreen } from '../features/checks';
import { FlowsScreen } from '../features/flows/FlowsScreen';
import { HomeScreen } from '../features/home/HomeScreen';
import { PlaceholderScreen } from '../features/placeholder/PlaceholderScreen';
import { CheckoutScreen } from '../features/shop/checkout/CheckoutScreen';
import { ProductScreen } from '../features/shop/ProductScreen';
import { ShopScreen } from '../features/shop/ShopScreen';
import { ThemeScreen } from '../features/theme/ThemeScreen';
import { CardsScreen } from '../features/wallet/CardsScreen';
import { SendMoneyScreen } from '../features/wallet/send/SendMoneyScreen';
import { WalletScreen } from '../features/wallet/WalletScreen';
import { navigationRef } from './ref';
import { TabBar } from './TabBar';
import type { RootStackParamList, RouteName, TabParamList } from './types';

export { navigationRef };

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

/** Screens that later tasks build. Until then each shows its name and a way back. */
const placeholders: Exclude<
  RouteName,
  | 'Tabs'
  | 'Checks'
  | 'Wallet'
  | 'Cards'
  | 'SendMoney'
  | 'Shop'
  | 'Product'
  | 'Checkout'
  | 'SignIn'
  | 'Account'
  | 'Inbox'
>[] = ['Component'];

const renderTabBar = (props: BottomTabBarProps) => <TabBar {...props} />;

function Tabs() {
  return (
    <Tab.Navigator tabBar={renderTabBar} screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Components" component={HomeScreen} />
      <Tab.Screen name="Apps" component={AppsScreen} />
      <Tab.Screen name="Flows" component={FlowsScreen} />
      <Tab.Screen name="Theme" component={ThemeScreen} />
    </Tab.Navigator>
  );
}

/**
 * React Navigation paints the space behind and between screens with its own theme. It takes the
 * library's colours, so no white shows while a screen slides in.
 */
function useNavigationTheme(): Theme {
  const colors = themeConfig.colors as Record<string, string>;
  const { secondary, primary, white } = colors;
  const dark = colors['grey-900'];
  const line = colors['grey-800'];

  return useMemo(
    () => ({
      ...DarkTheme,
      colors: {
        ...DarkTheme.colors,
        primary: secondary,
        background: dark,
        card: dark,
        text: white,
        border: line,
        notification: primary,
      },
    }),
    [secondary, primary, white, dark, line],
  );
}

interface RootNavigatorProps {
  /** Where the person was before the coat or the language changed. */
  initialState?: InitialState;
  onStateChange?: (state: NavigationState | undefined) => void;
}

export function RootNavigator({
  initialState,
  onStateChange,
}: RootNavigatorProps) {
  const theme = useNavigationTheme();

  return (
    <NavigationContainer
      ref={navigationRef}
      theme={theme}
      initialState={initialState}
      onStateChange={onStateChange}
    >
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs" component={Tabs} />
        <Stack.Screen name="Checks" component={ChecksScreen} />
        <Stack.Screen name="Wallet" component={WalletScreen} />
        <Stack.Screen name="Cards" component={CardsScreen} />
        <Stack.Screen name="SendMoney" component={SendMoneyScreen} />
        <Stack.Screen name="Shop" component={ShopScreen} />
        <Stack.Screen name="Product" component={ProductScreen} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} />
        <Stack.Screen name="SignIn" component={SignInScreen} />
        <Stack.Screen name="Account" component={AccountScreen} />
        <Stack.Screen name="Inbox" component={InboxScreen} />
        {placeholders.map(name => (
          <Stack.Screen key={name} name={name} component={PlaceholderScreen} />
        ))}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
