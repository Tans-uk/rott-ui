import {useTabIndex} from '../hooks'

import {act, renderHook} from '@testing-library/react-native'

describe('useTabIndex', () => {
  it('uncontrolled: change updates current and notifies', () => {
    const onTabChange = jest.fn()
    const {result} = renderHook(() => useTabIndex({defaultIndex: 0, count: 3, onTabChange}))

    act(() => result.current.change(2))

    expect(result.current.current).toBe(2)
    expect(onTabChange).toHaveBeenCalledWith(2)
  })

  it('controlled: current follows index only', () => {
    const onTabChange = jest.fn()
    const {result, rerender} = renderHook(
      ({index}: {index: number}) => useTabIndex({index, defaultIndex: 0, count: 3, onTabChange}),
      {initialProps: {index: 1}}
    )

    act(() => result.current.change(2))
    expect(onTabChange).toHaveBeenCalledWith(2)
    expect(result.current.current).toBe(1)

    rerender({index: 2})
    expect(result.current.current).toBe(2)
  })

  it('clamps out-of-range, shrinking and empty counts', () => {
    expect(renderHook(() => useTabIndex({defaultIndex: 9, count: 3})).result.current.current).toBe(
      2
    )
    expect(renderHook(() => useTabIndex({defaultIndex: 0, count: 0})).result.current.current).toBe(
      0
    )

    const {result, rerender} = renderHook(
      ({count}: {count: number}) => useTabIndex({defaultIndex: 4, count}),
      {initialProps: {count: 5}}
    )
    expect(result.current.current).toBe(4)
    rerender({count: 2})
    expect(result.current.current).toBe(1)
  })

  describe('clamping notification', () => {
    it('uncontrolled: commits the clamped index once and does not jump back when it grows', () => {
      const onTabChange = jest.fn()
      const {result, rerender} = renderHook(
        ({count}: {count: number}) => useTabIndex({defaultIndex: 4, count, onTabChange}),
        {initialProps: {count: 5}}
      )
      expect(onTabChange).not.toHaveBeenCalled()

      rerender({count: 2})
      expect(result.current.current).toBe(1)
      expect(onTabChange).toHaveBeenCalledTimes(1)
      expect(onTabChange).toHaveBeenCalledWith(1)

      rerender({count: 5})
      expect(result.current.current).toBe(1)
      expect(onTabChange).toHaveBeenCalledTimes(1)
    })

    it('uncontrolled: clamps an out-of-range default and notifies', () => {
      const onTabChange = jest.fn()
      renderHook(() => useTabIndex({defaultIndex: 9, count: 3, onTabChange}))
      expect(onTabChange).toHaveBeenCalledTimes(1)
      expect(onTabChange).toHaveBeenCalledWith(2)
    })

    it('controlled: clamps for display only and never calls back', () => {
      const onTabChange = jest.fn()
      const {result} = renderHook(() =>
        useTabIndex({index: 7, defaultIndex: 0, count: 3, onTabChange})
      )
      expect(result.current.current).toBe(2)
      expect(onTabChange).not.toHaveBeenCalled()
    })

    it('empty list: no callback', () => {
      const onTabChange = jest.fn()
      renderHook(() => useTabIndex({defaultIndex: 3, count: 0, onTabChange}))
      expect(onTabChange).not.toHaveBeenCalled()
    })
  })
})
