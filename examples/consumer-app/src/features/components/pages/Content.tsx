import React, { useState } from 'react';

import { Content, Item, Label } from '@tansuk/rott-ui';

import { CodeBlock } from '../../../ui/CodeBlock';
import type { ComponentPage } from '../types';

interface ContentState {
  scrollEnabled: boolean;
  paddingHorizontal: 0 | 16 | 24;
}

const TIMES = ['Morning', 'Midday', 'Afternoon', 'Evening', 'Night'];

/**
 * The page scrolls too, and on Android a scrolling area inside another one scrolls only with
 * `nestedScrollEnabled`, so a Content that scrolls is given it, in the code too.
 */
const NESTED = { nestedScrollEnabled: true };

const codeOf = ({ scrollEnabled, paddingHorizontal }: ContentState) =>
  [
    '<Content',
    '  flex={1}',
    ...(scrollEnabled
      ? ['  scrollEnabled', '  scrollViewProps={{nestedScrollEnabled: true}}']
      : []),
    `  paddingHorizontal={${paddingHorizontal}}`,
    '  paddingVertical={12}',
    '  gap={8}',
    '>',
    '  {times.map((time, index) => (',
    '    <Item',
    '      key={time}',
    '      paddingHorizontal={12}',
    '      paddingVertical={12}',
    '      borderRadius={8}',
    "      backgroundColor={index % 2 ? 'grey-100' : 'primary-100'}",
    '    >',
    '      <Label flex={0} variant="grey-900" fontSize={14}>',
    '        {time}',
    '      </Label>',
    '    </Item>',
    '  ))}',
    '</Content>',
  ].join('\n');

const rows = () =>
  TIMES.map((time, index) => (
    <Item
      key={time}
      paddingHorizontal={12}
      paddingVertical={12}
      borderRadius={8}
      backgroundColor={index % 2 ? 'grey-100' : 'primary-100'}
    >
      <Label flex={0} variant="grey-900" fontSize={14}>
        {time}
      </Label>
    </Item>
  ));

/**
 * Five rows in a frame that holds three and a half. With `scrollEnabled` they scroll; without it
 * the rest is cut off by the frame.
 */
function ContentPreview({ scrollEnabled, paddingHorizontal }: ContentState) {
  return (
    <Item
      width={240}
      height={168}
      borderRadius={12}
      borderWidth={1}
      borderColor="grey-200"
      backgroundColor="white"
      overflowHidden
    >
      <Content
        flex={1}
        scrollEnabled={scrollEnabled || undefined}
        scrollViewProps={scrollEnabled ? NESTED : undefined}
        paddingHorizontal={paddingHorizontal}
        paddingVertical={12}
        gap={8}
      >
        {rows()}
      </Content>
    </Item>
  );
}

const TRACKING_CODE = [
  '<Content',
  '  flex={1}',
  '  scrollEnabled',
  '  paddingHorizontal={16}',
  '  paddingVertical={12}',
  '  gap={8}',
  '  scrollViewProps={{',
  '    nestedScrollEnabled: true,',
  '    scrollEventThrottle: 16,',
  '    onScroll: ({nativeEvent}) =>',
  '      setScrolled(Math.round(nativeEvent.contentOffset.y)),',
  '  }}',
  '>',
  '  {rows}',
  '</Content>',
].join('\n');

/** How far the rows above have been scrolled, read from the scroll view inside Content. */
function TrackingTheScroll() {
  const [scrolled, setScrolled] = useState(0);

  return (
    <Item gap={12}>
      <Label flex={0} variant="grey-900" fontSize={15}>
        {`Scrolled ${scrolled} points`}
      </Label>
      <Item
        height={140}
        borderRadius={12}
        borderWidth={1}
        borderColor="grey-200"
        overflowHidden
      >
        <Content
          flex={1}
          scrollEnabled
          paddingHorizontal={16}
          paddingVertical={12}
          gap={8}
          scrollViewProps={{
            ...NESTED,
            scrollEventThrottle: 16,
            onScroll: ({ nativeEvent }) =>
              setScrolled(Math.round(nativeEvent.contentOffset.y)),
          }}
        >
          {rows()}
        </Content>
      </Item>
      <CodeBlock code={TRACKING_CODE} />
    </Item>
  );
}

export const contentPage: ComponentPage<ContentState> = {
  name: 'Content',
  category: 'Layout',
  docs: 'content',
  summary:
    'A padded area that scrolls when you ask it to and keeps inputs above the keyboard.',
  keywords: ['scroll', 'keyboard', 'body'],
  tile: {
    span: 1,
    tone: 'grey-900',
    render: () => (
      <Content width={104} paddingHorizontal={0} gap={6}>
        {(['100%', '78%', '90%', '56%'] as const).map((width, index) => (
          <Item
            key={width}
            width={width}
            height={10}
            borderRadius={5}
            backgroundColor={index === 0 ? 'primary' : 'grey-200'}
          />
        ))}
      </Content>
    ),
  },
  initial: { scrollEnabled: true, paddingHorizontal: 24 },
  controls: [
    {
      label: 'scrollEnabled',
      key: 'scrollEnabled',
      values: [true, false],
      name: on => (on ? 'on' : 'off'),
    },
    {
      label: 'paddingHorizontal',
      key: 'paddingHorizontal',
      values: [0, 16, 24],
    },
  ],
  preview: state => <ContentPreview {...state} />,
  code: codeOf,
  setup:
    "const times = ['Morning', 'Midday', 'Afternoon', 'Evening', 'Night'];",
  examples: [
    {
      title: 'Tracking the scroll position',
      render: () => <TrackingTheScroll />,
    },
  ],
};
