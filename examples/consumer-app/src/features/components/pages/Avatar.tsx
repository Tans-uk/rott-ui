import React from 'react';

import { Avatar, defaultThemeConfig, Item, Label } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

type Tone = 'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'info';

interface AvatarState {
  content: 'initials' | 'photo' | 'icon';
  size: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  tone: Tone;
}

const NAME = 'Mara Lindqvist';
/** No network: the photo is one of the library's bundled pictures, the happy dog. */
const PHOTO = "defaultThemeConfig.images['rott-happy']";

/**
 * The avatar the code describes, prop for prop. With only an icon there is no name to read out,
 * so the icon avatar gets one for screen readers.
 */
function AvatarPreview({ content, size, tone }: AvatarState) {
  return content === 'icon' ? (
    <Avatar icon="user" accessibilityLabel={NAME} size={size} tone={tone} />
  ) : (
    <Avatar
      name={NAME}
      source={
        content === 'photo'
          ? defaultThemeConfig.images['rott-happy']
          : undefined
      }
      size={size}
      tone={tone}
    />
  );
}

const codeOf = ({ content, size, tone }: AvatarState) =>
  [
    '<Avatar',
    ...(content === 'icon'
      ? ['  icon="user"', `  accessibilityLabel="${NAME}"`]
      : [`  name="${NAME}"`]),
    ...(content === 'photo' ? [`  source={${PHOTO}}`] : []),
    `  size="${size}"`,
    `  tone="${tone}"`,
    '/>',
  ].join('\n');

const PEOPLE: { name: string; line: string; tone: Tone }[] = [
  { name: 'Jonas Okafor', line: 'Paid you back', tone: 'warning' },
  { name: 'Selin Ilgaz', line: 'Shared a bill', tone: 'success' },
];

/** Rows of people. Each row is read as one: the name and its line; the avatar repeats the name. */
function InAList() {
  return (
    <Item flex={0}>
      {PEOPLE.map(({ name, line, tone }) => (
        <Item
          key={name}
          flex={0}
          row
          alignItemsCenter
          gap={12}
          minHeight={56}
          paddingVertical={8}
          accessible
          accessibilityLabel={`${name}, ${line}`}
        >
          <Avatar name={name} tone={tone} size="md" />
          <Item flex={1} gap={3}>
            <Label
              flex={0}
              variant="grey-900"
              fontSize={16}
              fontFamily="semiBold"
            >
              {name}
            </Label>
            <Label flex={0} variant="neutral-alpha-900" fontSize={14}>
              {line}
            </Label>
          </Item>
        </Item>
      ))}
    </Item>
  );
}

export const avatarPage: ComponentPage<AvatarState> = {
  name: 'Avatar',
  category: 'Display',
  docs: 'avatar',
  summary:
    'A person, as a photo, initials or an icon. Falls back by itself if the photo fails.',
  keywords: ['profile', 'initials', 'person', 'user'],
  tile: {
    span: 1,
    tone: 'grey-100',
    render: () => (
      <Item flex={0} row alignItemsCenter gap={10}>
        <Avatar name={NAME} tone="primary" size={64} />
        <Avatar name="Jonas Okafor" tone="warning" size={48} />
      </Item>
    ),
  },
  initial: { content: 'initials', size: 'xl', tone: 'primary' },
  controls: [
    {
      label: 'content',
      key: 'content',
      values: ['initials', 'photo', 'icon'],
    },
    { label: 'size', key: 'size', values: ['xs', 'sm', 'md', 'lg', 'xl'] },
    {
      label: 'tone',
      key: 'tone',
      values: ['primary', 'neutral', 'success', 'warning', 'danger', 'info'],
    },
  ],
  preview: state => <AvatarPreview {...state} />,
  code: codeOf,
  examples: [{ title: 'In a list', render: () => <InAList /> }],
};
