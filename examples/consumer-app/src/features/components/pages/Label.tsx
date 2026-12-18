import React from 'react';

import { Item, Label } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

type FontSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'xxxl';

interface LabelState {
  fontSize: FontSize;
  fontWeight: 300 | 400 | 500 | 700;
  variant: 'grey-900' | 'primary' | 'danger' | 'success';
}

const TEXT = 'Good morning, Mara';

/** The sizes the type scale shows, largest first, with their size in points in the default theme. */
const SCALE: { size: FontSize; points: number }[] = [
  { size: 'xxxl', points: 36 },
  { size: 'xxl', points: 24 },
  { size: 'xl', points: 18 },
  { size: 'lg', points: 16 },
  { size: 'md', points: 14 },
  { size: 'sm', points: 12 },
];

/** Each size beside its name, all in one weight and colour. */
function TypeScale() {
  return (
    <Item flex={0} gap={12}>
      {SCALE.map(({ size, points }) => (
        <Item key={size} flex={0} row alignItemsCenter gap={12}>
          <Label flex={0} width={40} variant="neutral-alpha-900" fontSize={12}>
            {size}
          </Label>
          <Label flex={1} variant="grey-900" fontSize={size} numberOfLines={1}>
            {`Wallet ${points}`}
          </Label>
        </Item>
      ))}
    </Item>
  );
}

export const labelPage: ComponentPage<LabelState> = {
  name: 'Label',
  category: 'Display',
  docs: 'label',
  summary: 'All text. Sizes, weights and colours come from your theme.',
  keywords: ['text', 'typography', 'font'],
  tile: {
    span: 1,
    tone: 'secondary',
    render: () => (
      <Label flex={0} variant="grey-900" fontSize={64} fontWeight={700}>
        Aa
      </Label>
    ),
  },
  initial: { fontSize: 'xxl', fontWeight: 700, variant: 'grey-900' },
  controls: [
    {
      label: 'fontSize',
      key: 'fontSize',
      values: ['xs', 'sm', 'md', 'lg', 'xl', 'xxl', 'xxxl'],
    },
    { label: 'fontWeight', key: 'fontWeight', values: [300, 400, 500, 700] },
    {
      label: 'variant',
      key: 'variant',
      values: ['grey-900', 'primary', 'danger', 'success'],
    },
  ],
  preview: ({ fontSize, fontWeight, variant }) => (
    <Label
      flex={0}
      fontSize={fontSize}
      fontWeight={fontWeight}
      variant={variant}
      textCenter
    >
      {TEXT}
    </Label>
  ),
  code: ({ fontSize, fontWeight, variant }) =>
    [
      '<Label',
      '  flex={0}',
      `  fontSize="${fontSize}"`,
      `  fontWeight={${fontWeight}}`,
      `  variant="${variant}"`,
      '  textCenter',
      '>',
      `  ${TEXT}`,
      '</Label>',
    ].join('\n'),
  examples: [{ title: 'The type scale', render: () => <TypeScale /> }],
};
