/** The layout config section: always populated, rott.config merges per field. */
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})

describe('theme layout', () => {
  it('defaults when rott.config has no layout section', () => {
    jest.isolateModules(() => {
      jest.doMock('rott.config', () => ({config: {}}), {virtual: true})
      const {theme} = require('../theme')

      expect(theme.layout).toEqual({sideBar: 'auto', barMaxFontSizeMultiplier: 1.3})
    })
  })

  it('takes the rott.config value', () => {
    jest.isolateModules(() => {
      jest.doMock('rott.config', () => ({config: {layout: {sideBar: 'off'}}}), {virtual: true})
      const {theme} = require('../theme')

      expect(theme.layout).toEqual({sideBar: 'off', barMaxFontSizeMultiplier: 1.3})
    })
  })

  it('keeps the default for an empty section', () => {
    jest.isolateModules(() => {
      jest.doMock('rott.config', () => ({config: {layout: {}}}), {virtual: true})
      const {theme} = require('../theme')

      expect(theme.layout).toEqual({sideBar: 'auto', barMaxFontSizeMultiplier: 1.3})
    })
  })
})
