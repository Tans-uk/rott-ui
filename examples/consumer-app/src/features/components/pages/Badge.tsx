import React from 'react';

import { Badge, Item } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

interface BadgeState {
  tone: Tone;
  appearance: 'soft' | 'solid';
  size: 'sm' | 'md';
  shape: 'rounded' | 'pill';
  icon: boolean;
}

const LABEL = 'Delivered';
const ICON = 'tick';

/** The states of an order, each in the tone that says how it is going. */
const ORDER_STATES: { label: string; tone: Tone }[] = [
  { label: 'New', tone: 'info' },
  { label: 'Packed', tone: 'primary' },
  { label: 'Delayed', tone: 'warning' },
  { label: 'Returned', tone: 'danger' },
  { label: 'Delivered', tone: 'success' },
  { label: 'Draft', tone: 'neutral' },
];

export const badgePage: ComponentPage<BadgeState> = {
  name: 'Badge',
  category: 'Display',
  docs: 'badge',
  summary: 'A short status in one of six tones.',
  keywords: ['status', 'tag', 'pill'],
  tile: {
    span: 1,
    tone: 'grey-900',
    render: () => (
      <Item flex={0} alignItemsCenter gap={8}>
        <Badge label="Delivered" tone="success" size="md" />
        <Badge label="Pending" tone="warning" size="md" />
      </Item>
    ),
  },
  initial: {
    tone: 'success',
    appearance: 'soft',
    size: 'md',
    shape: 'rounded',
    icon: false,
  },
  controls: [
    {
      label: 'tone',
      key: 'tone',
      values: ['neutral', 'primary', 'success', 'warning', 'danger', 'info'],
    },
    { label: 'appearance', key: 'appearance', values: ['soft', 'solid'] },
    { label: 'size', key: 'size', values: ['sm', 'md'] },
    { label: 'shape', key: 'shape', values: ['rounded', 'pill'] },
    {
      label: 'icon',
      key: 'icon',
      values: [false, true],
      name: on => (on ? 'on' : 'off'),
    },
  ],
  preview: ({ tone, appearance, size, shape, icon }) => (
    <Badge
      label={LABEL}
      tone={tone}
      appearance={appearance}
      size={size}
      shape={shape}
      icon={icon ? ICON : undefined}
    />
  ),
  code: ({ tone, appearance, size, shape, icon }) =>
    [
      '<Badge',
      `  label="${LABEL}"`,
      `  tone="${tone}"`,
      `  appearance="${appearance}"`,
      `  size="${size}"`,
      `  shape="${shape}"`,
      ...(icon ? [`  icon="${ICON}"`] : []),
      '/>',
    ].join('\n'),
  examples: [
    {
      title: 'Order states',
      render: () => (
        <Item flex={0} row flexWrap="wrap" gap={8}>
          {ORDER_STATES.map(({ label, tone }) => (
            <Badge key={label} label={label} tone={tone} />
          ))}
        </Item>
      ),
    },
  ],
};
