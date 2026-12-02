import {resolveSheetOptions} from '../utils/resolveSheetOptions'

describe('resolveSheetOptions', () => {
  it('resolves the defaults', () => {
    expect(resolveSheetOptions({})).toEqual({
      radius: 24,
      handleVariant: 'strip',
      handle: 'none',
      draggable: false,
    })
  })

  it('resolves the radius: prop, then config, then default', () => {
    expect(resolveSheetOptions({sheetRadius: 0}).radius).toBe(0)
    expect(resolveSheetOptions({}, {sheetRadius: 16}).radius).toBe(16)
    expect(resolveSheetOptions({sheetRadius: 20}, {sheetRadius: 16}).radius).toBe(20)
  })

  it('forces a square, handle-less, fixed sheet when fullScreen', () => {
    expect(
      resolveSheetOptions({
        fullScreen: true,
        sheetRadius: 30,
        showHandle: true,
        slideToClose: true,
      })
    ).toMatchObject({radius: 0, handle: 'none', draggable: false})
  })

  it('follows the handle visibility matrix', () => {
    expect(resolveSheetOptions({slideToClose: true})).toMatchObject({
      handle: 'visible',
      draggable: true,
    })
    expect(resolveSheetOptions({showHandle: true})).toMatchObject({
      handle: 'visible',
      draggable: false,
    })
    expect(resolveSheetOptions({slideToClose: true, showHandle: false})).toMatchObject({
      handle: 'invisible',
      draggable: true,
    })
    expect(resolveSheetOptions({showHandle: false})).toMatchObject({
      handle: 'none',
      draggable: false,
    })
  })

  it('resolves the handle variant: prop, then config, then default', () => {
    expect(resolveSheetOptions({}, {handleVariant: 'pill'}).handleVariant).toBe('pill')
    expect(
      resolveSheetOptions({handleVariant: 'strip'}, {handleVariant: 'pill'}).handleVariant
    ).toBe('strip')
  })
})
