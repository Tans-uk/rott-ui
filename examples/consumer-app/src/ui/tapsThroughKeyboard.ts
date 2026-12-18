import type { ContentScrollViewProps } from '@tansuk/rott-ui';

/**
 * For the scroll view of a `Content` that holds a text field: while the keyboard is up, a tap on a
 * button, a tile or a chip reaches it at once, and a tap on nothing that answers closes the
 * keyboard. React Native's default, which the library's `Content` keeps, spends the first tap on
 * closing the keyboard. A scroll view inside this one keeps its own setting; the library's
 * scrolling `ChipGroup` already lets taps through.
 */
export const tapsThroughKeyboard: ContentScrollViewProps = {
  keyboardShouldPersistTaps: 'handled',
};
