import React, { useEffect, useRef, useState, type ReactNode } from 'react';

import { ScrollView, View } from 'react-native';

import { Item } from '@tansuk/rott-ui';

import { useReduceMotion } from './useReduceMotion';

interface SwipeRowProps {
  /** The row as it shows at rest. */
  children: ReactNode;
  /** What a swipe to the left uncovers at the end of the row. */
  action: ReactNode;
  /** How wide the action is, in the library's sizes (as an `Item` width). */
  actionWidth: number;
  /** The row as one sentence for screen readers. */
  label: string;
  /** The words of the action for screen readers, which reach it without a swipe. */
  actionLabel: string;
  /** Called when a screen reader runs the action. */
  onAction(): void;
  /** A change to it closes the row again, for example after the action was pressed. */
  closeKey?: unknown;
  testID?: string;
}

const ACTION = 'action';

/**
 * A row that a swipe to the left slides open to uncover an action, built from React Native's own
 * horizontal scroll view: the library has no swipe, and the app adds no gesture library. The row is
 * as wide as the scroll view and the action sits after it, so the scroll view snaps either to the
 * row or to the action. A screen reader reads the row as one sentence and runs the action from its
 * actions menu, without a swipe.
 */
export function SwipeRow({
  children,
  action,
  actionWidth,
  label,
  actionLabel,
  onAction,
  closeKey,
  testID,
}: SwipeRowProps) {
  const scroll = useRef<ScrollView>(null);
  const [width, setWidth] = useState(0);
  // How far the row scrolls to uncover the action: the action's width as drawn, which the library
  // scales from `actionWidth` to the screen.
  const [opened, setOpened] = useState(actionWidth);
  const reduceMotion = useReduceMotion();

  // The action was pressed: slide the row shut again. Without motion it closes at once.
  useEffect(() => {
    scroll.current?.scrollTo({ x: 0, animated: !reduceMotion });
  }, [closeKey, reduceMotion]);

  return (
    <Item
      testID={testID}
      accessible
      accessibilityLabel={label}
      accessibilityActions={[{ name: ACTION, label: actionLabel }]}
      onAccessibilityAction={event => {
        if (event.nativeEvent.actionName === ACTION) {
          onAction();
        }
      }}
    >
      <ScrollView
        ref={scroll}
        horizontal
        showsHorizontalScrollIndicator={false}
        bounces={false}
        overScrollMode="never"
        snapToOffsets={[0, opened]}
        snapToEnd={false}
        decelerationRate="fast"
        disableIntervalMomentum
        onLayout={event => setWidth(event.nativeEvent.layout.width)}
      >
        {/* As wide as the scroll view, in points as measured: not an Item, which scales widths. */}
        <View style={{ width: width > 0 ? width : undefined }}>{children}</View>
        {/* A row, so that the action is as tall as the row it sits beside. */}
        <Item
          row
          width={actionWidth}
          onLayout={event => setOpened(event.nativeEvent.layout.width)}
        >
          {action}
        </Item>
      </ScrollView>
    </Item>
  );
}
