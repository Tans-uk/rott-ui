import {mergeModal} from '../mergeModal'

describe('mergeModal', () => {
  it('lets a higher layer win per field', () => {
    expect(mergeModal({sheetRadius: 24, handleVariant: 'strip'}, {sheetRadius: 16})).toEqual({
      sheetRadius: 16,
      handleVariant: 'strip',
    })
  })

  it('does not let an explicit undefined erase a lower layer', () => {
    expect(mergeModal({sheetRadius: 24, handleVariant: 'pill'}, {sheetRadius: undefined})).toEqual({
      sheetRadius: 24,
      handleVariant: 'pill',
    })
  })
})
