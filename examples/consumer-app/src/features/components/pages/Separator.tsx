import React from 'react';

import { Item, Label, Separator } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

interface SeparatorState {
  orientation: 'horizontal' | 'vertical';
  thickness: 1 | 2 | 4;
  variant: 'neutral-alpha-200' | 'grey-200' | 'primary';
}

/** How long a vertical line is; a horizontal one is as wide as its column. */
const VERTICAL_LENGTH = 56;

/**
 * The line's size: thickness is its height when it runs across and its width when it runs down.
 */
const sizeOf = ({ orientation, thickness }: SeparatorState) =>
  orientation === 'horizontal'
    ? { width: '100%' as const, height: thickness }
    : { width: thickness, height: VERTICAL_LENGTH };

const codeOf = (state: SeparatorState) => {
  const size =
    state.orientation === 'horizontal'
      ? ['  width="100%"', `  height={${state.thickness}}`]
      : [`  width={${state.thickness}}`, `  height={${VERTICAL_LENGTH}}`];

  return [
    '<Separator',
    `  orientation="${state.orientation}"`,
    ...size,
    `  variant="${state.variant}"`,
    '/>',
  ].join('\n');
};

const word = (text: string) => (
  <Label flex={0} variant="grey-900" fontSize={16} fontFamily="semiBold">
    {text}
  </Label>
);

/** "Sent" and "Received" with the line between them, one above the other or side by side. */
function SeparatorPreview(state: SeparatorState) {
  const across = state.orientation === 'horizontal';

  return (
    <Item
      row={!across}
      width={260}
      height={120}
      gap={16}
      alignItemsCenter
      justifyContentCenter
    >
      {word('Sent')}
      <Separator
        orientation={state.orientation}
        {...sizeOf(state)}
        variant={state.variant}
      />
      {word('Received')}
    </Item>
  );
}

const line = (label: string, value: string) => (
  <Item row justifyContentSpaceBetween>
    <Label flex={0} variant="grey-900" fontSize={14}>
      {label}
    </Label>
    <Label flex={0} variant="grey-900" fontSize={14} fontFamily="semiBold">
      {value}
    </Label>
  </Item>
);

export const separatorPage: ComponentPage<SeparatorState> = {
  name: 'Separator',
  category: 'Data & utility',
  docs: 'separator',
  summary: 'A thin line between things, across or down.',
  keywords: ['divider', 'line', 'rule'],
  tile: {
    span: 1,
    tone: 'primary-100',
    render: () => (
      <Item width={110} gap={14}>
        <Item
          width={72}
          height={9}
          borderRadius={4}
          backgroundColor="grey-900"
        />
        <Separator width="100%" height={2} variant="primary" />
        <Item
          width={92}
          height={9}
          borderRadius={4}
          backgroundColor="grey-900"
        />
      </Item>
    ),
  },
  initial: {
    orientation: 'horizontal',
    thickness: 1,
    variant: 'neutral-alpha-200',
  },
  controls: [
    {
      label: 'orientation',
      key: 'orientation',
      values: ['horizontal', 'vertical'],
    },
    { label: 'thickness', key: 'thickness', values: [1, 2, 4] },
    {
      label: 'variant',
      key: 'variant',
      values: ['neutral-alpha-200', 'grey-200', 'primary'],
    },
  ],
  preview: state => <SeparatorPreview {...state} />,
  code: codeOf,
  examples: [
    {
      title: 'Between rows',
      render: () => (
        <Item gap={12}>
          {line('Subtotal', '$48.00')}
          <Separator width="100%" height={1} variant="neutral-alpha-200" />
          {line('Delivery', '$8.00')}
        </Item>
      ),
    },
  ],
};
