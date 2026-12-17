import React from 'react';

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

type Place = Extract<RouteName, 'Wallet' | 'Cards' | 'Inbox' | 'Account'>;

/**
 * The Wallet's menu: Wallet, Cards, Send money (raised, in the coat's primary colour), Inbox and
 * Account. Pressing the place the person is on does nothing. The library's `BottomMenu` gives its
 * items no accessibility role or label: an item with a title is read by its title, and the raised
 * item, which has none, gets only a testID.
 */
export function WalletMenu() {
  const switchTo = useSwitchTo();
  const t = useText().walletMenu;
  const colors = themeConfig.colors as Record<string, string>;

  const place = (name: Place, icon: IconKeys, title: string) => ({
    testID: `wallet-menu-${name.toLowerCase()}`,
    icon: { name: icon, variant: 'grey-900' as const },
    title,
    onPress: () => switchTo(name),
  });

  const items: BottomMenuItemModel[] = [
    place('Wallet', 'menu-wallet', t.wallet),
    place('Cards', 'credit-card', t.cards),
    {
      testID: 'wallet-menu-send',
      icon: { name: 'qr', variant: 'white' },
      containerStyle: {
        top: -RAISED_BY,
        width: RAISED,
        height: RAISED,
        borderRadius: RAISED / 2,
        backgroundColor: colors.primary,
      },
      onPress: () => switchTo('SendMoney'),
    },
    place('Inbox', 'notification', t.inbox),
    place('Account', 'user', t.account),
  ];

  return <BottomMenu menuItems={items} />;
}
