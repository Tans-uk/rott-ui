import React from 'react';

import { Icon, Item, Label } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

type Justify = 'FlexStart' | 'Center' | 'SpaceBetween';

interface ItemState {
  direction: 'row' | 'column';
  justifyContent: Justify;
  gap: 0 | 8 | 16;
}

const BOXES = ['primary', 'secondary', 'grey-900'] as const;
const BOX = 40;

const codeOf = ({ direction, justifyContent, gap }: ItemState) =>
  [
    '<Item',
    '  flex={1}',
    ...(direction === 'row' ? ['  row'] : []),
    `  justifyContent${justifyContent}`,
    '  alignItemsCenter',
    `  gap={${gap}}`,
    '>',
    ...BOXES.map(
      color =>
        `  <Item width={${BOX}} height={${BOX}} borderRadius={8} backgroundColor="${color}" />`,
    ),
    '</Item>',
  ].join('\n');

/**
 * Three boxes in an Item that fills a dashed frame, so where they go shows. The frame is the page's;
 * the code is the Item inside it.
 */
function ItemPreview({ direction, justifyContent, gap }: ItemState) {
  return (
    <Item
      width={260}
      height={164}
      paddingHorizontal={12}
      paddingVertical={12}
      borderRadius={12}
      borderWidth={1}
      borderColor="grey-200"
      backgroundColor="white"
    >
      <Item
        flex={1}
        row={direction === 'row' || undefined}
        justifyContentFlexStart={justifyContent === 'FlexStart' || undefined}
        justifyContentCenter={justifyContent === 'Center' || undefined}
        justifyContentSpaceBetween={
          justifyContent === 'SpaceBetween' || undefined
        }
        alignItemsCenter
        gap={gap}
      >
        {BOXES.map(color => (
          <Item
            key={color}
            width={BOX}
            height={BOX}
            borderRadius={8}
            backgroundColor={color}
          />
        ))}
      </Item>
    </Item>
  );
}

export const itemPage: ComponentPage<ItemState> = {
  name: 'Item',
  category: 'Layout',
  docs: 'item',
  summary:
    'The flex box behind everything else. Spacing and alignment are plain props.',
  keywords: ['view', 'flex', 'box', 'stack'],
  tile: {
    span: 1,
    tone: 'primary-100',
    render: () => (
      <Item row alignItemsFlexEnd gap={8}>
        <Item
          width={32}
          height={52}
          borderRadius={6}
          backgroundColor="primary"
        />
        <Item
          width={32}
          height={32}
          borderRadius={6}
          backgroundColor="secondary"
        />
        <Item
          width={32}
          height={42}
          borderRadius={6}
          backgroundColor="grey-900"
        />
      </Item>
    ),
  },
  initial: { direction: 'row', justifyContent: 'Center', gap: 8 },
  controls: [
    { label: 'direction', key: 'direction', values: ['row', 'column'] },
    {
      label: 'justifyContent',
      key: 'justifyContent',
      values: ['FlexStart', 'Center', 'SpaceBetween'],
    },
    { label: 'gap', key: 'gap', values: [0, 8, 16] },
  ],
  preview: state => <ItemPreview {...state} />,
  code: codeOf,
  examples: [
    {
      title: 'Icon and label',
      render: () => (
        <Item row alignItemsCenter gap={8}>
          <Icon name="star-fill" width={20} height={20} variant="warning" />
          <Label flex={0} variant="grey-900" fontSize={14}>
            4.8 from 212 reviews
          </Label>
        </Item>
      ),
    },
  ],
};
