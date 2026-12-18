import React from 'react';

import {
  Button,
  Container,
  Content,
  Footer,
  Header,
  Item,
  Label,
} from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

type Background = 'grey-800' | 'white' | 'primary';

interface ContainerState {
  backgroundColor: Background;
  padding: boolean;
  center: boolean;
}

/** The Container's own colour when none is given. */
const DEFAULT_BACKGROUND: Background = 'grey-800';
const PADDING = 16;

/** The words on each background: white on the dark ones, dark on white. */
const inkOn = (background: Background) =>
  background === 'white' ? ('grey-900' as const) : ('white' as const);

const codeOf = ({ backgroundColor, padding, center }: ContainerState) =>
  [
    '<Container',
    '  disableSafeAreaView',
    ...(backgroundColor === DEFAULT_BACKGROUND
      ? []
      : [`  backgroundColor="${backgroundColor}"`]),
    ...(padding ? [`  paddingHorizontal={${PADDING}}`] : []),
    ...(center ? ['  center'] : []),
    '>',
    '  <Item',
    '    height={72}',
    '    paddingHorizontal={12}',
    '    borderWidth={1}',
    '    borderColor="grey-200"',
    '    borderRadius={6}',
    '    justifyContentCenter',
    '    alignItemsCenter',
    '  >',
    `    <Label flex={0} variant="${inkOn(backgroundColor)}" fontSize={12}>`,
    '      children',
    '    </Label>',
    '  </Item>',
    '</Container>',
  ].join('\n');

/**
 * A Container in a frame the size of a small phone. Inside a page it must not add the room for the
 * status bar, so `disableSafeAreaView` is set, in the code too. Without a colour it paints its own
 * `grey-800`, so that one is not written.
 */
function ContainerPreview({
  backgroundColor,
  padding,
  center,
}: ContainerState) {
  return (
    <Item width={160} height={208} borderRadius={18} overflowHidden>
      <Container
        disableSafeAreaView
        backgroundColor={
          backgroundColor === DEFAULT_BACKGROUND ? undefined : backgroundColor
        }
        paddingHorizontal={padding ? PADDING : undefined}
        center={center || undefined}
      >
        <Item
          height={72}
          paddingHorizontal={12}
          borderWidth={1}
          borderColor="grey-200"
          borderRadius={6}
          justifyContentCenter
          alignItemsCenter
        >
          <Label flex={0} variant={inkOn(backgroundColor)} fontSize={12}>
            children
          </Label>
        </Item>
      </Container>
    </Item>
  );
}

/** A small screen built the usual way: the header, the content that takes the rest, the footer. */
function AScreen() {
  return (
    <Item height={248} borderRadius={12} overflowHidden>
      <Container disableSafeAreaView>
        <Header title="Header" defaultBackgroundColor />
        <Content
          flex={1}
          backgroundColor="grey-100"
          justifyContentCenter
          alignItemsCenter
        >
          <Label flex={0} variant="grey-900" fontSize={14}>
            {'Content flex={1}'}
          </Label>
        </Content>
        <Footer
          minHeight={0}
          paddingTop={12}
          paddingBottom={12}
          useBottomInset={false}
          backgroundColor="white"
        >
          <Button variant="primary" size="full">
            Footer button
          </Button>
        </Footer>
      </Container>
    </Item>
  );
}

export const containerPage: ComponentPage<ContainerState> = {
  name: 'Container',
  category: 'Layout',
  docs: 'container',
  summary:
    'The root of every screen. Handles safe areas, padding and the screen background.',
  keywords: ['screen', 'safe area', 'root'],
  tile: {
    span: 1,
    tone: 'secondary',
    render: () => (
      <Item
        width={56}
        height={80}
        paddingHorizontal={5}
        paddingVertical={5}
        borderWidth={2}
        borderColor="grey-900"
        borderRadius={10}
      >
        {/*
         * A Container sets the status bar, and the bar follows the Container mounted last; a tile
         * mounts again when the gallery is filtered. This one shows the bar with light icons, as
         * the Components tab has them over its dark header, so a remount changes nothing.
         */}
        <Container
          disableSafeAreaView
          showStatusBar
          backgroundColor="primary"
          borderRadius={4}
        />
      </Item>
    ),
  },
  initial: { backgroundColor: 'grey-800', padding: true, center: false },
  controls: [
    {
      label: 'backgroundColor',
      key: 'backgroundColor',
      values: ['grey-800', 'white', 'primary'],
    },
    {
      label: 'padding',
      key: 'padding',
      values: [true, false],
      name: on => (on ? 'on' : 'off'),
    },
    {
      label: 'center',
      key: 'center',
      values: [true, false],
      name: on => (on ? 'on' : 'off'),
    },
  ],
  preview: state => <ContainerPreview {...state} />,
  code: codeOf,
  examples: [
    { title: 'Header, content and footer', render: () => <AScreen /> },
  ],
};
