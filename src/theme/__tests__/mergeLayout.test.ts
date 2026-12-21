import {mergeLayout} from '../mergeLayout'

describe('mergeLayout', () => {
  it('lets a higher layer win', () => {
    expect(mergeLayout({sideBar: 'auto'}, {sideBar: 'off'})).toEqual({sideBar: 'off'})
  })

  it('does not let an explicit undefined erase a lower layer', () => {
    expect(mergeLayout({sideBar: 'off'}, {sideBar: undefined})).toEqual({sideBar: 'off'})
    expect(mergeLayout({sideBar: 'off'}, undefined)).toEqual({sideBar: 'off'})
  })
})
