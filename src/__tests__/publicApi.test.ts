describe('package root exports', () => {
  it('does not leak tone internals and exposes the public tone API', () => {
    const root = require('../index')

    expect(root).not.toHaveProperty('userTones')
    expect(root).not.toHaveProperty('toneFallbacks')
    expect(root).not.toHaveProperty('isColorLiteral')
    expect(typeof root.resolveTone).toBe('function')
    expect(root.Badge).toBeDefined()
  })
})
