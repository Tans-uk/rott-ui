/** A font role. `fontFamilies` in the theme config maps each role to a font. */
export type FontRole =
  | 'light'
  | 'regular'
  | 'medium'
  | 'semiBold'
  | 'bold'
  | 'extraBold'
  | 'display'

/** A role, or any other font name, which is used as it is. */
export type FontFamily = FontRole | (string & {})
