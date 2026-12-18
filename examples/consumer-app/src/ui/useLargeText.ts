import { useWindowDimensions } from 'react-native';

/**
 * The system text size, as a multiple of the default, above which two controls side by side no
 * longer fit their words: a button's label would be cut (the library's Button keeps it to one
 * line), and a coat's name would break. iOS reaches it at its second size above
 * the default (1.24), Android at "Largest" (1.3).
 */
export const LARGE_TEXT = 1.2;

/**
 * How far display titles (28 points and more: the app names on Apps, the dog's line, the titles of
 * screens and steps, the balance) grow with the system text. Further, a single word would break on
 * a 375 point wide phone: "Account" on Apps, 197 points at 52 points, has 275 points of room and
 * fits up to 1.36 times (measured with the display font's own widths). Body text grows without a
 * limit.
 */
export const DISPLAY_TEXT_LIMIT = 1.35;

/**
 * The smallest a component's name may get to stay on one line (`adjustsFontSizeToFit`), as a share
 * of its size: a name is one word and is never broken. Half leaves room for the longest,
 * ImageBackground, on a narrow phone with large text; a name that fits keeps its size.
 */
export const NAME_MIN_SCALE = 0.5;

/**
 * Whether the person reads with large text, so that things set side by side go one under the
 * other. It follows the setting while the app runs.
 */
export function useLargeText(): boolean {
  return useWindowDimensions().fontScale > LARGE_TEXT;
}

/**
 * The width of a small button: 114 points (`sm`), or the full width with large text, where its
 * word would be cut at 114 (the library keeps a button's label to one line).
 */
export function useSmallButtonWidth(): 'sm' | 'full' {
  return useLargeText() ? 'full' : 'sm';
}
