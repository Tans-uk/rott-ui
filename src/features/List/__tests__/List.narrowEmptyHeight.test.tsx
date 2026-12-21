import React from 'react'

import {Dimensions, StyleSheet, Text} from 'react-native'

/**
 * A phone narrower than the 390-point reference device: 375 points. The library reads the window
 * once, when its display utils load, so the width is set before anything of the library is loaded
 * (an `import` would be hoisted above this).
 */
Dimensions.set({
  window: {...Dimensions.get('window'), width: 375, height: 812},
  screen: {...Dimensions.get('screen'), width: 375, height: 812},
})

const {act, fireEvent, render} =
  require('../../../__tests__/utils/testUtils') as typeof import('../../../__tests__/utils/testUtils')
const {display} = require('../../../utils') as typeof import('../../../utils')
const {List} = require('../components') as typeof import('../components')

type Screen = Awaited<ReturnType<typeof render>>
type Node = Screen['UNSAFE_root']

const flat = (node: Node) => StyleSheet.flatten(node.props.style) ?? {}

/** The list's own container: the clipping view the list reports its height from. */
const listContainer = (screen: Screen) =>
  screen.UNSAFE_root.findAll(
    (node: Node) => typeof node.type === 'string' && flat(node).overflow === 'hidden'
  )[0]!

/** The view that holds the built-in empty state and is sized for it. */
const emptyContainer = (screen: Screen) => {
  let node: Node | null = screen.getByTestId('list-empty-test-id').parent
  while (node && !(typeof node.type === 'string' && flat(node).paddingVertical !== undefined)) {
    node = node.parent
  }

  return node!
}

describe('List -> built-in empty state on a phone narrower than the reference', () => {
  it('is never taller than a list that has a height of its own', async () => {
    expect(Dimensions.get('window').width).toBe(375)
    expect(display.normalize(283)).toBeLessThan(283)

    const screen = await render(<List data={[]} renderItem={() => <Text>row</Text>} height={290} />)
    const listHeight = flat(listContainer(screen)).height as number
    await act(async () => {
      fireEvent(listContainer(screen), 'layout', {nativeEvent: {layout: {height: listHeight}}})
    })

    // Between the scaled 283 and 283 itself: not short, so the picture keeps its size.
    expect(listHeight).toBeGreaterThanOrEqual(display.normalize(283))
    expect(listHeight).toBeLessThan(283)
    expect(flat(screen.getByTestId('list-empty-test-id'))).not.toHaveProperty('flexShrink')
    expect(flat(emptyContainer(screen)).height).toBe(listHeight)
  })

  it('keeps at least 283 points in a list without a height of its own', async () => {
    const screen = await render(<List data={[]} renderItem={() => <Text>row</Text>} />)
    await act(async () => {
      fireEvent(listContainer(screen), 'layout', {nativeEvent: {layout: {height: 0}}})
    })

    expect(flat(emptyContainer(screen)).height).toBe(283)
  })
})
