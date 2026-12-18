import React, { useState } from 'react';

import {
  Button,
  Item,
  Label,
  themeConfig,
  TimerComponent,
  useTimer,
} from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

interface TimerState {
  from: 30 | 90 | 180;
}

/** From this many seconds left the time turns rust. */
const LOW = 10;

/**
 * `TimerComponent` takes a literal colour, not a theme name, so the colour is read from the theme
 * while it renders, and follows the coat.
 */
const colorOf = (time: number) =>
  time > LOW ? themeConfig.colors['grey-900'] : themeConfig.colors.primary;

/**
 * The library's hook and component, on a white card. Nothing runs until Start is pressed, and the
 * hook stops counting when the page is left. A countdown is content, not decoration: it counts
 * with reduced motion too.
 */
function TimerPreview({ from }: TimerState) {
  const { time, start, stop, restart } = useTimer(from);

  return (
    <Item
      flex={0}
      width="100%"
      backgroundColor="white"
      borderRadius={20}
      paddingHorizontal={16}
      paddingVertical={16}
      gap={12}
      alignItemsCenter
    >
      <TimerComponent flex={0} time={time} color={colorOf(time)} />
      <Item flex={0} row width="100%" gap={8}>
        <Button variant="primary" size={{ height: 'md' }} onPress={start}>
          Start
        </Button>
        <Button
          variant="primary-outline"
          size={{ height: 'md' }}
          onPress={stop}
        >
          Pause
        </Button>
        <Button
          variant="primary-outline"
          size={{ height: 'md' }}
          onPress={restart}
        >
          Restart
        </Button>
      </Item>
    </Item>
  );
}

const codeOf = ({ from }: TimerState) =>
  [
    `const {time, start, stop, restart} = useTimer(${from});`,
    'const colors = themeConfig.colors;',
    '',
    'return (',
    '  <Item',
    '    flex={0}',
    '    width="100%"',
    '    backgroundColor="white"',
    '    borderRadius={20}',
    '    paddingHorizontal={16}',
    '    paddingVertical={16}',
    '    gap={12}',
    '    alignItemsCenter',
    '  >',
    '    <TimerComponent',
    '      flex={0}',
    '      time={time}',
    `      color={time > ${LOW} ? colors['grey-900'] : colors.primary}`,
    '    />',
    '    <Item flex={0} row width="100%" gap={8}>',
    '      <Button variant="primary" size={{height: \'md\'}} onPress={start}>',
    '        Start',
    '      </Button>',
    '      <Button',
    '        variant="primary-outline"',
    "        size={{height: 'md'}}",
    '        onPress={stop}',
    '      >',
    '        Pause',
    '      </Button>',
    '      <Button',
    '        variant="primary-outline"',
    "        size={{height: 'md'}}",
    '        onPress={restart}',
    '      >',
    '        Restart',
    '      </Button>',
    '    </Item>',
    '  </Item>',
    ');',
  ].join('\n');

/** Seconds until a new code can be asked for, in the example. */
const WAIT = 60;

const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;

/** The time as a screen reader says it: "1 minute 5 seconds", "40 seconds". */
const spoken = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const rest = count(seconds % 60, 'second');

  return minutes > 0 ? `${count(minutes, 'minute')} ${rest}` : rest;
};

/**
 * A code is sent when asked for; a new one can be asked for once the timer has run out. The timer
 * starts when the first code is sent.
 */
function ResendCode() {
  const { time, start, restart, finished } = useTimer(WAIT);
  const [sent, setSent] = useState(false);

  if (!sent) {
    return (
      <Button
        variant="primary-outline"
        size={{ width: 'full', height: 'md' }}
        onPress={() => {
          setSent(true);
          start();
        }}
      >
        Send me a code
      </Button>
    );
  }

  return finished ? (
    <Button
      variant="primary-outline"
      size={{ width: 'full', height: 'md' }}
      onPress={restart}
    >
      Send a new code
    </Button>
  ) : (
    <Item
      flex={0}
      row
      minHeight={44}
      alignItemsCenter
      justifyContentSpaceBetween
      accessible
      accessibilityLabel={`New code in ${spoken(time)}`}
    >
      <Label flex={0} variant="grey-900" fontSize={15}>
        New code in
      </Label>
      <TimerComponent flex={0} time={time} color={colorOf(time)} />
    </Item>
  );
}

export const timerPage: ComponentPage<TimerState> = {
  name: 'Timer',
  category: 'Feedback',
  docs: 'timer',
  summary:
    'Counts down for codes and time limits. useTimer runs it, the component shows it.',
  keywords: ['countdown', 'useTimer'],
  tile: {
    span: 1,
    tone: 'grey-100',
    render: () => <TimerComponent flex={0} time={42} />,
  },
  initial: { from: 90 },
  controls: [
    {
      label: 'useTimer from',
      key: 'from',
      values: [30, 90, 180],
    },
  ],
  // A new starting time is a new timer: the hook takes its time once, when it mounts.
  preview: state => <TimerPreview key={state.from} {...state} />,
  code: codeOf,
  examples: [{ title: 'Resend a code', render: () => <ResendCode /> }],
};
