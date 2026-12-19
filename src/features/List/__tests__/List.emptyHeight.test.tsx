import React from 'react'

import {StyleSheet, Text} from 'react-native'

import {act, fireEvent, render} from '../../../__tests__/utils/testUtils'
import {display} from '../../../utils'
import {List} from '../components'

/**
 * The built-in empty state is at least 283 points tall. Jest draws no layout: these tests read
 * the sizes the empty state is given, after the list reports its own height as a device would.
 */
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

/**
 * An empty list, after it reports its height: the height its style gives it, else the `measured`
 * one. Sizes are scaled from the reference device, so the style's numbers are the real ones.
 */
const renderEmptyList = async (props: object, measured = 0) => {
  const screen = await render(<List data={[]} renderItem={() => <Text>row</Text>} {...props} />)
  const style = flat(listContainer(screen))
  const height = (style.height ?? style.maxHeight ?? measured) as number
  await act(async () => {
    fireEvent(listContainer(screen), 'layout', {nativeEvent: {layout: {height}}})
  })

  return screen
}

describe('List -> built-in empty state height', () => {
  it('fits a list shorter than the empty state: no taller than the list, and the picture may shrink', async () => {
    const screen = await renderEmptyList({itemsToShow: 2, estimatedItemSize: 60})
    const listHeight = flat(listContainer(screen)).height as number

    expect(listHeight).toBeLessThan(283)
    expect(flat(emptyContainer(screen)).height).toBe(listHeight)
    expect(flat(screen.getByTestId('list-empty-test-id')).flexShrink).toBe(1)
    expect(flat(screen.getByTestId('empty-state-image-test-id')).flexShrink).toBe(1)
  })

  it('fits a list capped by a maxHeight shorter than the empty state', async () => {
    const screen = await renderEmptyList({maxHeight: 100})
    const cap = flat(listContainer(screen)).maxHeight as number

    expect(cap).toBeLessThan(283)
    expect(flat(emptyContainer(screen)).height).toBe(cap)
  })

  it('is unchanged in a tall list: as tall as the list, the picture at its size', async () => {
    const screen = await renderEmptyList({height: 400})
    const listHeight = flat(listContainer(screen)).height as number

    expect(listHeight).toBeGreaterThan(display.normalize(283))
    expect(flat(emptyContainer(screen)).height).toBe(listHeight)
    expect(flat(screen.getByTestId('list-empty-test-id'))).not.toHaveProperty('flexShrink')
    expect(flat(screen.getByTestId('empty-state-image-test-id'))).not.toHaveProperty('flexShrink')
    expect(flat(screen.getByTestId('empty-state-image-test-id')).height).toBe(
      flat(screen.getByTestId('empty-state-image-test-id')).width
    )
  })

  // React Native's Jest setup mocks a 750-point-wide window, not the 390-point reference device,
  // so sizes are scaled here; the list's height and the empty state's must be compared scaled.
  it('judges a short list in scaled points on a screen wider than the reference', async () => {
    expect(display.normalize(283)).toBeGreaterThan(283)

    const screen = await renderEmptyList({height: 200})
    const listHeight = flat(listContainer(screen)).height as number

    expect(listHeight).toBeGreaterThan(283)
    expect(listHeight).toBeLessThan(display.normalize(283))
    expect(flat(emptyContainer(screen)).height).toBe(listHeight)
    expect(flat(screen.getByTestId('list-empty-test-id')).flexShrink).toBe(1)
    expect(flat(screen.getByTestId('empty-state-image-test-id')).flexShrink).toBe(1)
  })

  it('is unchanged in a list without a height of its own: at least 283 points', async () => {
    const screen = await renderEmptyList({})

    expect(flat(emptyContainer(screen)).height).toBe(283)
    expect(flat(screen.getByTestId('list-empty-test-id'))).not.toHaveProperty('flexShrink')
  })
})
