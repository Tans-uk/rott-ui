/**
 * Tones in the theme: built-ins are always present; rott.config tones merge per slot.
 */
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})

describe('theme tones', () => {
  it('keeps all built-in tones with no tones in rott.config', () => {
    jest.isolateModules(() => {
      jest.doMock('rott.config', () => ({config: {}}), {virtual: true})
      const {theme} = require('../theme')

      expect(theme.tones.success).toEqual({
        background: 'success-100',
        foreground: 'success-800',
        solidBackground: 'success-700',
        solidForeground: 'white',
      })
      expect(theme.tones.neutral.background).toBe('grey-100')
      expect(Object.keys(theme.tones).sort()).toEqual([
        'danger',
        'info',
        'neutral',
        'primary',
        'success',
        'warning',
      ])
    })
  })

  it('merges a rott.config tone per slot', () => {
    jest.isolateModules(() => {
      jest.doMock(
        'rott.config',
        () => ({config: {tones: {danger: {solidBackground: 'danger-800'}}}}),
        {
          virtual: true,
        }
      )
      const {theme} = require('../theme')

      expect(theme.tones.danger.solidBackground).toBe('danger-800')
      expect(theme.tones.danger.background).toBe('danger-100')
    })
  })

  it('adds a custom tone', () => {
    jest.isolateModules(() => {
      jest.doMock('rott.config', () => ({config: {tones: {vip: {background: '#FFF7D6'}}}}), {
        virtual: true,
      })
      const {theme} = require('../theme')

      expect(theme.tones.vip.background).toBe('#FFF7D6')
    })
  })
})
