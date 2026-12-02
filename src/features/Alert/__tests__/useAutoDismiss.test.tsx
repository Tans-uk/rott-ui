import {AccessibilityInfo} from 'react-native'

import {act} from '../../../__tests__/utils/testUtils'
import {useAutoDismiss} from '../hooks'

import {renderHookAsync} from '@testing-library/react-native'

type ScreenReaderListener = (enabled: boolean) => void

let listeners: ScreenReaderListener[] = []

/** Lets pending promise callbacks (the screen-reader check) run inside act. */
const flushPromises = async () => {
  await act(async () => {
    await Promise.resolve()
  })
}

const advance = async (ms: number) => {
  await act(async () => {
    jest.advanceTimersByTime(ms)
  })
}

const emitScreenReader = async (enabled: boolean) => {
  await act(async () => {
    listeners.forEach((listener) => listener(enabled))
  })
}

const mockScreenReader = (initial: Promise<boolean>) => {
  // restoreAllMocks does not reset the spies' calls, so start every test from empty ones.
  jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockReturnValue(initial).mockClear()
  jest
    .spyOn(AccessibilityInfo, 'addEventListener')
    .mockClear()
    .mockImplementation((_event: string, listener: unknown) => {
      listeners.push(listener as ScreenReaderListener)

      return {
        remove: () => {
          listeners = listeners.filter((item) => item !== listener)
        },
      } as ReturnType<typeof AccessibilityInfo.addEventListener>
    })
}

type HookProps = {ms: number | undefined; onClose: (() => void) | undefined}

const renderAutoDismiss = (initialProps: HookProps) =>
  renderHookAsync(({ms, onClose}: HookProps) => useAutoDismiss(ms, onClose), {initialProps})

