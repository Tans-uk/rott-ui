import {mergeReferenceDevice} from '../mergeReferenceDevice'

const base = {width: 390, height: 844}

describe('mergeReferenceDevice', () => {
  it('lets a higher layer win per field', () => {
    expect(mergeReferenceDevice(base, {width: 400})).toEqual({width: 400, height: 844})
  })

  it('ignores undefined and invalid override values', () => {
    expect(mergeReferenceDevice(base, {width: undefined, height: 0})).toEqual(base)
    expect(mergeReferenceDevice(base, {width: NaN, height: -1})).toEqual(base)
    expect(mergeReferenceDevice(base, {width: Infinity})).toEqual(base)
  })

  it('falls back to the default for an invalid base field', () => {
    expect(mergeReferenceDevice({width: 0, height: 900}, undefined)).toEqual({
      width: 390,
      height: 900,
    })
  })
})
