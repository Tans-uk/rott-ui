import React from 'react'

import {Text} from 'react-native'

import {fireEvent, render, waitFor} from '../../../__tests__/utils/testUtils'
import {setActiveLanguage} from '../../../libs/i18n/utils/activeLanguage'
import {RottProvider} from '../../../providers'
import {ModalComponent, ModalContentContainer} from '../components'
import type {ModalProps} from '../models'

const SCRIM = 'outside-tap-area-test-id'
const HIDDEN = {includeHiddenElements: true}

const sheet: ModalProps = {visible: true, height: 50, header: {title: 'Address'}}

const renderSheet = (props: ModalProps) =>
  render(
    <ModalComponent {...sheet} {...props}>
      <Text>Street</Text>
    </ModalComponent>
  )

const inLanguage = (name: string, ui: React.ReactElement) => (
  <RottProvider config={{options: {language: {name}}}}>{ui}</RottProvider>
)

afterEach(() => setActiveLanguage('en-US'))

describe('the body of a sheet', () => {
  it('has no accessible view around its content, which would hide the controls in it', async () => {
    const {getByText} = await renderSheet({onClose: jest.fn()})

    let around = getByText('Street').parent
    while (around) {
      if (typeof around.type === 'string') expect(around.props.accessible).not.toBe(true)
      around = around.parent
    }
  })

  it('is no accessibility element, and still takes its press', async () => {
    const onPress = jest.fn()
    const {getByTestId} = await render(
      <ModalContentContainer radius={0} height={100} onPress={onPress}>
        <Text>Street</Text>
      </ModalContentContainer>
    )
    const wrapper = getByTestId('pressable-test-id')

    expect(wrapper).toHaveProp('accessible', false)

    fireEvent.press(wrapper)
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})

describe('the scrim behind a sheet', () => {
  it('is a button named Close when a tap on it closes the sheet', async () => {
    const onClose = jest.fn()
    const {getByRole, getByTestId} = await renderSheet({onClose})
    const scrim = getByRole('button', {name: 'Close'})

    expect(scrim).toBe(getByTestId(SCRIM))

    fireEvent.press(scrim)
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
  })

  it.each<[string, ModalProps]>([
    ['with disableOutsideClick', {onClose: jest.fn(), disableOutsideClick: true}],
    ['without onClose', {}],
  ])('is hidden from screen readers %s', async (_name, props) => {
    const {getByTestId, queryByRole} = await renderSheet(props)
    const scrim = getByTestId(SCRIM, HIDDEN)

    expect(scrim).toHaveProp('accessible', false)
    expect(scrim).toHaveProp('accessibilityElementsHidden', true)
    expect(scrim).toHaveProp('importantForAccessibility', 'no-hide-descendants')
    expect(scrim.props.accessibilityLabel).toBeUndefined()
    expect(queryByRole('button', HIDDEN)).toBeNull()
  })
})

describe('the close button of the header', () => {
  it('is a button named Close', async () => {
    const {getByRole, getByTestId} = await renderSheet({closeButton: true})

    // Without onClose the scrim is hidden, so this is the only one.
    expect(getByRole('button', {name: 'Close'})).toBe(getByTestId('header-right-pressable-test-id'))
  })

  it("leaves the label of an app's own rightIcon", async () => {
    const {getByTestId} = await renderSheet({
      closeButton: true,
      header: {
        title: 'Address',
        rightIcon: {name: 'arrow-left', onPress: jest.fn(), accessibilityLabel: 'Edit the address'},
      },
    })

    expect(getByTestId('header-right-pressable-test-id')).toHaveProp(
      'accessibilityLabel',
      'Edit the address'
    )
  })
})

it('names the scrim and the close button in the language of the app, also after a switch', async () => {
  const ui = <ModalComponent {...sheet} closeButton onClose={jest.fn()} />
  const view = await render(inLanguage('en-US', ui), {wrapper: undefined})
  expect(view.getAllByRole('button', {name: 'Close'})).toHaveLength(2)

  await view.rerenderAsync(inLanguage('tr-TR', ui))
  expect(view.getAllByRole('button', {name: 'Kapat'})).toHaveLength(2)
})
