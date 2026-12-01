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
})
