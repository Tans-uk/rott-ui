import React, { type PropsWithChildren } from 'react';

import { Item } from '@tansuk/rott-ui';

interface SpokenRowProps extends PropsWithChildren {
  /** The whole row as one sentence. */
  label: string;
  /** Makes the row one button for screen readers; a tap still reaches the row itself. */
  onActivate?: () => void;
  testID?: string;
}

const activate = [{ name: 'activate' }];

/**
 * A row that a screen reader reads as one sentence, and, given `onActivate`, uses as one button.
 * The library's `CommonItem` takes no accessibility props, and its icons are controls of their
 * own, so the row is wrapped: this view is the one element, and what is inside it is hidden from
 * screen readers (iOS hides it under an accessible view; Android needs it said).
 */
export function SpokenRow({ label, onActivate, testID, children }: SpokenRowProps) {
  return (
    <Item
      flex={0}
      testID={testID}
      accessible
      accessibilityLabel={label}
      accessibilityRole={onActivate ? 'button' : undefined}
      accessibilityActions={onActivate ? activate : undefined}
      onAccessibilityAction={
        onActivate
          ? event => {
              if (event.nativeEvent.actionName === 'activate') {
                onActivate();
              }
            }
          : undefined
      }
    >
      <Item flex={0} importantForAccessibility="no-hide-descendants">
        {children}
      </Item>
    </Item>
  );
}
