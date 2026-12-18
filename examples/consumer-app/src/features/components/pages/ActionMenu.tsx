import React, { useState } from 'react';

import {
  ActionMenu,
  Button,
  Item,
  Label,
  Notification,
  type ActionModel,
} from '@tansuk/rott-ui';

import { pageToast } from '../template/pageToasts';
import type { ComponentPage } from '../types';

interface ActionMenuState {
  title: boolean;
}

/** The preview's menu: its title and its actions, in the call and in the code. */
const TITLE = 'Profile photo';
const ACTIONS = [
  { name: 'take', title: 'Take a photo' },
  { name: 'pick', title: 'Choose from library' },
  { name: 'remove', title: 'Remove photo' },
] as const;

/**
 * The call the preview's button makes; `codeOf` writes the same one out. The menu stays open after
 * an action runs, so `choose` closes it first.
 */
function open({ title }: ActionMenuState, setChosen: (title: string) => void) {
  const choose = (chosen: string) => {
    ActionMenu.hideActionMenu();
    setChosen(chosen);
  };

  ActionMenu.showActionMenu({
    ...(title ? { title: TITLE } : null),
    data: ACTIONS.map(
      (item): ActionModel => ({
        name: item.name,
        title: item.title,
        action: () => choose(item.title),
      }),
    ),
  });
}

function codeOf({ title }: ActionMenuState): string {
  return [
    'const choose = (chosen: string) => {',
    '  ActionMenu.hideActionMenu();',
    '  setChosen(chosen);',
    '};',
    '',
    'ActionMenu.showActionMenu({',
    ...(title ? [`  title: '${TITLE}',`] : []),
    '  data: [',
    ...ACTIONS.map(
      item =>
        `    {name: '${item.name}', title: '${item.title}', action: () => choose('${item.title}')},`,
    ),
    '  ],',
    '});',
  ].join('\n');
}

/** The button that opens the menu, and the action chosen in it. */
function ActionMenuPreview(state: ActionMenuState) {
  const [chosen, setChosen] = useState<string>();

  return (
    <Item flex={0} width="100%" gap={12} alignItemsCenter>
      <Button
        variant="primary"
        size={{ width: 'full', height: 'md' }}
        onPress={() => open(state, setChosen)}
      >
        Photo options
      </Button>
      <Label
        testID="action-menu-chosen"
        flex={0}
        variant="grey-900"
        fontSize={15}
        accessibilityLiveRegion="polite"
      >
        {chosen ? `Chosen: ${chosen}` : 'Nothing chosen yet'}
      </Label>
    </Item>
  );
}

/** An action of the example's menu: it closes the menu, then says what would happen. */
const iban = (name: string, title: string, text: string): ActionModel => ({
  name,
  title,
  action: () => {
    ActionMenu.hideActionMenu();
    pageToast(Notification.info(title, text));
  },
});

const openIbanMenu = () =>
  ActionMenu.showActionMenu({
    data: [
      iban('copy', 'Copy IBAN', 'The IBAN would be copied here.'),
      iban('share', 'Share IBAN', 'The share sheet would open here.'),
    ],
  });

/** One row of the tile's small menu. */
const Row = () => (
  <Item
    flex={0}
    height={18}
    justifyContentCenter
    alignItemsCenter
    borderBottomWidth={1}
    borderColor="neutral-alpha-200"
  >
    <Item
      flex={0}
      width={52}
      height={6}
      borderRadius={3}
      backgroundColor="grey-900"
    />
  </Item>
);

export const actionMenuPage: ComponentPage<ActionMenuState> = {
  name: 'ActionMenu',
  category: 'Feedback',
  docs: 'action-menu',
  summary: 'A short list of actions for one thing, opened from the bottom.',
  keywords: ['sheet', 'options'],
  tile: {
    span: 1,
    tone: 'primary-100',
    // A menu cannot open inside a tile; this is a small one drawn from library parts.
    render: () => (
      <Item flex={0} width={96} gap={6}>
        <Item
          flex={0}
          borderRadius={8}
          backgroundColor="grey-100"
          overflowHidden
        >
          <Row />
          <Row />
          <Row />
        </Item>
        <Item flex={0} height={16} borderRadius={8} backgroundColor="primary" />
      </Item>
    ),
  },
  initial: { title: true },
  controls: [
    {
      label: 'title',
      key: 'title',
      values: [true, false],
      name: on => (on ? 'on' : 'off'),
    },
  ],
  preview: state => <ActionMenuPreview {...state} />,
  code: codeOf,
  setup: 'declare function setChosen(chosen: string): void;',
  examples: [
    {
      title: 'Without a title',
      render: () => (
        <Button
          variant="primary-outline"
          size={{ width: 'full', height: 'md' }}
          onPress={openIbanMenu}
        >
          IBAN options
        </Button>
      ),
    },
    {
      title: 'In a real screen',
      render: () => (
        <Label flex={0} variant="grey-900" fontSize={15}>
          Press the avatar in Account.
        </Label>
      ),
      open: { label: 'Open Account', screen: 'Account' },
    },
  ],
};
