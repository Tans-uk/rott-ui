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
    expect(root.PhoneInput).toBeDefined()
  })

  it('exposes useSafeArea but not its internal variant for components outside a provider', () => {
    const root = require('../index')

    expect(root).not.toHaveProperty('useOptionalSafeArea')
    expect(typeof root.useSafeArea).toBe('function')
  })
})
