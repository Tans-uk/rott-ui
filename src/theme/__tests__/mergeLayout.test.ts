import {mergeLayout} from '../mergeLayout'

describe('mergeLayout', () => {
  it('lets a higher layer win', () => {
    expect(mergeLayout({sideBar: 'auto'}, {sideBar: 'off'})).toEqual({sideBar: 'off'})
  })

  it('does not let an explicit undefined erase a lower layer', () => {
    expect(mergeLayout({sideBar: 'off'}, {sideBar: undefined})).toEqual({sideBar: 'off'})
    expect(mergeLayout({sideBar: 'off'}, undefined)).toEqual({sideBar: 'off'})
  })

  it('merges per field, so setting one keeps the other', () => {
    const base = {sideBar: 'off', barMaxFontSizeMultiplier: 1.5} as const

    expect(mergeLayout(base, {barMaxFontSizeMultiplier: 2})).toEqual({
      sideBar: 'off',
      barMaxFontSizeMultiplier: 2,
    })
    expect(mergeLayout(base, {sideBar: 'auto'})).toEqual({
      sideBar: 'auto',
      barMaxFontSizeMultiplier: 1.5,
    })
  })

  it('takes 0 as a value of barMaxFontSizeMultiplier, but not undefined', () => {
    const base = {barMaxFontSizeMultiplier: 1.3}

    expect(mergeLayout(base, {barMaxFontSizeMultiplier: 0})).toEqual({barMaxFontSizeMultiplier: 0})
    expect(mergeLayout(base, {barMaxFontSizeMultiplier: undefined})).toEqual(base)
  })
})
