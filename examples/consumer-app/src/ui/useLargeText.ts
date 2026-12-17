import { useWindowDimensions } from 'react-native';

/**
 * The system text size, as a multiple of the default, above which two controls side by side no
 * longer fit their words: a button's label would be cut (the library's Button keeps it to one
 * line, Button.tsx:150), and a coat's name would break. iOS reaches it at its second size above
 * the default (1.24), Android at "Largest" (1.3).
 */
export const LARGE_TEXT = 1.2;

/**
 * Whether the person reads with large text, so that things set side by side go one under the
 * other. It follows the setting while the app runs.
 */
export function useLargeText(): boolean {
  return useWindowDimensions().fontScale > LARGE_TEXT;
}

/**
 * The width of a small button: 114 points (`sm`), or the full width with large text, where its
 * word would be cut at 114 (the library keeps a button's label to one line, Button.tsx:150).
 */
export function useSmallButtonWidth(): 'sm' | 'full' {
  return useLargeText() ? 'full' : 'sm';
}
