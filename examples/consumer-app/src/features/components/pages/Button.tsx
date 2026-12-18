import React from 'react';

import { Button, ButtonGroup, Item } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'danger'
  | 'success'
  | 'mint'
  | 'white'
  | 'primary-outline';
type Height = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface ButtonState {
  variant: ButtonVariant;
  height: Height;
  state: 'default' | 'loading' | 'disabled';
  icon: 'none' | 'left' | 'right';
}

const ICON = { left: 'money-transfer', right: 'arrow-right' } as const;

export const buttonPage: ComponentPage<ButtonState> = {
  name: 'Button',
  category: 'Navigation',
  docs: 'button',
  summary:
    'Starts an action. Any theme colour, seven heights, icons on either side.',
  keywords: ['group', 'loading', 'action'],
  tile: {
    span: 2,
    tone: 'secondary',
    render: () => (
      <Button variant="primary" size={{ width: 'sm', height: 'md' }}>
        Button
      </Button>
    ),
  },
  initial: { variant: 'primary', height: 'lg', state: 'default', icon: 'none' },
  controls: [
    {
      label: 'variant',
      key: 'variant',
      values: [
        'primary',
        'secondary',
        'danger',
        'success',
        'mint',
        'white',
        'primary-outline',
      ],
    },
    {
      label: 'size.height',
      key: 'height',
      values: ['xs', 'sm', 'md', 'lg', 'xl'],
    },
    {
      label: 'state',
      key: 'state',
      values: ['default', 'loading', 'disabled'],
    },
    { label: 'icon', key: 'icon', values: ['none', 'left', 'right'] },
  ],
  preview: ({ variant, height, state, icon }) => (
    <Button
      variant={variant}
      size={{ width: 'full', height }}
      isLoading={state === 'loading'}
      loadingText={state === 'loading' ? 'Sending' : undefined}
      disabled={state === 'disabled'}
      leftIcon={icon === 'left' ? { name: ICON.left } : undefined}
      rightIcon={icon === 'right' ? { name: ICON.right } : undefined}
    >
      Send money
    </Button>
  ),
  code: ({ variant, height, state, icon }) =>
    [
      '<Button',
      `  variant="${variant}"`,
      `  size={{width: 'full', height: '${height}'}}`,
      ...(state === 'loading'
        ? ['  isLoading', '  loadingText="Sending"']
        : []),
      ...(state === 'disabled' ? ['  disabled'] : []),
      ...(icon === 'none' ? [] : [`  ${icon}Icon={{name: '${ICON[icon]}'}}`]),
      '>',
      '  Send money',
      '</Button>',
    ].join('\n'),
  examples: [
    {
      title: 'Two choices',
      render: () => (
        <Item flex={0} row gap={12}>
          <Button variant="white" size={{ height: 'md' }}>
            Not now
          </Button>
          <Button variant="primary" size={{ height: 'md' }}>
            Allow
          </Button>
        </Item>
      ),
    },
    {
      title: 'ButtonGroup',
      render: () => (
        <ButtonGroup
          flex={0}
          paddingTop={0}
          paddingBottom={0}
          gap={12}
          buttons={[
            { text: 'Pay now', variant: 'primary', size: { height: 'md' } },
            {
              text: 'Cancel order',
              variant: 'primary-outline',
              size: { height: 'md' },
            },
          ]}
        />
      ),
    },
  ],
};
