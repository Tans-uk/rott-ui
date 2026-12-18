import React, { useState } from 'react';

import { Item, Label, Tab } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

type Title = 'Day' | 'Week';

interface TabState {
  selected: Title;
}

/**
 * Tab draws its title dark when selected and light when not, and nothing behind it. So the tabs
 * sit on a dark bar and the selected one gets a tan pill: both titles can be read.
 */
const PILL = { backgroundColor: 'secondary', borderRadius: 8 } as const;

/** Each tab's handler as the code names it; in the preview, a press sets the control. */
const HANDLER: Record<Title, string> = { Day: 'showDay', Week: 'showWeek' };

const titles: Title[] = ['Day', 'Week'];

function tabCode({ selected }: TabState): string {
  const tab = (title: Title) => {
    const on = title === selected;

    return [
      '  <Tab',
      `    title="${title}"`,
      on ? '    isSelected' : '    isSelected={false}',
      `    onPress={${HANDLER[title]}}`,
      '    accessibilityRole="tab"',
      '    height={44}',
      ...(on
        ? [
            `    backgroundColor="${PILL.backgroundColor}"`,
            `    borderRadius={${PILL.borderRadius}}`,
          ]
        : []),
      '  />',
    ];
  };

  return [
    '<Item',
    '  flex={0}',
    '  row',
    '  accessibilityRole="tablist"',
    '  backgroundColor="grey-900"',
    '  borderRadius={12}',
    '  paddingHorizontal={4}',
    '  paddingVertical={4}',
    '>',
    ...titles.flatMap(tab),
    '</Item>',
  ].join('\n');
}

/** Three tabs that share the bar: each shrinks from Tab's fixed width to a third. */
function ThreeAcross() {
  const [selected, setSelected] = useState('Open');

  return (
    <Item
      flex={0}
      row
      accessibilityRole="tablist"
      backgroundColor="grey-900"
      borderRadius={12}
      paddingHorizontal={4}
      paddingVertical={4}
    >
      {['Open', 'Waiting', 'Closed'].map(title => (
        <Tab
          key={title}
          title={title}
          isSelected={title === selected}
          onPress={() => setSelected(title)}
          accessibilityRole="tab"
          height={44}
          flexShrink={1}
          {...(title === selected ? PILL : {})}
        />
      ))}
    </Item>
  );
}

export const tabPage: ComponentPage<TabState> = {
  name: 'Tab',
  category: 'Navigation',
  docs: 'tab',
  summary: 'One tab item. You own the selected state.',
  keywords: ['tabs', 'segment'],
  tile: {
    span: 1,
    tone: 'grey-100',
    render: () => (
      <Item
        flex={0}
        row
        width={140}
        backgroundColor="grey-900"
        borderRadius={10}
        paddingHorizontal={3}
        paddingVertical={3}
      >
        <Tab title="One" isSelected height={36} flexShrink={1} {...PILL} />
        <Tab title="Two" isSelected={false} height={36} flexShrink={1} />
      </Item>
    ),
  },
  initial: { selected: 'Day' },
  controls: [{ label: 'isSelected', key: 'selected', values: ['Day', 'Week'] }],
  preview: ({ selected }, set) => (
    <Item
      flex={0}
      row
      accessibilityRole="tablist"
      backgroundColor="grey-900"
      borderRadius={12}
      paddingHorizontal={4}
      paddingVertical={4}
    >
      {titles.map(title => (
        <Tab
          key={title}
          title={title}
          isSelected={title === selected}
          onPress={() => set({ selected: title })}
          accessibilityRole="tab"
          height={44}
          {...(title === selected ? PILL : {})}
        />
      ))}
    </Item>
  ),
  code: tabCode,
  setup: [
    'declare function showDay(): void;',
    'declare function showWeek(): void;',
  ].join('\n'),
  examples: [
    { title: 'Three across', render: () => <ThreeAcross /> },
    {
      title: 'When to use TabWidget instead',
      render: () => (
        <Label flex={0} variant="grey-900" fontSize={15}>
          Tab is only the label: you draw the bar and keep the selection.
          TabWidget adds the bar, the moving indicator and the pages.
        </Label>
      ),
      open: {
        label: 'Open TabWidget',
        screen: 'Component',
        params: { page: 'TabWidget' },
      },
    },
  ],
};
