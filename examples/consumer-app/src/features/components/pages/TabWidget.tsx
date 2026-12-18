import React, { useState } from 'react';

import { Item, Label, TabWidget } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

interface TabWidgetState {
  variant: 'segmented' | 'underline';
  appearance: 'outline' | 'soft' | 'solid';
  tone: 'neutral' | 'primary' | 'success' | 'danger';
}

const TITLES = ['All', 'Income', 'Spending'];

/**
 * The bar the code describes, prop for prop. It keeps the selected tab, as a screen would.
 * Appearance and tone belong to the segmented bar, so the underline bar takes neither.
 * `pager={false}`: without pages there is nothing to swipe, and the underline bar would otherwise
 * use the pager.
 */
function TabWidgetPreview({ variant, appearance, tone }: TabWidgetState) {
  const [index, setIndex] = useState(0);
  const segmented = variant === 'segmented' ? { appearance, tone } : {};

  return (
    <Item flex={0} width="100%">
      <TabWidget
        flex={0}
        variant={variant}
        {...segmented}
        pager={false}
        titles={TITLES}
        index={index}
        onTabChange={setIndex}
      />
    </Item>
  );
}

interface Payment {
  id: string;
  title: string;
  amount: string;
  income: boolean;
}

const payments: Payment[] = [
  { id: 'salary', title: 'Salary', amount: '+2,400.00', income: true },
  { id: 'market', title: 'Market', amount: '−54.20', income: false },
  { id: 'refund', title: 'Refund', amount: '+18.00', income: true },
  { id: 'coffee', title: 'Coffee', amount: '−3.80', income: false },
];

/** One bar filters one list: no pages, the list below changes with the selected tab. */
function AsAFilter() {
  const [index, setIndex] = useState(0);
  const shown = payments.filter(
    payment => index === 0 || payment.income === (index === 1),
  );

  return (
    <Item flex={0} gap={12}>
      <Label flex={0} variant="grey-900" fontSize={15}>
        The Wallet home screen filters its list this way.
      </Label>
      <TabWidget
        flex={0}
        variant="segmented"
        titles={TITLES}
        index={index}
        onTabChange={setIndex}
      />
      <Item flex={0} gap={8}>
        {shown.map(payment => (
          <Item key={payment.id} flex={0} row justifyContentSpaceBetween>
            <Label flex={0} variant="grey-900" fontSize={15}>
              {payment.title}
            </Label>
            <Label
              flex={0}
              variant={payment.income ? 'success' : 'grey-900'}
              fontSize={15}
              fontFamily="semiBold"
            >
              {payment.amount}
            </Label>
          </Item>
        ))}
      </Item>
    </Item>
  );
}

export const tabWidgetPage: ComponentPage<TabWidgetState> = {
  name: 'TabWidget',
  category: 'Navigation',
  docs: 'tab-widget',
  summary:
    'Tabs with an underline or a segmented bar, with pages or on their own.',
  keywords: ['tabs', 'segmented', 'underline', 'pager', 'filter'],
  tile: {
    span: 1,
    tone: 'grey-900',
    // Drawn from library parts: the real bar writes its other titles in `neutral-alpha-700`, a
    // colour the app's text pairs do not include, and the gallery's text keeps to those pairs.
    render: () => (
      <Item
        flex={0}
        row
        width={136}
        backgroundColor="grey-100"
        borderRadius={10}
        paddingHorizontal={3}
        paddingVertical={3}
      >
        {['All', 'In', 'Out'].map((title, index) => (
          <Item
            key={title}
            flex={1}
            alignItemsCenter
            paddingVertical={8}
            borderRadius={8}
            backgroundColor={index === 0 ? 'white' : undefined}
          >
            <Label
              flex={0}
              variant={index === 0 ? 'grey-900' : 'neutral-alpha-900'}
              fontSize={11}
              fontFamily={index === 0 ? 'bold' : 'regular'}
            >
              {title}
            </Label>
          </Item>
        ))}
      </Item>
    ),
  },
  initial: { variant: 'segmented', appearance: 'outline', tone: 'neutral' },
  controls: [
    { label: 'variant', key: 'variant', values: ['segmented', 'underline'] },
    {
      label: 'appearance',
      key: 'appearance',
      values: ['outline', 'soft', 'solid'],
    },
    {
      label: 'tone',
      key: 'tone',
      values: ['neutral', 'primary', 'success', 'danger'],
    },
  ],
  preview: state => <TabWidgetPreview {...state} />,
  code: ({ variant, appearance, tone }) =>
    [
      '<TabWidget',
      '  flex={0}',
      `  variant="${variant}"`,
      ...(variant === 'segmented'
        ? [`  appearance="${appearance}"`, `  tone="${tone}"`]
        : []),
      '  pager={false}',
      `  titles={[${TITLES.map(title => `'${title}'`).join(', ')}]}`,
      '  index={index}',
      '  onTabChange={setIndex}',
      '/>',
    ].join('\n'),
  setup: [
    'declare const index: number;',
    'declare function setIndex(index: number): void;',
  ].join('\n'),
  examples: [
    {
      title: 'Solid, success tone',
      render: () => (
        <TabWidget
          flex={0}
          variant="segmented"
          appearance="solid"
          tone="success"
          titles={['Day', 'Week', 'Month']}
          defaultIndex={1}
        />
      ),
    },
    {
      title: 'As a filter, without pages',
      render: () => <AsAFilter />,
      open: { label: 'See it in Wallet', screen: 'Wallet' },
    },
  ],
};
