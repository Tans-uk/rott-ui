import {InputStyles} from '../styles'

describe('InputStyles -> multiline with a percentage maxHeight', () => {
  const style = (maxHeight?: number | string) =>
    InputStyles({multiline: true, rows: 3, maxHeight}).defaultTextInputStyle as any

  it('keeps maxHeight and never produces a NaN minHeight', () => {
    const result = style('50%')

    expect(result.maxHeight).toBe('50%')
    expect(Number.isNaN(result.minHeight)).toBe(false)
    expect(result.minHeight).toBe(style(undefined).minHeight)
  })

  it('still lets a smaller numeric maxHeight cap the minimum', () => {
    expect(style(10).minHeight).toBeLessThanOrEqual(style(10).maxHeight)
  })
})
