import React from 'react'

import {ScrollView, Text} from 'react-native'

import {act, fireEvent, render, screen} from '../../../__tests__/utils/testUtils'
import {AlertDialog} from '../../AlertDialog'
import {Modal, type ModalProps} from '../index'

const TEXT = 'plain text'
const content = (
  <ScrollView testID='scroll'>
    <Text>{TEXT}</Text>
  </ScrollView>
)

/**
 * The views around the app's scroll view that would become the responder of a touch on the text in
 * it. While one of them is, the scroll view does not scroll.
 */
const respondersAround = () => {
  const found: string[] = []
  let node = screen.getByTestId('scroll').parent
  while (node) {
    if (typeof node.type === 'string' && node.props.onStartShouldSetResponder?.({})) {
      found.push(node.props.testID ?? node.type)
    }
    node = node.parent
  }

  return found
}

const mount = () => render(<Text>page</Text>)
const show = (modal: ModalProps) => act(() => void Modal.showModal({children: content, ...modal}))

describe('the content of a modal', () => {
  it.each<[string, ModalProps]>([
    ['a sheet', {height: 40}],
    ['a sheet as high as its content', {height: 'auto', sheetAnimation: 'slide-fade'}],
    ['a sheet that slides to close', {height: 40, slideToClose: true, header: {title: 'Title'}}],
    ['a fullScreen modal', {fullScreen: true}],
  ])('can be scrolled from its text in %s', async (_name, modal) => {
    await mount()
    show(modal)

    expect(respondersAround()).toEqual([])
  })

  it('can be scrolled from its text in a dialog', async () => {
    await mount()
    act(() => void AlertDialog.show({title: 'Title', text: 'Text', content}))

    expect(respondersAround()).toEqual([])
  })

  it('does not close the sheet when it is tapped', async () => {
    const onClose = jest.fn()
    await mount()
    show({height: 40, onClose})
    fireEvent.press(screen.getByText(TEXT))

    expect(onClose).not.toHaveBeenCalled()
    expect(screen.getByText(TEXT)).toBeOnTheScreen()
  })
})
