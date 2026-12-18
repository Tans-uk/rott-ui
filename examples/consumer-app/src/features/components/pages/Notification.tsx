import React from 'react';

import { Button, Icon, Item, Label, Notification } from '@tansuk/rott-ui';

import { pageToast } from '../template/pageToasts';
import type { ComponentPage } from '../types';

type Method = 'success' | 'warning' | 'danger' | 'info';

interface NotificationState {
  method: Method;
  description: boolean;
}

/** What each method's toast says, in the call and in the code. */
const TOAST: Record<Method, { title: string; description: string }> = {
  success: {
    title: 'Money sent',
    description: 'Jonas gets it in a few seconds.',
  },
  warning: {
    title: 'Card expires soon',
    description: 'Order a new one this month.',
  },
  danger: { title: 'Payment failed', description: 'Your bank declined it.' },
  info: { title: 'New statement', description: 'November is ready to read.' },
};

const METHODS = Object.keys(TOAST) as Method[];

/**
 * The call the preview's button makes; `codeOf` writes the same one out. `pageToast` is the page's
 * housekeeping, not part of the sample: it hides the toast if the page goes first.
 */
const show = ({ method, description }: NotificationState) => {
  const { title, description: text } = TOAST[method];

  return pageToast(
    description
      ? Notification[method](title, text)
      : Notification[method](title),
  );
};

function codeOf({ method, description }: NotificationState): string {
  const { title, description: text } = TOAST[method];

  return description
    ? [`Notification.${method}(`, `  '${title}',`, `  '${text}',`, ');'].join(
        '\n',
      )
    : `Notification.${method}('${title}');`;
}

export const notificationPage: ComponentPage<NotificationState> = {
  name: 'Notification',
  category: 'Feedback',
  docs: 'notification',
  summary:
    'A toast for something that already happened. Call it from anywhere.',
  keywords: ['toast'],
  tile: {
    span: 1,
    tone: 'secondary',
    // A toast cannot open inside a tile; this is a small one drawn from library parts.
    render: () => (
      <Item
        flex={0}
        width={120}
        row
        alignItemsCenter
        gap={8}
        borderRadius={10}
        backgroundColor="white"
        paddingHorizontal={10}
        paddingVertical={10}
      >
        <Icon
          name="check-fill"
          mode="fill"
          variant="success"
          width={18}
          height={18}
        />
        <Item flex={1} gap={5}>
          <Item
            flex={0}
            width={56}
            height={6}
            borderRadius={3}
            backgroundColor="grey-900"
          />
          <Item
            flex={0}
            width={40}
            height={5}
            borderRadius={3}
            backgroundColor="grey-200"
          />
        </Item>
      </Item>
    ),
  },
  initial: { method: 'success', description: true },
  controls: [
    { label: 'method', key: 'method', values: METHODS },
    {
      label: 'description',
      key: 'description',
      values: [true, false],
      name: on => (on ? 'on' : 'off'),
    },
  ],
  preview: state => (
    <Button
      variant="primary"
      size={{ width: 'full', height: 'md' }}
      onPress={() => show(state)}
    >
      Show the toast
    </Button>
  ),
  code: codeOf,
  examples: [
    {
      title: 'All four',
      render: () => (
        <Item flex={0} gap={8}>
          {METHODS.map(method => (
            <Button
              key={method}
              variant="primary-outline"
              size={{ width: 'full', height: 'md' }}
              onPress={() => show({ method, description: true })}
            >
              {TOAST[method].title}
            </Button>
          ))}
        </Item>
      ),
    },
    {
      title: 'In a real screen',
      render: () => (
        <Label flex={0} variant="grey-900" fontSize={15}>
          Add something to the cart in Shop.
        </Label>
      ),
      open: {
        label: 'Open a product',
        screen: 'Product',
        params: { id: 'lead' },
      },
    },
  ],
};