describe('useAutoDismiss', () => {
  beforeEach(() => {
    listeners = []
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('calls onClose once at autoDismissMs when the screen reader is off', async () => {
    mockScreenReader(Promise.resolve(false))
    const onClose = jest.fn()
    await renderAutoDismiss({ms: 3000, onClose})
    await flushPromises()

    await advance(2999)
    expect(onClose).not.toHaveBeenCalled()

    await advance(1)
    expect(onClose).toHaveBeenCalledTimes(1)

    await advance(10000)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not start before the screen-reader check resolves', async () => {
    mockScreenReader(new Promise<boolean>(() => undefined))
    const onClose = jest.fn()
    await renderAutoDismiss({ms: 3000, onClose})
    await flushPromises()

    await advance(10000)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('treats a failed screen-reader check as off', async () => {
    mockScreenReader(Promise.reject(new Error('unavailable')))
    const onClose = jest.fn()
    await renderAutoDismiss({ms: 3000, onClose})
    await flushPromises()
    await flushPromises()

    await advance(3000)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('waits while the screen reader is on and starts a full timer when it turns off', async () => {
    mockScreenReader(Promise.resolve(true))
    const onClose = jest.fn()
    await renderAutoDismiss({ms: 3000, onClose})
    await flushPromises()

    await advance(10000)
    expect(onClose).not.toHaveBeenCalled()

    await emitScreenReader(false)
    await advance(2999)
    expect(onClose).not.toHaveBeenCalled()

    await advance(1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('keeps a change event that arrives before the first check answers', async () => {
    let resolveCheck: (enabled: boolean) => void = () => undefined
    mockScreenReader(
      new Promise<boolean>((resolve) => {
        resolveCheck = resolve
      })
    )
    const onClose = jest.fn()
    await renderAutoDismiss({ms: 3000, onClose})

    await emitScreenReader(false)
    await act(async () => {
      resolveCheck(true)
    })
    await advance(3000)

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('cancels the timer when the screen reader turns on mid-timer', async () => {
    mockScreenReader(Promise.resolve(false))
    const onClose = jest.fn()
    await renderAutoDismiss({ms: 3000, onClose})
    await flushPromises()

    await advance(1000)
    await emitScreenReader(true)
    await advance(5000)
    expect(onClose).not.toHaveBeenCalled()
  })

  it.each([0, -1, NaN, Infinity])('never calls onClose for autoDismissMs %p', async (ms) => {
    mockScreenReader(Promise.resolve(false))
    const onClose = jest.fn()
    await renderAutoDismiss({ms, onClose})
    await flushPromises()

    await advance(100000)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('calls only the latest onClose, without restarting the timer', async () => {
    mockScreenReader(Promise.resolve(false))
    const first = jest.fn()
    const second = jest.fn()
    const hook = await renderAutoDismiss({ms: 3000, onClose: first})
    await flushPromises()

    await advance(1500)
    await hook.rerenderAsync({ms: 3000, onClose: second})

    await advance(1499)
    expect(second).not.toHaveBeenCalled()

    await advance(1)
    expect(second).toHaveBeenCalledTimes(1)
    expect(first).not.toHaveBeenCalled()
  })

  it('does not update state or call onClose when unmounted before the check resolves', async () => {
    let resolveCheck: (enabled: boolean) => void = () => undefined
    mockScreenReader(
      new Promise<boolean>((resolve) => {
        resolveCheck = resolve
      })
    )
    const onClose = jest.fn()
    const hook = await renderAutoDismiss({ms: 3000, onClose})

    await hook.unmountAsync()
    resolveCheck(false)
    await flushPromises()
    await advance(10000)

    expect(onClose).not.toHaveBeenCalled()
    // The hook's `active` guard against a late state update is defensive: React 19 no longer warns about it.
    expect(listeners).toHaveLength(0)
  })

  it('never calls onClose when autoDismissMs becomes undefined mid-timer', async () => {
    mockScreenReader(Promise.resolve(false))
    const onClose = jest.fn()
    const hook = await renderAutoDismiss({ms: 3000, onClose})
    await flushPromises()

    await advance(1000)
    await hook.rerenderAsync({ms: undefined, onClose})
    await advance(10000)

    expect(onClose).not.toHaveBeenCalled()
  })

  it('restarts with the new full value when autoDismissMs changes', async () => {
    mockScreenReader(Promise.resolve(false))
    const onClose = jest.fn()
    const hook = await renderAutoDismiss({ms: 3000, onClose})
    await flushPromises()

    await advance(1000)
    await hook.rerenderAsync({ms: 5000, onClose})

    await advance(4999)
    expect(onClose).not.toHaveBeenCalled()

    await advance(1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

describe('screen-reader subscription', () => {
  beforeEach(() => {
    listeners = []
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('does not query or subscribe to the screen reader without autoDismissMs', async () => {
    mockScreenReader(Promise.resolve(false))
    await renderAutoDismiss({ms: undefined, onClose: jest.fn()})
    await flushPromises()

    expect(AccessibilityInfo.isScreenReaderEnabled).not.toHaveBeenCalled()
    expect(AccessibilityInfo.addEventListener).not.toHaveBeenCalled()
  })

  it('does not query or subscribe without onClose', async () => {
    mockScreenReader(Promise.resolve(false))
    jest.spyOn(console, 'warn').mockImplementation(() => undefined)
    await renderAutoDismiss({ms: 3000, onClose: undefined})
    await flushPromises()

    expect(AccessibilityInfo.isScreenReaderEnabled).not.toHaveBeenCalled()
    expect(AccessibilityInfo.addEventListener).not.toHaveBeenCalled()
  })

  it('starts the check when the timer becomes possible later', async () => {
    mockScreenReader(Promise.resolve(false))
    const onClose = jest.fn()
    const hook = await renderAutoDismiss({ms: undefined, onClose})

    expect(AccessibilityInfo.isScreenReaderEnabled).not.toHaveBeenCalled()

    await hook.rerenderAsync({ms: 3000, onClose})
    await flushPromises()
    expect(AccessibilityInfo.isScreenReaderEnabled).toHaveBeenCalledTimes(1)

    await advance(3000)
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
