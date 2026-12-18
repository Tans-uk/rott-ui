/**
 * A stand-in for the date picker's native Android modules: each open records its options and
 * returns a promise the test settles (or fails, as a dialog without an activity does), as the
 * system dialog would.
 */
export const nativeModule = (kind: 'date' | 'time') => ({
  __esModule: true,
  default: {
    open: jest.fn(
      (options: Record<string, unknown>) =>
        new Promise((resolve, reject) => {
          const calls = (globalThis as any).__dateInputNativeCalls
          calls[kind].push({options, settle: resolve, fail: reject})
        })
    ),
    dismiss: jest.fn(() => Promise.resolve(true)),
  },
})
