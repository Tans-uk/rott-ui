import React, { useState } from 'react';

import {
  Chip,
  ChipGroup,
  Item,
  Label,
  type ChipGroupItem,
} from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

type Tone = 'primary' | 'success' | 'warning' | 'danger';

interface ChipState {
  /** Whether the group takes one choice or several. */
  group: 'single' | 'multiple';
  appearance: 'outline' | 'soft' | 'solid';
  tone: Tone;
  size: 'sm' | 'md';
}

/** The group's chips, as the code's `categories` declares them. */
const categories: ChipGroupItem<string>[] = [
  { value: 'leads', label: 'Leads', count: 12 },
  { value: 'collars', label: 'Collars', count: 8 },
  { value: 'bowls', label: 'Bowls', count: 5 },
  { value: 'beds', label: 'Beds', count: 3 },
  { value: 'toys', label: 'Toys', count: 21 },
];

/** The group wraps instead of scrolling, so every chip shows in the preview. */
const WIDTH = 300;

/**
 * The group the code describes, prop for prop. It keeps what is chosen, as a screen would, one
 * value in single mode and a list in multiple mode.
 */
function ChipPreview({ group, appearance, tone, size }: ChipState) {
  const [value, setValue] = useState('leads');
  const [values, setValues] = useState(['leads']);
  const shared = {
    items: categories,
    accessibilityLabel: 'Category',
    scrollable: false,
    width: WIDTH,
    appearance,
    tone,
    size,
  };

  return group === 'single' ? (
    <ChipGroup {...shared} value={value} onChange={setValue} />
  ) : (
    <ChipGroup {...shared} multiple value={values} onChange={setValues} />
  );
}

const codeOf = ({ group, appearance, tone, size }: ChipState) =>
  [
    '<ChipGroup',
    ...(group === 'multiple' ? ['  multiple'] : []),
    '  items={categories}',
    '  accessibilityLabel="Category"',
    '  scrollable={false}',
    `  width={${WIDTH}}`,
    `  appearance="${appearance}"`,
    `  tone="${tone}"`,
    `  size="${size}"`,
    ...(group === 'multiple'
      ? ['  value={values}', '  onChange={setValues}']
      : ['  value={value}', '  onChange={setValue}']),
    '/>',
  ].join('\n');

const FILTERS: { label: string; tone: Tone; on: boolean }[] = [
  { label: 'Under $50', tone: 'primary', on: true },
  { label: 'In stock', tone: 'success', on: true },
  { label: 'On sale', tone: 'primary', on: false },
];

/** Chosen filters, each with a remove button; removing one puts it back unchosen. */
function SolidWithRemove() {
  const [on, setOn] = useState(
    FILTERS.filter(filter => filter.on).map(filter => filter.label),
  );
  const toggle = (label: string) =>
    setOn(
      on.includes(label) ? on.filter(other => other !== label) : [...on, label],
    );

  return (
    <Item flex={0} row flexWrap="wrap" gap={8}>
      {FILTERS.map(({ label, tone }) => (
        <Chip
          key={label}
          label={label}
          appearance="solid"
          tone={tone}
          size="sm"
          selected={on.includes(label)}
          onPress={() => toggle(label)}
          onRemove={on.includes(label) ? () => toggle(label) : undefined}
        />
      ))}
    </Item>
  );
}

export const chipPage: ComponentPage<ChipState> = {
  name: 'Chip',
  category: 'Display',
  docs: 'chip',
  summary: 'A selectable pill. ChipGroup handles single and multiple choice.',
  keywords: ['filter', 'group', 'pill', 'tag'],
  tile: {
    span: 1,
    tone: 'primary-100',
    render: () => (
      <Item flex={0} row gap={6}>
        <Chip label="Leads" size="sm" selected />
        <Chip label="Beds" size="sm" />
      </Item>
    ),
  },
  initial: {
    group: 'single',
    appearance: 'outline',
    tone: 'primary',
    size: 'md',
  },
  controls: [
    { label: 'ChipGroup', key: 'group', values: ['single', 'multiple'] },
    {
      label: 'appearance',
      key: 'appearance',
      values: ['outline', 'soft', 'solid'],
    },
    {
      label: 'tone',
      key: 'tone',
      values: ['primary', 'success', 'warning', 'danger'],
    },
    { label: 'size', key: 'size', values: ['sm', 'md'] },
  ],
  preview: state => <ChipPreview {...state} />,
  code: codeOf,
  setup: [
    "import type { ChipGroupItem } from '@tansuk/rott-ui';",
    '',
    'const categories: ChipGroupItem<string>[] = [',
    ...categories.map(
      ({ value, label, count }) =>
        `  { value: '${value}', label: '${label}', count: ${count} },`,
    ),
    '];',
    '',
    'declare const value: string;',
    'declare function setValue(value: string): void;',
    'declare const values: string[];',
    'declare function setValues(values: string[]): void;',
  ].join('\n'),
  examples: [
    { title: 'Solid, with remove', render: () => <SolidWithRemove /> },
    {
      title: 'As filters in Shop',
      render: () => (
        <Label flex={0} variant="grey-900" fontSize={15}>
          A single-choice group filters the product grid.
        </Label>
      ),
      open: { label: 'Open Shop', screen: 'Shop' },
    },
  ],
};
