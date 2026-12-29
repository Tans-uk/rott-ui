import React from 'react'

import {ScrollView, Text} from 'react-native'

import {act, fireEvent, render, screen} from '../../../__tests__/utils/testUtils'
import {flat} from '../../../layout/__fixtures__/overlays'
import {AlertDialog} from '../../AlertDialog'
import {ModalContentContainer} from '../components'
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

  // Without a background Android and iOS would leave the view out, and the scrim would get its touches.
  it('is in a card that is always a view of its own', async () => {
    await mount()
    show({height: 40, transparent: true})

    expect(screen.getByTestId('pressable-test-id').props.collapsable).toBe(false)
  })
})

it('looks the same in a card with a press of its own, which takes it', async () => {
  const onPress = jest.fn()
  const card = (press?: () => void) => (
    <ModalContentContainer
      radius={16}
      height={100}
      backgroundColor='red'
      justifyContentCenter
      alignItemsCenter
      modalContainerMarginBottom={8}
      onPress={press}>
      {content}
    </ModalContentContainer>
  )
  const style = () => flat(screen.getByTestId('pressable-test-id'))

  await render(card())
  const plain = style()
  await screen.rerenderAsync(card(onPress))

  expect(style()).toEqual(plain)
  fireEvent.press(screen.getByText(TEXT))
  expect(onPress).toHaveBeenCalledTimes(1)
})
