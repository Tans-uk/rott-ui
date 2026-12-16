import React from 'react'

import {StyleSheet, Text} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {List} from '../components'

const data = [{id: 1, name: 'Item 1'}]

const containerStyle = (screen: Awaited<ReturnType<typeof render>>) => {
  const host = screen.UNSAFE_root.findAll(
    (node: any) =>
      typeof node.type === 'string' && StyleSheet.flatten(node.props.style)?.overflow === 'hidden'
  )[0]

  return StyleSheet.flatten(host.props.style)
}

const renderList = (props?: object) =>
  render(<List data={data} renderItem={({item}) => <Text>{item.name}</Text>} {...props} />)

describe('List -> width', () => {
  it('sets no width when the consumer passes none', async () => {
    const style = containerStyle(await renderList())

    expect(style).not.toHaveProperty('width')
  })

  it('applies a percentage width passed by the consumer', async () => {
    const style = containerStyle(await renderList({width: '50%'}))

    expect(style.width).toBe('50%')
  })

  it('applies a percentage maxHeight passed by the consumer', async () => {
    const style = containerStyle(await renderList({maxHeight: '40%'}))

    expect(style.maxHeight).toBe('40%')
  })

  it('still scales a numeric width', async () => {
    const style = containerStyle(await renderList({width: 200}))

    expect(typeof style.width).toBe('number')
  })
})
