import React, { useState } from 'react';

import { Alert, Button, Item, Notification } from '@tansuk/rott-ui';

import { pageToast } from '../template/pageToasts';
import type { ComponentPage } from '../types';

interface AlertState {
  tone: 'info' | 'success' | 'warning' | 'danger';
  appearance: 'soft' | 'solid';
  action: boolean;
}

/** What the preview's banner says, in the preview and in the code. */
const BANNER = {
  icon: 'warning-circle',
  title: 'Low balance',
  text: 'You have $12.40 left this week.',
  action: 'Add money',
} as const;

const addMoney = () =>
  pageToast(Notification.info(BANNER.action, 'Money would be added here.'));

/**
 * The banner with a close button, which the page owns: closing it hides it, and a button or a
 * change of a control brings it back. The library never removes an Alert by itself.
 */
function AlertPreview({ tone, appearance, action }: AlertState) {
  const [shown, setShown] = useState(true);

  return (
    <Item flex={0} width="100%">
      {shown ? (
        <Alert
          size="full"
          tone={tone}
          appearance={appearance}
          leftIcon={{ name: BANNER.icon }}
          title={BANNER.title}
          text={BANNER.text}
          action={
            action ? { text: BANNER.action, onPress: addMoney } : undefined
          }
          onClose={() => setShown(false)}
        />
      ) : (
        <Button
          variant="white"
          size={{ width: 'full', height: 'md' }}
          onPress={() => setShown(true)}
        >
          Show it again
        </Button>
      )}
    </Item>
  );
}

const codeOf = ({ tone, appearance, action }: AlertState) =>
  [
    '<Alert',
    '  size="full"',
    `  tone="${tone}"`,
    `  appearance="${appearance}"`,
    `  leftIcon={{name: '${BANNER.icon}'}}`,
    `  title="${BANNER.title}"`,
    `  text="${BANNER.text}"`,
    ...(action
      ? [`  action={{text: '${BANNER.action}', onPress: addMoney}}`]
      : []),
    '  onClose={() => setShown(false)}',
    '/>',
  ].join('\n');

export const alertPage: ComponentPage<AlertState> = {
  name: 'Alert',
  category: 'Feedback',
  docs: 'alert',
  summary:
    'A message inside the page, with an optional title, action and close button.',
  keywords: ['banner', 'message'],
  tile: {
    span: 1,
    tone: 'grey-100',
    render: () => (
      <Item flex={0} width={136}>
        <Alert
          size="full"
          tone="success"
          appearance="soft"
          leftIcon={{ name: 'check-circle' }}
          text="Saved"
        />
      </Item>
    ),
  },
  initial: { tone: 'warning', appearance: 'soft', action: true },
  controls: [
    {
      label: 'tone',
      key: 'tone',
      values: ['info', 'success', 'warning', 'danger'],
    },
    { label: 'appearance', key: 'appearance', values: ['soft', 'solid'] },
    {
      label: 'action',
      key: 'action',
      values: [true, false],
      name: on => (on ? 'on' : 'off'),
    },
  ],
  // A banner closed by hand comes back when a control changes: the new key mounts a new one.
  preview: state => (
    <AlertPreview
      key={`${state.tone}-${state.appearance}-${state.action}`}
      {...state}
    />
  ),
  code: codeOf,
  setup: [
    'declare function addMoney(): void;',
    'declare function setShown(shown: boolean): void;',
  ].join('\n'),
  examples: [
    {
      title: 'One line',
      render: () => (
        <Alert
          size="full"
          tone="info"
          appearance="soft"
          leftIcon={{ name: 'information-circle' }}
          text="Transfers made after 17:00 arrive tomorrow."
        />
      ),
    },
  ],
};
