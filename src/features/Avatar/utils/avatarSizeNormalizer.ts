import type {Size} from '../../../models'

/** Maps an avatar size preset to its raw diameter; a number is used as given. */
export const avatarSizeNormalizer = (avatarSize?: Size | number): number => {
  if (typeof avatarSize === 'number') return avatarSize

  switch (avatarSize) {
    case 'xs':
      return 24
    case 'sm':
      return 32
    case 'lg':
      return 64
    case 'xl':
      return 88
    case 'xxl':
    case 'full':
      return 120
    case 'md':
    default:
      return 44
  }
}
