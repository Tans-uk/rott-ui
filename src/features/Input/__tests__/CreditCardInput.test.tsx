import React, {useState} from 'react'

import {
  act,
  fireEvent,
  render,
  screen,
  userEvent,
  waitFor,
} from '../../../__tests__/utils/testUtils'
import {CreditCardInput} from '../components'

describe('CreditCard Input -> Custom Input', () => {
  const creditCartInputTestId = 'input-test-id'

  it('matches the snapshot on first render', async () => {
    const renderedInput = await render(
      <CreditCardInput name='test' accessibilityLabel='Field' testID={creditCartInputTestId} />
    )

    expect(renderedInput).toMatchSnapshot()
  })

  it('accepts only numeric input', async () => {
    const onChangeTextMock = jest.fn()
    const {getByTestId} = await render(
      <CreditCardInput
        name='test'
        accessibilityLabel='Field'
        testID={creditCartInputTestId}
        onChangeText={onChangeTextMock}
      />
    )

    await waitFor(() => {
      const creditCardInputElement = getByTestId(creditCartInputTestId)
      fireEvent.changeText(creditCardInputElement, 'q*_!`~d$r4444333322221111')

      expect(onChangeTextMock).toHaveBeenCalledWith('4444333322221111')
    })
  })

  // TODO: bu test kontrol edilecek
  // it('credit card inputu maksimum 16 karakter kabul etmeli', async () => {
  //   const onChangeTextMock = jest.fn()
  //   const user = userEvent.setup()
  //   const {getByTestId, rerender} = await render(
  //     <CreditCardInput name='test' accessibilityLabel='Field' testID={creditCartInputTestId} onChangeText={onChangeTextMock} />
  //   )

  //   const creditCardInputElement = getByTestId(creditCartInputTestId)
  //   await user.paste(creditCardInputElement, '444433332222111100')

  //   await rerenderAsync(<CreditCardInput name='test' accessibilityLabel='Field' testID={creditCartInputTestId} onChangeText={onChangeTextMock} />)

  //   expect(creditCardInputElement.props.value).toBe('4444-3333-2222-1111')
  // })

  it('returns the credit card value unmasked', async () => {
    const onChangeTextMock = jest.fn()
    const user = userEvent.setup()
    const {getByTestId} = await render(
      <CreditCardInput
        name='test'
        accessibilityLabel='Field'
        testID={creditCartInputTestId}
        onChangeText={onChangeTextMock}
      />
    )

    const creditCardInputElement = getByTestId(creditCartInputTestId)
    await user.paste(creditCardInputElement, '4444-3333-2222-1111')

    expect(onChangeTextMock).toHaveBeenCalledWith('4444333322221111')
  })

  it('leaves the value unchanged when the input contains a non-numeric character.', async () => {
    const onChangeTextMock = jest.fn()
    const user = userEvent.setup()
    const {getByTestId} = await render(
      <CreditCardInput
        name='test'
        accessibilityLabel='Field'
        testID={creditCartInputTestId}
        onChangeText={onChangeTextMock}
      />
    )

    const creditCardInputElement = getByTestId(creditCartInputTestId)
    await user.paste(creditCardInputElement, 'q*_!`~d$r4444333322221111')

    expect(onChangeTextMock).not.toHaveBeenCalledWith('q*_!`~d$r4444333322221111')
  })

  it('uses a hyphenated placeholder, like the mask', async () => {
    const {getByTestId} = await render(
      <CreditCardInput name='test' accessibilityLabel='Field' testID={creditCartInputTestId} />
    )

    expect(getByTestId(creditCartInputTestId)).toHaveProp('placeholder', '****-****-****-****')
  })

  it('shows the number-pad keyboard when the credit card input renders', async () => {
    const {getByTestId} = await render(
      <CreditCardInput name='test' accessibilityLabel='Field' testID={creditCartInputTestId} />
    )
    const creditCardInputElement = getByTestId(creditCartInputTestId)

    expect(creditCardInputElement.props.keyboardType).toBe('number-pad')
  })
  describe('without a value (uncontrolled)', () => {
    it('keeps what is typed and shows it through the mask', async () => {
      const onChangeTextMock = jest.fn()
      const user = userEvent.setup()
      await render(
        <CreditCardInput
          name='test'
          accessibilityLabel='Field'
          testID={creditCartInputTestId}
          onChangeText={onChangeTextMock}
        />
      )

      await user.type(screen.getByTestId(creditCartInputTestId), '4444333322221111')

      expect(screen.getByTestId(creditCartInputTestId)).toHaveProp('value', '4444-3333-2222-1111')
      expect(onChangeTextMock).toHaveBeenLastCalledWith('4444333322221111')
      expect(onChangeTextMock).toHaveBeenCalledTimes(16)
    })
    it('starts empty when a value goes back to undefined', async () => {
      const user = userEvent.setup()
      const {rerenderAsync} = await render(
        <CreditCardInput name='test' accessibilityLabel='Field' testID={creditCartInputTestId} />
      )
      await user.type(screen.getByTestId(creditCartInputTestId), '4444')

      await rerenderAsync(
        <CreditCardInput
          name='test'
          accessibilityLabel='Field'
          testID={creditCartInputTestId}
          value='5555'
        />
      )
      expect(screen.getByTestId(creditCartInputTestId)).toHaveProp('value', '5555')

      await rerenderAsync(
        <CreditCardInput name='test' accessibilityLabel='Field' testID={creditCartInputTestId} />
      )
      expect(screen.getByTestId(creditCartInputTestId)).toHaveProp('value', '')
    })
  })

  describe('with a null value', () => {
    it('does not crash and keeps what is typed', async () => {
      const user = userEvent.setup()
      await render(
        <CreditCardInput
          name='test'
          accessibilityLabel='Field'
          testID={creditCartInputTestId}
          value={null as unknown as string}
        />
      )

      await user.type(screen.getByTestId(creditCartInputTestId), '44443333')

      expect(screen.getByTestId(creditCartInputTestId)).toHaveProp('value', '4444-3333')
    })
  })

  describe('with a value (controlled)', () => {
    it('shows the value and ignores typing the parent does not pass back', async () => {
      const onChangeTextMock = jest.fn()
      const user = userEvent.setup()
      await render(
        <CreditCardInput
          name='test'
          accessibilityLabel='Field'
          testID={creditCartInputTestId}
          value='4444'
          onChangeText={onChangeTextMock}
        />
      )

      await user.type(screen.getByTestId(creditCartInputTestId), '5')

      expect(onChangeTextMock).toHaveBeenLastCalledWith('44445')
      expect(screen.getByTestId(creditCartInputTestId)).toHaveProp('value', '4444')
    })

    it('follows the parent when it clears the value after typing', async () => {
      const user = userEvent.setup()
      let clear = () => {}
      const Parent = () => {
        const [value, setValue] = useState('')
        clear = () => setValue('')

        return (
          <CreditCardInput
            name='test'
            accessibilityLabel='Field'
            testID={creditCartInputTestId}
            value={value}
            onChangeText={setValue}
          />
        )
      }
      await render(<Parent />)

      await user.type(screen.getByTestId(creditCartInputTestId), '44443333')
      expect(screen.getByTestId(creditCartInputTestId)).toHaveProp('value', '4444-3333')

      await act(async () => clear())
      expect(screen.getByTestId(creditCartInputTestId)).toHaveProp('value', '')
    })
  })
})
