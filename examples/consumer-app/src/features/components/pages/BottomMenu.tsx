import React, { useState } from 'react';

import {
  BottomMenu,
  Item,
  Label,
  type BottomMenuItemModel,
} from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

interface BottomMenuState {
  items: 3 | 5;
  raised: boolean;
}

/** The raised item's picture, its size, and how far it stands above the bar. */
const RAISED = { name: 'rott-happy', size: 56, by: 24 } as const;

type Name = 'Wallet' | 'Cards' | 'Scan' | 'Inbox' | 'Account';

const ICON = {
  Wallet: 'menu-wallet',
  Cards: 'credit-card',
  Scan: 'qr',
  Inbox: 'notification',
  Account: 'user',
} as const;

/** The items for a state, in order. Three items leave out Cards and Inbox. */
const namesOf = (items: BottomMenuState['items']): Name[] =>
  items === 5
    ? ['Wallet', 'Cards', 'Scan', 'Inbox', 'Account']
    : ['Wallet', 'Scan', 'Account'];

const isRaised = (name: Name, raised: boolean) => raised && name === 'Scan';

/** The menu items, as the preview passes them; `codeOf` writes the same ones out. */
function itemsOf(
  { items, raised }: BottomMenuState,
  press: (name: Name) => void,
): BottomMenuItemModel[] {
  return namesOf(items).map(name =>
    isRaised(name, raised)
      ? {
          image: {
            name: RAISED.name,
            width: RAISED.size,
            height: RAISED.size,
          },
          accessibilityLabel: name,
          containerStyle: { top: -RAISED.by },
          onPress: () => press(name),
        }
      : { title: name, icon: { name: ICON[name] }, onPress: () => press(name) },
  );
}

function codeOf({ items, raised }: BottomMenuState): string {
  const item = (name: Name) =>
    isRaised(name, raised)
      ? [
          '    {',
          `      image: {name: '${RAISED.name}', width: ${RAISED.size}, height: ${RAISED.size}},`,
          `      accessibilityLabel: '${name}',`,
          `      containerStyle: {top: -${RAISED.by}},`,
          `      onPress: () => setLastPressed('${name}'),`,
          '    },',
        ]
      : [
          '    {',
          `      title: '${name}',`,
          `      icon: {name: '${ICON[name]}'},`,
          `      onPress: () => setLastPressed('${name}'),`,
          '    },',
        ];

  return [
    '<BottomMenu',
    '  menuItems={[',
    ...namesOf(items).flatMap(item),
    '  ]}',
    '/>',
  ].join('\n');
}

/**
 * A small screen with the menu at its bottom. The menu is tan like the preview, so the screen is
 * white to show where the bar is; the raised item stands out of it.
 */
function BottomMenuPreview(state: BottomMenuState) {
  const [lastPressed, setLastPressed] = useState<Name>('Wallet');

  return (
    <Item
      flex={0}
      width="100%"
      height={176}
      borderRadius={16}
      backgroundColor="white"
      overflowHidden
    >
      {/* The bar is placed against the screen's edges, so the screen itself has no padding. */}
      <Label
        flex={0}
        variant="grey-900"
        fontSize={15}
        paddingHorizontal={16}
        paddingTop={16}
      >
        {`Last pressed: ${lastPressed}`}
      </Label>
      <BottomMenu menuItems={itemsOf(state, setLastPressed)} />
    </Item>
  );
}

export const bottomMenuPage: ComponentPage<BottomMenuState> = {
  name: 'BottomMenu',
  category: 'Navigation',
  docs: 'bottom-menu',
  summary: 'The bar at the bottom of an app. One item can rise above it.',
  keywords: ['tab bar', 'navigation bar', 'menu'],
  tile: {
    span: 1,
    tone: 'primary-100',
    render: () => (
      <Item flex={0} width={150} height={88}>
        <BottomMenu
          menuItems={[
            { title: 'Home', icon: { name: 'menu-wallet' } },
            {
              image: { name: RAISED.name, width: 40, height: 40 },
              accessibilityLabel: 'Scan',
              containerStyle: { top: -16 },
            },
            { title: 'Me', icon: { name: 'user' } },
          ]}
        />
      </Item>
    ),
  },
  initial: { items: 5, raised: true },
  controls: [
    { label: 'items', key: 'items', values: [3, 5] },
    {
      label: 'raised item',
      key: 'raised',
      values: [true, false],
      name: on => (on ? 'on' : 'off'),
    },
  ],
  preview: state => <BottomMenuPreview {...state} />,
  code: codeOf,
  setup: 'declare function setLastPressed(item: string): void;',
  examples: [
    {
      title: 'Three items',
      render: () => (
        <Item flex={0} height={112} justifyContentFlexEnd>
          <BottomMenu
            menuItems={[
              { title: 'Search', icon: { name: 'search' } },
              { title: 'Bookings', icon: { name: 'calendar' } },
              { title: 'Profile', icon: { name: 'user' } },
            ]}
          />
        </Item>
      ),
    },
    {
      title: 'In a real screen',
      render: () => (
        <Label flex={0} variant="grey-900" fontSize={15}>
          Wallet uses five items with a raised Send button.
        </Label>
      ),
      open: { label: 'Open Wallet', screen: 'Wallet' },
    },
  ],
};
