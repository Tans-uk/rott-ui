import React, { type ReactNode } from 'react';

import { Item, Label } from '@tansuk/rott-ui';

import { ScreenStatusBar, type Surface } from './ScreenStatusBar';
import { DISPLAY_TEXT_LIMIT } from './useLargeText';

/** The colours a header can take, each with the text colour the spec pairs with it. */
const surfaces = {
  'grey-900': { ink: 'white', shade: 'dark' },
  'grey-800': { ink: 'white', shade: 'dark' },
  primary: { ink: 'white', shade: 'dark' },
  secondary: { ink: 'grey-900', shade: 'light' },
  'grey-100': { ink: 'grey-900', shade: 'light' },
  white: { ink: 'grey-900', shade: 'light' },
} as const satisfies Record<string, { ink: string; shade: Surface }>;

export type HeaderColor = keyof typeof surfaces;

/** The text colour that goes on a header colour. */
export const inkOn = (color: HeaderColor) => surfaces[color].ink;

interface ScreenHeaderProps {
  title: string;
  /** Defaults to `grey-900`, the coat. */
  backgroundColor?: HeaderColor;
  children?: ReactNode;
}

/**
 * The top of a screen: a coloured block with rounded lower corners and a large title, and whatever
 * the screen puts under the title. It sets the status bar icons for its colour, so a screen with
 * this header decides them here and nowhere else. The screen's `Container` gives the strip under
 * the status bar the same colour.
 */
export function ScreenHeader({
  title,
  backgroundColor = 'grey-900',
  children,
}: ScreenHeaderProps) {
  const { ink, shade } = surfaces[backgroundColor];

  return (
    <Item
      flex={0}
      backgroundColor={backgroundColor}
      paddingTop={22}
      paddingHorizontal={20}
      paddingBottom={26}
      borderBottomStartRadius={32}
      borderBottomEndRadius={32}
    >
      {/* Fills the gap the scroll view shows when it is pulled down past the top. */}
      <Item
        absolute
        top={-600}
        left={0}
        right={0}
        height={600}
        backgroundColor={backgroundColor}
      />
      <Label
        flex={0}
        variant={ink}
        fontFamily="display"
        fontSize={44}
        maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
        letterSpacing={-1.5}
        accessibilityRole="header"
      >
        {title}
      </Label>
      {children}
      <ScreenStatusBar over={shade} />
    </Item>
  );
}
