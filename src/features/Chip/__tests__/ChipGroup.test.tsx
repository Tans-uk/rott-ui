import React from 'react'

import {ScrollView, StyleSheet} from 'react-native'

import {act, fireEvent, render} from '../../../__tests__/utils/testUtils'
import {commonUiStyleProperties} from '../../../utils'
import {ChipGroup} from '../components'

const flat = (node: any) => StyleSheet.flatten(node.props.style)
const scrollTo = (ScrollView as any).prototype.scrollTo as jest.Mock

const abc = ['a', 'b', 'c'].map((value) => ({value, label: value.toUpperCase()}))

const layout = (view: any, index: number, x: number, id = 'chip-group') =>
  fireEvent(view.getByTestId(`${id}-item-${index}-wrapper`), 'layout', {
    nativeEvent: {layout: {x, y: 0, width: 80, height: 40}},
  })

describe('ChipGroup', () => {
  beforeEach(() => {
    scrollTo.mockClear()
  })

  it('single: tap calls onChange(value); tapping the selected chip does not', async () => {
    const onChange = jest.fn()
    const view = await render(<ChipGroup items={abc} value='a' onChange={onChange} />)
    await fireEvent.press(view.getByTestId('chip-group-item-0-body'))
    expect(onChange).not.toHaveBeenCalled()
    await fireEvent.press(view.getByTestId('chip-group-item-1-body'))
    expect(onChange).toHaveBeenCalledWith('b')
  })

  it('single: null is a selectable value', async () => {
    const onChange = jest.fn()
    const items = [{value: null, label: 'All'}, ...abc]
    const view = await render(<ChipGroup items={items} value='a' onChange={onChange} />)
    await fireEvent.press(view.getByTestId('chip-group-item-0-body'))
    expect(onChange).toHaveBeenCalledWith(null)
  })

  it('multiple: adds and removes in items order', async () => {
    const onChange = jest.fn()
    const view = await render(
      <ChipGroup multiple items={abc} value={['c', 'a']} onChange={onChange} />
    )
    await fireEvent.press(view.getByTestId('chip-group-item-1-body'))
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b', 'c'])
    await fireEvent.press(view.getByTestId('chip-group-item-0-body'))
    expect(onChange).toHaveBeenLastCalledWith(['c'])
  })

  it('multiple: keeps values not in items after the item values', async () => {
    const onChange = jest.fn()
    const items = abc.slice(0, 2)
    const view = await render(
      <ChipGroup multiple items={items} value={['x', 'b']} onChange={onChange} />
    )
    await fireEvent.press(view.getByTestId('chip-group-item-0-body'))
    expect(onChange).toHaveBeenCalledWith(['a', 'b', 'x'])
  })

  it('1 and "1" are separate chips', async () => {
    const onChange = jest.fn()
    const items = [
      {value: 1, label: 'One'},
      {value: '1', label: 'String one'},
    ]
    const view = await render(<ChipGroup multiple items={items} value={[1]} onChange={onChange} />)
    expect(view.getByTestId('chip-group-item-0')).toBeTruthy()
    expect(view.getByTestId('chip-group-item-1')).toBeTruthy()
    await fireEvent.press(view.getByTestId('chip-group-item-1-body'))
    expect(onChange).toHaveBeenCalledWith([1, '1'])
    await fireEvent.press(view.getByTestId('chip-group-item-0-body'))
    expect(onChange).toHaveBeenLastCalledWith([])
  })

  it('roles: radio in single, checkbox in multiple, selected state', async () => {
    const single = await render(
      <ChipGroup items={abc} value='b' onChange={jest.fn()} accessibilityLabel='Pets' />
    )
    // The root is deliberately not `accessible`: that would hide the chips from VoiceOver.
    expect(single.getByTestId('chip-group').props).toMatchObject({
      accessibilityRole: 'radiogroup',
      accessibilityLabel: 'Pets',
    })
    expect(single.getByRole('radio', {name: 'B', selected: true})).toBeTruthy()
    expect(single.getByRole('radio', {name: 'A', selected: false})).toBeTruthy()

    const multi = await render(
      <ChipGroup multiple items={abc} value={['a']} onChange={jest.fn()} />
    )
    expect(multi.getByTestId('chip-group').props.accessibilityRole).toBeUndefined()
    expect(multi.getByRole('checkbox', {name: 'A', checked: true})).toBeTruthy()
    expect(multi.getByRole('checkbox', {name: 'B', checked: false})).toBeTruthy()
  })

  it('onRemove: × calls onRemove(value) and not onChange; removable:false and disabled hide it', async () => {
    const onChange = jest.fn()
    const onRemove = jest.fn()
    const items = [
      {value: 'a', label: 'A'},
      {value: 'b', label: 'B', removable: false},
      {value: 'c', label: 'C', disabled: true},
    ]
    const view = await render(
      <ChipGroup items={items} value='a' onChange={onChange} onRemove={onRemove} />
    )
    await fireEvent.press(view.getByTestId('chip-group-item-0-remove'))
    expect(onRemove).toHaveBeenCalledWith('a')
    expect(onChange).not.toHaveBeenCalled()
    expect(view.queryByTestId('chip-group-item-1-remove')).toBeNull()
    expect(view.queryByTestId('chip-group-item-2-remove')).toBeNull()
  })

  it('passes appearance props to chips', async () => {
    const view = await render(
      <ChipGroup
        items={[{value: 'a', label: 'A', count: 120}]}
        value='a'
        onChange={jest.fn()}
        maxCount={50}
        size='sm'
      />
    )
    expect(view.getByTestId('chip-group-item-0-count')).toHaveTextContent('50+')
    expect(
      flat(view.getByTestId('chip-group-item-0-pill', {includeHiddenElements: true})).height
    ).toBe(32)
  })

  it('scrollable=false renders no ScrollView and wraps', async () => {
    const view = await render(
      <ChipGroup
        scrollable={false}
        gap={4}
        contentPaddingHorizontal={6}
        items={abc}
        value='a'
        onChange={jest.fn()}
      />
    )
    expect(view.queryByTestId('chip-group-scroll')).toBeNull()
    expect(flat(view.getByTestId('chip-group'))).toMatchObject({
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 4,
      paddingHorizontal: 6,
    })
  })

  it('scrollable renders a horizontal ScrollView with gap and padding', async () => {
    const view = await render(
      <ChipGroup gap={4} contentPaddingHorizontal={16} items={abc} value='a' onChange={jest.fn()} />
    )
    const scroll = view.getByTestId('chip-group-scroll')
    expect(scroll.props.horizontal).toBe(true)
    expect(scroll.props.showsHorizontalScrollIndicator).toBe(false)
    expect(StyleSheet.flatten(scroll.props.contentContainerStyle)).toMatchObject({
      paddingHorizontal: 16,
      gap: 4,
    })
  })

  it('lets a tap on a chip reach the chip while the keyboard is up', async () => {
    const view = await render(<ChipGroup items={abc} value='a' onChange={jest.fn()} />)

    expect(view.getByTestId('chip-group-scroll').props.keyboardShouldPersistTaps).toBe('handled')
  })

  it('scrolls to the selected chip after layout, without animation', async () => {
    const view = await render(
      <ChipGroup contentPaddingHorizontal={16} items={abc} value='c' onChange={jest.fn()} />
    )
    expect(scrollTo).not.toHaveBeenCalled()
    await act(async () => {
      layout(view, 0, 0)
      layout(view, 1, 100)
    })
    expect(scrollTo).not.toHaveBeenCalled()
    await act(async () => {
      layout(view, 2, 200)
    })
    expect(scrollTo).toHaveBeenCalledTimes(1)
    expect(scrollTo).toHaveBeenCalledWith({x: 184, animated: false})
    // a later layout of the same chip does not scroll again
    await act(async () => {
      layout(view, 2, 210)
    })
    expect(scrollTo).toHaveBeenCalledTimes(1)
  })

  it('scrolls when value changes from outside, not after a tap', async () => {
    const onChange = jest.fn()
    const view = await render(<ChipGroup items={abc} value='a' onChange={onChange} />)
    await act(async () => {
      layout(view, 0, 0)
      layout(view, 1, 100)
      layout(view, 2, 200)
    })
    scrollTo.mockClear()

    await view.rerenderAsync(<ChipGroup items={abc} value='c' onChange={onChange} />)
    expect(scrollTo).toHaveBeenCalledTimes(1)
    expect(scrollTo).toHaveBeenCalledWith({x: 200, animated: true})
    scrollTo.mockClear()

    await fireEvent.press(view.getByTestId('chip-group-item-1-body'))
    expect(onChange).toHaveBeenCalledWith('b')
    await view.rerenderAsync(<ChipGroup items={abc} value='b' onChange={onChange} />)
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('multiple: an own change does not scroll, an outside change scrolls to the first selected', async () => {
    const onChange = jest.fn()
    const view = await render(<ChipGroup multiple items={abc} value={['a']} onChange={onChange} />)
    await act(async () => {
      layout(view, 0, 0)
      layout(view, 1, 100)
      layout(view, 2, 200)
    })
    scrollTo.mockClear()
    await fireEvent.press(view.getByTestId('chip-group-item-2-body'))
    await view.rerenderAsync(
      <ChipGroup multiple items={abc} value={['a', 'c']} onChange={onChange} />
    )
    expect(scrollTo).not.toHaveBeenCalled()
    await view.rerenderAsync(
      <ChipGroup multiple items={abc} value={['c', 'b']} onChange={onChange} />
    )
    expect(scrollTo).toHaveBeenCalledWith({x: 100, animated: true})
  })

  it('multiple: a parent that reorders the emitted values is still our own change', async () => {
    const onChange = jest.fn()
    const view = await render(<ChipGroup multiple items={abc} value={['c']} onChange={onChange} />)
    await act(async () => {
      layout(view, 0, 0)
      layout(view, 1, 100)
      layout(view, 2, 200)
    })
    scrollTo.mockClear()
    await fireEvent.press(view.getByTestId('chip-group-item-0-body'))
    expect(onChange).toHaveBeenCalledWith(['a', 'c'])
    await view.rerenderAsync(
      <ChipGroup multiple items={abc} value={['c', 'a']} onChange={onChange} />
    )
    expect(scrollTo).not.toHaveBeenCalled()
    await view.rerenderAsync(
      <ChipGroup multiple items={abc} value={['b', 'c']} onChange={onChange} />
    )
    expect(scrollTo).toHaveBeenCalledWith({x: 100, animated: true})
  })

  it('a new array with the same contents does not scroll', async () => {
    const view = await render(<ChipGroup multiple items={abc} value={['b']} onChange={jest.fn()} />)
    await act(async () => {
      layout(view, 0, 0)
      layout(view, 1, 100)
    })
    scrollTo.mockClear()
    await view.rerenderAsync(<ChipGroup multiple items={abc} value={['b']} onChange={jest.fn()} />)
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('after an item is removed, an outside change uses the new positions', async () => {
    const items = ['a', 'b', 'c', 'd'].map((value) => ({value, label: value}))
    const onChange = jest.fn()
    const view = await render(<ChipGroup items={items} value='a' onChange={onChange} />)
    await act(async () => {
      layout(view, 0, 0)
      layout(view, 1, 100)
      layout(view, 2, 200)
      layout(view, 3, 300)
    })
    scrollTo.mockClear()

    const remaining = items.filter((item) => item.value !== 'b')
    await view.rerenderAsync(<ChipGroup items={remaining} value='d' onChange={onChange} />)
    // Index 2 now holds 'd'; its new frame (x 200) arrives by layout and wins over any stale x.
    // The old x at index 2 was 200 ('c'); 'd' really sits at 170 now.
    await act(async () => {
      layout(view, 1, 90)
      layout(view, 2, 170)
    })
    expect(scrollTo).toHaveBeenLastCalledWith({x: 170, animated: true})
  })

  it('keeps positions of chips whose frame did not change when items change', async () => {
    const view = await render(<ChipGroup items={abc} value='a' onChange={jest.fn()} />)
    await act(async () => {
      layout(view, 0, 0)
      layout(view, 1, 100)
      layout(view, 2, 200)
    })
    scrollTo.mockClear()
    const swapped = ['a', 'x', 'c'].map((value) => ({value, label: value}))
    await view.rerenderAsync(<ChipGroup items={swapped} value='a' onChange={jest.fn()} />)
    await view.rerenderAsync(<ChipGroup items={swapped} value='c' onChange={jest.fn()} />)
    expect(scrollTo).toHaveBeenCalledWith({x: 200, animated: true})
  })

  it('a parent that applies the tapped value asynchronously does not scroll', async () => {
    const onChange = jest.fn()
    const view = await render(<ChipGroup items={abc} value='a' onChange={onChange} />)
    await act(async () => {
      layout(view, 0, 0)
      layout(view, 1, 100)
      layout(view, 2, 200)
    })
    scrollTo.mockClear()
    await fireEvent.press(view.getByTestId('chip-group-item-2-body'))
    expect(onChange).toHaveBeenCalledWith('c')
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20))
    })
    await view.rerenderAsync(<ChipGroup items={abc} value='c' onChange={onChange} />)
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('an outside change to another value still scrolls after a tap', async () => {
    const onChange = jest.fn()
    const view = await render(<ChipGroup items={abc} value='a' onChange={onChange} />)
    await act(async () => {
      layout(view, 0, 0)
      layout(view, 1, 100)
      layout(view, 2, 200)
    })
    scrollTo.mockClear()
    await fireEvent.press(view.getByTestId('chip-group-item-1-body'))
    // the parent rejects the tap and moves to 'c' on its own
    await view.rerenderAsync(<ChipGroup items={abc} value='c' onChange={onChange} />)
    expect(scrollTo).toHaveBeenCalledWith({x: 200, animated: true})
  })

  it('inline items arrays do not leave a stale pending scroll', async () => {
    const make = () => abc.map((item) => ({...item}))
    const onChange = jest.fn()
    const view = await render(<ChipGroup items={make()} value='a' onChange={onChange} />)
    await act(async () => {
      layout(view, 0, 0)
      layout(view, 1, 100)
      layout(view, 2, 200)
    })
    scrollTo.mockClear()
    await view.rerenderAsync(<ChipGroup items={make()} value='c' onChange={onChange} />)
    expect(scrollTo).toHaveBeenCalledTimes(1)
    // the selected chip turns bold and widens: its frame moves, no value change
    await act(async () => {
      layout(view, 2, 230)
    })
    await view.rerenderAsync(<ChipGroup items={make()} value='c' onChange={onChange} />)
    expect(scrollTo).toHaveBeenCalledTimes(1)
  })

  it('applies common ui props to the root', async () => {
    const view = await render(
      <ChipGroup marginTop={12} items={abc} value='a' onChange={jest.fn()} />
    )
    expect(flat(view.getByTestId('chip-group')).marginTop).toBe(
      commonUiStyleProperties({marginTop: 12}).marginTop
    )
  })
})

describe('ChipGroup types', () => {
  it('rejects mismatched multiple/value/onChange', () => {
    // These are compile-time checks only; they never run.
    const check = () => (
      <>
        {/* @ts-expect-error multiple needs an array value */}
        <ChipGroup multiple items={abc} value='a' onChange={() => {}} />
        {/* @ts-expect-error single mode needs a single value */}
        <ChipGroup items={abc} value={['a']} onChange={(_v: string) => {}} />
      </>
    )
    expect(check).toBeDefined()
  })
})
