/**
 * The modal config section: always fully populated, rott.config merges per field.
 */
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})

describe('theme modal', () => {
  it('defaults when rott.config has no modal section', () => {
    jest.isolateModules(() => {
      jest.doMock('rott.config', () => ({config: {}}), {virtual: true})
      const {theme} = require('../theme')

      expect(theme.modal).toEqual({sheetRadius: 24, handleVariant: 'strip'})
    })
  })

  it('merges a partial rott.config modal per field', () => {
    jest.isolateModules(() => {
      jest.doMock('rott.config', () => ({config: {modal: {sheetRadius: 16}}}), {virtual: true})
      const {theme} = require('../theme')

      expect(theme.modal).toEqual({sheetRadius: 16, handleVariant: 'strip'})
    })
  })
})
