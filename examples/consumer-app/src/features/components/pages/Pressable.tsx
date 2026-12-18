import React, { useState } from 'react';

import { StyleSheet } from 'react-native';

import { Icon, Item, Label, Notification, Pressable } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

interface PressableState {
  disabled: boolean;
}

/** A disabled Pressable is not dimmed by the library; the page dims it, and says so in the code. */
const styles = StyleSheet.create({ dimmed: { opacity: 0.5 } });

/** The card the code describes, prop for prop. It counts its own presses, as a screen would. */
function PressablePreview({ disabled }: PressableState) {
  const [count, setCount] = useState(0);

  return (
    <Pressable
      flex={0}
      alignItemsCenter
      gap={8}
      paddingHorizontal={32}
      paddingVertical={20}
      borderRadius={12}
      backgroundColor="white"
      accessibilityRole="button"
      disabled={disabled}
      style={disabled ? styles.dimmed : undefined}
      onPress={() => setCount(count + 1)}
    >
      <Icon name="star" width={24} height={24} variant="primary" />
      <Label flex={0} variant="grey-900" fontSize={16} fontFamily="semiBold">
        Pressed {count} times
      </Label>
    </Pressable>
  );
}

/** A row that is one target as a whole: an icon, two lines and a chevron. */
function FindUsCard() {
  return (
    <Pressable
      flex={0}
      row
      alignItemsCenter
      gap={12}
      minHeight={56}
      accessibilityRole="button"
      accessibilityLabel="Find us, open the map"
      onPress={() => Notification.info('Find us', 'A map would open here.')}
    >
      <Item
        flex={0}
        width={44}
        height={44}
        borderRadius={22}
        backgroundColor="primary-100"
        justifyContentCenter
        alignItemsCenter
      >
        <Icon name="location" width={22} height={22} variant="primary-800" />
      </Item>
      <Item flex={1} gap={3}>
        <Label flex={0} variant="grey-900" fontSize={16} fontFamily="semiBold">
          Find us
        </Label>
        <Label flex={0} variant="grey-800" fontSize={14}>
          Open the map
        </Label>
      </Item>
      <Icon name="chevron-right" width={20} height={20} variant="grey-900" />
    </Pressable>
  );
}

export const pressablePage: ComponentPage<PressableState> = {
  name: 'Pressable',
  category: 'Navigation',
  docs: 'pressable',
  summary: 'Makes any content tappable, with the same spacing props as Item.',
  keywords: ['touchable', 'tap', 'card'],
  tile: {
    span: 1,
    tone: 'primary',
    render: () => (
      <Pressable
        flex={0}
        paddingHorizontal={14}
        paddingVertical={10}
        borderRadius={10}
        backgroundColor="white"
      >
        <Label flex={0} variant="primary" fontSize={13} fontFamily="bold">
          Press me
        </Label>
      </Pressable>
    ),
  },
  initial: { disabled: false },
  controls: [
    {
      label: 'disabled',
      key: 'disabled',
      values: [false, true],
      name: on => (on ? 'on' : 'off'),
    },
  ],
  preview: state => <PressablePreview {...state} />,
  code: ({ disabled }) =>
    [
      '<Pressable',
      '  flex={0}',
      '  alignItemsCenter',
      '  gap={8}',
      '  paddingHorizontal={32}',
      '  paddingVertical={20}',
      '  borderRadius={12}',
      '  backgroundColor="white"',
      '  accessibilityRole="button"',
      ...(disabled ? ['  disabled', '  style={styles.dimmed}'] : []),
      '  onPress={() => setCount(count + 1)}',
      '>',
      '  <Icon name="star" width={24} height={24} variant="primary" />',
      '  <Label flex={0} variant="grey-900" fontSize={16} fontFamily="semiBold">',
      '    Pressed {count} times',
      '  </Label>',
      '</Pressable>',
    ].join('\n'),
  setup: [
    "import { StyleSheet } from 'react-native';",
    '',
    `const styles = StyleSheet.create({ dimmed: { opacity: ${styles.dimmed.opacity} } });`,
    'declare const count: number;',
    'declare function setCount(count: number): void;',
  ].join('\n'),
  examples: [{ title: 'A whole card', render: () => <FindUsCard /> }],
};
