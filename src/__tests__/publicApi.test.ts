describe('package root exports', () => {
  it('does not leak tone internals and exposes the public tone API', () => {
    const root = require('../index')

    expect(root).not.toHaveProperty('userTones')
    expect(root).not.toHaveProperty('toneFallbacks')
    expect(root).not.toHaveProperty('isColorLiteral')
    expect(typeof root.resolveTone).toBe('function')
    expect(root.Badge).toBeDefined()
  })

  it('does not expose the phone number helpers of PhoneInput', () => {
    const root = require('../index')

    expect(root).not.toHaveProperty('phoneDigits')
    expect(root).not.toHaveProperty('nextPhoneDigits')
    expect(root).not.toHaveProperty('PhoneInputField')
    expect(root).not.toHaveProperty('pickPhoneNumber')
    expect(root.PhoneInput).toBeDefined()
  })

  it('does not expose how the masked fields work', () => {
    const root = require('../index')

    expect(root).not.toHaveProperty('MaskedField')
    expect(root).not.toHaveProperty('formatWithMask')
    expect(root.IbanInput).toBeDefined()
  })

  it('exposes useSafeArea but not its internal variant for components outside a provider', () => {
    const root = require('../index')

    expect(root).not.toHaveProperty('useOptionalSafeArea')
    expect(typeof root.useSafeArea).toBe('function')
  })

  it('exposes TwoPane but not how it lays its panes out', () => {
    const root = require('../index')

    expect(typeof root.TwoPane).toBe('function')
    expect(root).not.toHaveProperty('paneArrangement')
    expect(root).not.toHaveProperty('paneSplit')
    expect(root).not.toHaveProperty('SideBarContext')
  })

  it('exposes SystemBars but not how it works', () => {
    const root = require('../index')

    expect(typeof root.SystemBars).toBe('function')
    expect(root).not.toHaveProperty('useNavigationBarStyle')
    expect(root).not.toHaveProperty('warnWithoutEdgeToEdge')
  })
})
