import {resetWarnUnnamed, warnUnnamed} from '../warnUnnamed'

describe('warnUnnamed', () => {
  let warn: jest.SpyInstance

  beforeEach(() => {
    resetWarnUnnamed()
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    warn.mockRestore()
    ;(global as any).__DEV__ = true
  })

  it('names the library and the component', () => {
    warnUnnamed('Header', 'rightIcon has no accessibilityLabel.')

    expect(warn.mock.calls).toEqual([['[rott-ui] Header: rightIcon has no accessibilityLabel.']])
  })

  it('logs the same text once', () => {
    warnUnnamed('Header', 'rightIcon has no accessibilityLabel.')
    warnUnnamed('Header', 'rightIcon has no accessibilityLabel.')

    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('logs another message, and the same message of another component', () => {
    warnUnnamed('Header', 'rightIcon has no accessibilityLabel.')
    warnUnnamed('Header', 'leftIcon has no accessibilityLabel.')
    warnUnnamed('CommonItem', 'rightIcon has no accessibilityLabel.')

    expect(warn).toHaveBeenCalledTimes(3)
  })

  it('logs nothing outside __DEV__, and does not count that as logged', () => {
    ;(global as any).__DEV__ = false
    warnUnnamed('Header', 'rightIcon has no accessibilityLabel.')
    expect(warn).not.toHaveBeenCalled()
    ;(global as any).__DEV__ = true
    warnUnnamed('Header', 'rightIcon has no accessibilityLabel.')
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('logs again after a reset', () => {
    warnUnnamed('Header', 'rightIcon has no accessibilityLabel.')
    resetWarnUnnamed()
    warnUnnamed('Header', 'rightIcon has no accessibilityLabel.')

    expect(warn).toHaveBeenCalledTimes(2)
  })
})
