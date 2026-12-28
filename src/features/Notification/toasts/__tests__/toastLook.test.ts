import {themeConfig} from '../../../../providers'
import {toastLook} from '../toastLook'

// The setup's providers mock holds a second copy of themeConfig; this file swaps the palette, and
// that has to reach the function under test.
jest.unmock('../../../../providers')

const info = {color: 'rgba(77, 175, 234, 1)', icon: 'information-circle'}
const kinds = [
  ['success', {color: 'rgba(92, 201, 138, 1)', icon: 'check-fill'}],
  ['danger', {color: 'rgba(209, 94, 83, 1)', icon: 'information-circle'}],
  ['warning', {color: 'rgba(255, 173, 50, 1)', icon: 'information-circle'}],
  ['info', info],
] as const

describe('toastLook', () => {
  const palette = themeConfig.colors
  const usePalette = (colors: Record<string, string>) => {
    themeConfig.colors = colors as typeof palette
  }

  afterEach(() => {
    themeConfig.colors = palette
  })

  it.each(kinds)('%s has its default colour and its icon', (variant, look) => {
    expect(toastLook(variant)).toEqual(look)
  })

  it.each(kinds)('%s has the default colour when the palette of the app lacks it', (kind, look) => {
    usePalette({primary: 'red'})

    expect(toastLook(kind)).toEqual(look)
  })

  it.each(kinds)('%s has the colour that the palette of the app names', (kind, {icon}) => {
    usePalette({...palette, [`${kind}-notification`]: '#010203'})

    expect(toastLook(kind)).toEqual({color: '#010203', icon})
  })

  it('takes any other colour of the palette, with the icon of info', () => {
    expect(toastLook('primary')).toEqual({
      color: themeConfig.colors.primary,
      icon: 'information-circle',
    })
  })

  it.each(['nope', undefined, null, 7, 'toString'])('%s looks like info', (variant) => {
    expect(toastLook(variant)).toEqual(info)
  })
})
