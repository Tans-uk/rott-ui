import React from 'react';

import { useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BottomMenu,
  themeConfig,
  type BottomMenuItemModel,
  type IconKeys,
} from '@tansuk/rott-ui';

import { useText } from '../../i18n/LanguageProvider';
import { useSwitchTo } from '../../navigation/useOpen';
import type { RouteName } from '../../navigation/types';

/** The size of the raised Send button, and how far it stands above the bar. */
const RAISED = 56;
const RAISED_BY = 24;

/**
 * The space a screen leaves at its bottom so that its last row is not under the menu: the bar,
 * which grows by the bottom inset, and the raised button above it.
 */
export function useWalletMenuSpace(): number {
  return 72 + useSafeAreaInsets().bottom + RAISED_BY;
}

type Place = Extract<
  RouteName,
  'Wallet' | 'Cards' | 'SendMoney' | 'Inbox' | 'Account'
>;

/**
 * The Wallet's menu: Wallet, Cards, Send money (raised, in the coat's primary colour), Inbox and
 * Account. Each item is a button named by its place; the place the person is on is marked as
 * selected, and pressing it does nothing.
 */
export function WalletMenu() {
  const switchTo = useSwitchTo();
  const current = useRoute().name;
  const t = useText().walletMenu;
  const colors = themeConfig.colors as Record<string, string>;

  const place = (name: Place, title: string) => ({
    testID: `wallet-menu-${name === 'SendMoney' ? 'send' : name.toLowerCase()}`,
    accessibilityLabel: title,
    accessibilityState: { selected: current === name },
    onPress: () => switchTo(name),
  });
  const titled = (name: Place, icon: IconKeys, title: string) => ({
    ...place(name, title),
    icon: { name: icon, variant: 'grey-900' as const },
    title,
  });

  const items: BottomMenuItemModel[] = [
    titled('Wallet', 'menu-wallet', t.wallet),
    titled('Cards', 'credit-card', t.cards),
    {
      // Raised and without a title: only screen readers say its name.
      ...place('SendMoney', t.send),
      icon: { name: 'qr', variant: 'white' },
      containerStyle: {
        top: -RAISED_BY,
        width: RAISED,
        height: RAISED,
        borderRadius: RAISED / 2,
        backgroundColor: colors.primary,
      },
    },
    titled('Inbox', 'notification', t.inbox),
    titled('Account', 'user', t.account),
  ];

  return <BottomMenu menuItems={items} />;
}
