import React from 'react';

import { Platform, StyleSheet } from 'react-native';

import {
  Image,
  Item,
  Label,
  Notification,
  ResultScreen,
  type ResultScreenParamModel,
} from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

type Picture = 'rott-happy' | 'rott-sad' | 'rott-curious';

interface ResultState {
  state: Picture;
}

/** What each state's screen says, in the preview and in the code. */
const OUTCOME: Record<Picture, { title: string; description: string }> = {
  'rott-happy': {
    title: 'Payment sent',
    description: 'Jonas received $40.00.',
  },
  'rott-sad': {
    title: 'Waiting for your bank',
    description: 'This can take an hour.',
  },
  'rott-curious': {
    title: 'Scheduled',
    description: 'We will send it on Monday.',
  },
};

const HEADER = 'Send money';

const done = () => Notification.info('Done', 'The flow would close here.');

/** The params the preview's screen gets; `codeOf` writes the same ones out. */
const paramsOf = ({ state }: ResultState): ResultScreenParamModel => ({
  header: HEADER,
  state,
  title: OUTCOME[state].title,
  description: OUTCOME[state].description,
  actions: [{ title: 'Done', action: done }],
});

function codeOf({ state }: ResultState): string {
  return [
    '<ResultScreen',
    '  route={{',
    '    params: {',
    `      header: '${HEADER}',`,
    `      state: '${state}',`,
    `      title: '${OUTCOME[state].title}',`,
    `      description: '${OUTCOME[state].description}',`,
    "      actions: [{title: 'Done', action: done}],",
    '    },',
    '  }}',
    '/>',
  ].join('\n');
}

const styles = StyleSheet.create({
  /** The system's own monospace face, as the page's code uses. */
  code: { fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }) },
});

/** How an app registers the screen once and then opens it, as written in the app's navigator. */
const REGISTER = [
  '<Stack.Screen name="Result" component={ResultScreen} />',
  '',
  "navigation.navigate('Result', {",
  "  state: 'rott-happy',",
  "  title: 'Payment sent',",
  "  description: 'Jonas received $40.00.',",
  "  actions: [{title: 'Done', action: goHome}],",
  '});',
].join('\n');

export const resultPage: ComponentPage<ResultState> = {
  name: 'Result',
  category: 'Feedback',
  docs: 'result',
  summary: 'The last screen of a flow: what happened and what to do now.',
  keywords: ['success', 'error'],
  tile: {
    span: 1,
    tone: 'primary',
    // ResultScreen is a whole route screen, with a status bar and a safe area of its own; a tile
    // shows a small one drawn from the same parts: the dog, a title and the button.
    render: () => (
      <Item
        flex={0}
        width={72}
        height={104}
        borderRadius={10}
        backgroundColor="grey-800"
        alignItemsCenter
        justifyContentSpaceBetween
        paddingVertical={8}
        paddingHorizontal={8}
      >
        <Image name="rott-happy" width={44} height={44} resizeMode="contain" />
        <Item
          flex={0}
          width={40}
          height={6}
          borderRadius={3}
          backgroundColor="white"
        />
        <Item
          flex={0}
          width={56}
          height={14}
          borderRadius={7}
          backgroundColor="primary"
        />
      </Item>
    ),
  },
  initial: { state: 'rott-happy' },
  controls: [
    {
      label: 'state',
      key: 'state',
      values: ['rott-happy', 'rott-sad', 'rott-curious'],
    },
  ],
  // The library's own screen, in a frame the size of a small phone. It brings its header, its
  // content and its buttons; the frame only gives it a size.
  preview: state => (
    <Item
      testID="result-preview-frame"
      flex={0}
      width="100%"
      height={480}
      borderRadius={24}
      overflowHidden
    >
      <ResultScreen route={{ params: paramsOf(state) }} />
    </Item>
  ),
  code: codeOf,
  setup: 'declare function done(): void;',
  examples: [
    {
      title: 'Register the screen once',
      render: () => (
        <Item flex={0} gap={12}>
          <Label flex={0} variant="grey-900" fontSize={15}>
            Add it to your navigator once, then open it with the texts of each
            result. This app ends its flows on a screen of its own, so the
            registration is shown here as code.
          </Label>
          {/*
           * Code as text, without the page's code block: that block's copy button and text are
           * the page's own, and the page has one of each.
           */}
          <Item
            flex={0}
            backgroundColor="grey-900"
            borderRadius={16}
            paddingHorizontal={14}
            paddingVertical={14}
          >
            <Label
              flex={0}
              variant="grey-100"
              fontSize={13}
              selectable
              style={styles.code}
            >
              {REGISTER}
            </Label>
          </Item>
        </Item>
      ),
    },
  ],
};
