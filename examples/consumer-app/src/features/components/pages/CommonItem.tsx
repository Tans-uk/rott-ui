import React, { useState } from 'react';

import {
  Avatar,
  CommonItem,
  CommonItemGroup,
  Item,
  Notification,
  type CommonItemProps,
} from '@tansuk/rott-ui';

import { pageToast } from '../template/pageToasts';
import type { ComponentPage } from '../types';

type Right = 'chevron' | 'text' | 'radio' | 'check';

interface CommonItemState {
  leftIcon: 'icon' | 'avatar' | 'none';
  right: Right;
  badge: boolean;
}

const TITLE = 'City Electric';
const SUB_TITLE = 'Due 24 December';
const AMOUNT = '$62.10';
const BADGE = { label: 'Auto-pay', tone: 'success' } as const;

/** What a row that opens something does here: the row has nowhere to go on this page. */
const open = () =>
  pageToast(Notification.info(TITLE, 'The bill would open here.'));

/** The props the right side adds, as the preview passes them; `codeOf` writes the same ones. */
function rightProps(
  right: Right,
  selected: boolean,
  setSelected: (next: boolean) => void,
): Partial<CommonItemProps> {
  switch (right) {
    case 'chevron':
      return { showChevron: true, onPress: open };
    case 'text':
      return { trailingText: AMOUNT, onPress: open };
    default:
      return {
        showSelected: true,
        selectedPosition: 'right',
        selectedIconType: right,
        selected,
        onPress: () => setSelected(!selected),
      };
  }
}

function codeOf({ leftIcon, right, badge }: CommonItemState): string {
  const rightLines =
    right === 'chevron'
      ? ['  showChevron', '  onPress={open}']
      : right === 'text'
      ? [`  trailingText="${AMOUNT}"`, '  onPress={open}']
      : [
          '  showSelected',
          '  selectedPosition="right"',
          `  selectedIconType="${right}"`,
          '  selected={selected}',
          '  onPress={() => setSelected(!selected)}',
        ];

  return [
    '<CommonItem',
    '  backgroundColor="white"',
    '  borderRadius={12}',
    `  title="${TITLE}"`,
    `  subTitle="${SUB_TITLE}"`,
    ...(leftIcon === 'icon' ? ['  leftIcon="bill"'] : []),
    ...(leftIcon === 'avatar'
      ? [`  leftIcon={<Avatar name="${TITLE}" tone="primary" />}`]
      : []),
    ...(badge
      ? [`  badge={{label: '${BADGE.label}', tone: '${BADGE.tone}'}}`]
      : []),
    ...rightLines,
    '/>',
  ].join('\n');
}

/** The row the code describes, prop for prop. A radio or a check keeps whether it is chosen. */
function CommonItemPreview({ leftIcon, right, badge }: CommonItemState) {
  const [selected, setSelected] = useState(true);
  const left =
    leftIcon === 'icon' ? (
      'bill'
    ) : leftIcon === 'avatar' ? (
      <Avatar name={TITLE} tone="primary" />
    ) : undefined;

  // The column a screen would give it: the row takes its width and its own height.
  return (
    <Item flex={0} width="100%">
      <CommonItem
        backgroundColor="white"
        borderRadius={12}
        title={TITLE}
        subTitle={SUB_TITLE}
        leftIcon={left}
        badge={badge ? BADGE : undefined}
        {...rightProps(right, selected, setSelected)}
      />
    </Item>
  );
}

export const commonItemPage: ComponentPage<CommonItemState> = {
  name: 'CommonItem',
  category: 'Data & utility',
  docs: 'common',
  summary:
    'The standard list row: icon, text, badge, trailing value, selection. CommonItemGroup frames them.',
  keywords: ['row', 'list item', 'group'],
  tile: {
    span: 1,
    tone: 'grey-100',
    render: () => (
      <CommonItem
        width={150}
        backgroundColor="white"
        borderRadius={12}
        paddingHorizontal={12}
        title={{ text: 'Bills', fontSize: 'md' }}
        leftIcon="bill"
        showChevron
      />
    ),
  },
  initial: { leftIcon: 'icon', right: 'chevron', badge: true },
  controls: [
    {
      label: 'leftIcon',
      key: 'leftIcon',
      values: ['icon', 'avatar', 'none'],
    },
    {
      label: 'right side',
      key: 'right',
      values: ['chevron', 'text', 'radio', 'check'],
    },
    {
      label: 'badge',
      key: 'badge',
      values: [true, false],
      name: on => (on ? 'on' : 'off'),
    },
  ],
  preview: state => <CommonItemPreview {...state} />,
  code: codeOf,
  setup: [
    'declare function open(): void;',
    'declare const selected: boolean;',
    'declare function setSelected(selected: boolean): void;',
  ].join('\n'),
  examples: [
    {
      title: 'CommonItemGroup',
      render: () => (
        <CommonItemGroup title="Account" inset>
          <CommonItem
            title="Personal details"
            leftIcon="user"
            showChevron
            onPress={() =>
              pageToast(
                Notification.info('Personal details', 'They would open here.'),
              )
            }
          />
          <CommonItem
            title="Security"
            leftIcon="lock"
            showChevron
            onPress={() =>
              pageToast(Notification.info('Security', 'It would open here.'))
            }
          />
        </CommonItemGroup>
      ),
    },
  ],
};
