import type {FontRole, FontWeight} from '../models'

export const fontFamilyNormalizer = (weight: FontWeight = 500): FontRole => {
  switch (weight) {
    case 100:
    case 200:
    case 300:
      return 'light'
    case 400:
      return 'regular'
    case 500:
      return 'medium'
    case 600:
    case 'normal':
      return 'semiBold'
    case 700:
    case 'bold':
      return 'bold'
    case 800:
    case 900:
      return 'extraBold'
    default:
      return 'semiBold'
  }
}
