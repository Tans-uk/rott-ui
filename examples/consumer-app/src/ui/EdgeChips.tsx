import React from 'react';

import {
  ChipGroup,
  Item,
  type ChipGroupProps,
  type ChipValue,
} from '@tansuk/rott-ui';

/** The side space of a screen's content, which the chips reach past. */
const SIDE = 16;

/**
 * A scrolling row of chips inside content that keeps `SIDE` points from the screen's edges: the
 * row reaches both edges, so chips scroll out to them, and the first and last chip still line up
 * with the content. The content around it must not be inside a scroll view's own padding, which
 * would cut the row (`Content` puts its padding on the view around its scroll view).
 *
 * The library takes `contentPaddingHorizontal` as it is, while `marginHorizontal` is scaled to the
 * screen width; on a screen other than 390 points wide the two differ by a point or so.
 */
export function EdgeChips<T extends ChipValue>(props: ChipGroupProps<T>) {
  return (
    <Item flex={0} marginHorizontal={-SIDE}>
      <ChipGroup contentPaddingHorizontal={SIDE} {...props} />
    </Item>
  );
}
