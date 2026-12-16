import {colorFromVariant} from '../colorFromVariant'
import {commonUiStyleProperties} from '../commonUiStyleProperties'

describe('commonUiStyleProperties -> border', () => {
  it('applies borderWidth and resolves a theme color name in borderColor', () => {
    expect(commonUiStyleProperties({borderWidth: 2, borderColor: 'primary'})).toMatchObject({
      borderWidth: 2,
      borderColor: colorFromVariant('primary'),
    })
  })

  it('keeps a literal borderColor', () => {
    expect(commonUiStyleProperties({borderColor: '#747775'})).toMatchObject({
      borderColor: '#747775',
    })
  })

  it('adds no border keys when no border props are given', () => {
    const styles = commonUiStyleProperties({})

    expect(styles).not.toHaveProperty('borderWidth')
    expect(styles).not.toHaveProperty('borderColor')
  })
})

describe('commonUiStyleProperties -> percentage dimensions', () => {
  const keys = ['width', 'height', 'minWidth', 'maxWidth', 'minHeight', 'maxHeight'] as const

  it.each(keys)('passes a percentage %s through unscaled', (key) => {
    expect(commonUiStyleProperties({[key]: '50%'})).toHaveProperty(key, '50%')
    expect(commonUiStyleProperties({[key]: '33.3%'})).toHaveProperty(key, '33.3%')
    expect(commonUiStyleProperties({[key]: '100%'})).toHaveProperty(key, '100%')
  })

  it.each(keys)('ignores a %s string that is not a percentage', (key) => {
    for (const value of ['full', '100', '10px', '%', '50 %', '5%%', '-5%', '']) {
      expect(commonUiStyleProperties({[key]: value})).not.toHaveProperty(key)
    }
  })

  it('still falls back to size when width is not a percentage', () => {
    expect(commonUiStyleProperties({width: 'full', size: 'md'})).toHaveProperty('width', '50%')
    expect(commonUiStyleProperties({width: '100', size: 'lg'})).toHaveProperty('width', '75%')
  })

  it('lets a percentage width win over size', () => {
    expect(commonUiStyleProperties({width: '40%', size: 'md'})).toHaveProperty('width', '40%')
  })

  it('keeps scaling numbers', () => {
    const scaled = commonUiStyleProperties({width: 100, minWidth: 10, maxWidth: 200})
    const unscaledValues = [scaled.width, scaled.minWidth, scaled.maxWidth]

    expect(unscaledValues.every((value) => typeof value === 'number')).toBe(true)
    expect(scaled.width).toBe(commonUiStyleProperties({width: 100}).width)
  })

  it('still sets maxHeight from a numeric height', () => {
    const styles = commonUiStyleProperties({height: 100})

    expect(typeof styles.height).toBe('number')
    expect(styles.maxHeight).toBe(styles.height)
  })

  it('does not set maxHeight from a percentage height', () => {
    const styles = commonUiStyleProperties({height: '50%'})

    expect(styles.height).toBe('50%')
    expect(styles).not.toHaveProperty('maxHeight')
  })

  it('gives a percentage maxHeight next to a numeric height', () => {
    const styles = commonUiStyleProperties({height: 100, maxHeight: '60%'})

    expect(typeof styles.height).toBe('number')
    expect(styles.maxHeight).toBe('60%')
  })

  it('keeps a numeric maxHeight next to a percentage height', () => {
    const styles = commonUiStyleProperties({height: '50%', maxHeight: 100})

    expect(styles.height).toBe('50%')
    expect(styles.maxHeight).toBe(commonUiStyleProperties({maxHeight: 100}).maxHeight)
    expect(typeof styles.maxHeight).toBe('number')
  })

  it('never produces NaN for an ignored maxHeight string next to a numeric height', () => {
    const styles = commonUiStyleProperties({height: 100, maxHeight: 'full'})

    expect(styles.maxHeight).toBe(styles.height)
  })
})
