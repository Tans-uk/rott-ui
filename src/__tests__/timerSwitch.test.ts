/**
 * Going from Jest's fake timers back to real ones in one file, with a Container on screen. React
 * Native's StatusBar keeps its last setImmediate handle and clears it on the next update. On Node 20
 * the real clearImmediate miscounts a handle that the fake clock made, and no setImmediate callback
 * runs any more: the rest of the run hangs, so this must fail without letting that happen. The
 * handle says it was cleared already, which stops the real clearImmediate before it counts.
 */
it('keeps a handle of the fake clock away from the real clearImmediate', () => {
  jest.useFakeTimers()
  const kept = setImmediate(() => {})
  jest.useRealTimers()

  let reached = false
  Object.defineProperty(kept, '_destroyed', {
    get: () => {
      reached = true

      return true
    },
  })
  clearImmediate(kept)

  expect(reached).toBe(false)
})

it('still clears a real immediate before it runs', async () => {
  const cleared = jest.fn()
  clearImmediate(setImmediate(cleared))
  await new Promise<void>((resolve) => setImmediate(resolve))

  expect(cleared).not.toHaveBeenCalled()
})
