import type { InputLabelProps } from '@tansuk/rott-ui';

/**
 * A field's label as the canvas writes it: `grey-900`, not in upper case, flush with the field.
 * The library's default label is upper case and `grey-200`, which the spec keeps for lines and
 * placeholders.
 */
export const fieldLabel = (text: string): InputLabelProps => ({
  text,
  uppercase: false,
  variant: 'grey-900',
  inset: 'border',
  gap: 6,
});
