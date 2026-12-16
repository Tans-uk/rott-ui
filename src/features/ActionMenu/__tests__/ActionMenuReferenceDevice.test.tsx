import React from 'react'

import {StyleSheet} from 'react-native'

import {act} from '../../../__tests__/utils/testUtils'
import {RottProvider} from '../../../providers/RottProvider'
import display from '../../../utils/display'
import {ModalContentContainer} from '../../Modal/components'
import {ActionMenu} from '../index'

import {renderAsync} from '@testing-library/react-native'

const data = ['a', 'b', 'c'].map((name) => ({name, title: name, action: () => {}}))

const settle = async () => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

const mount = (referenceDevice?: {width: number; height: number}) =>
  renderAsync(<RottProvider config={referenceDevice ? {referenceDevice} : undefined} />)

describe('ActionMenu height -> reference device', () => {
  it.each([
    ['a wide reference device', {width: 1500, height: 844}],
    ['a narrow reference device', {width: 200, height: 844}],
    ['a tall reference device', {width: 390, height: 1688}],
    ['the default reference device', undefined],
  ])('draws a sheet at least as tall as its content on %s', async (_name, referenceDevice) => {
    const screen = await mount(referenceDevice)
    act(() => ActionMenu.showActionMenu({title: 'Title', data}))
    // Lets the list finish its own updates before the test ends.
    await settle()

    const sheetHeight = screen.UNSAFE_getByType(ModalContentContainer).props.height as number
    // The list's own box: the host view that carries the list's height.
    const content = display.normalize(3 * 56 + 3)
    const listBoxes = screen.UNSAFE_root.findAll(
      (node: any) =>
        typeof node.type === 'string' && StyleSheet.flatten(node.props.style)?.height === content
    )

    // The content (3 rows of 56 and 3 separators of 1), all in reference units, scaled once.
    expect(listBoxes.length).toBeGreaterThan(0)
    expect(sheetHeight).toBeGreaterThanOrEqual(content)
    // And it is the whole stack: header 56, cancel button 56, its margin 16, bottom gap 24.
    expect(sheetHeight).toBe(display.normalize(3 * 56 + 3 + 56 + 56 + 16 + 24))
  })
})
