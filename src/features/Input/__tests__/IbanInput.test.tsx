import React, {useState} from 'react'

import {
  act,
  fireEvent,
  render,
  screen,
  userEvent,
  waitFor,
} from '../../../__tests__/utils/testUtils'
import {IbanInput} from '../components'
import type {IbanInputProps} from '../models'

// An icon without onPress is decoration, hidden from screen readers.
const HIDDEN = {includeHiddenElements: true}

describe('IBAN Input -> Custom Input', () => {
  const inputTestId = 'iban-input-test-id'
  const rightIconTestId = 'input-field-right-icon'

  it('matches the snapshot on first render', async () => {
    const renderedInput = await render(
      <IbanInput name='test' accessibilityLabel='Field' testID={inputTestId} />
    )

    expect(renderedInput).toMatchSnapshot()
  })

  it('leaves the content empty on first render', async () => {
    const {getByTestId} = await render(
      <IbanInput name='test' accessibilityLabel='Field' testID={inputTestId} />
    )

    const inputElement = getByTestId(inputTestId)

    expect(inputElement).toHaveProp('value', '')
  })

  it('runs the QR handler instead of clearing when the right icon is pressed with empty content', async () => {
    const onChangeTextMock = jest.fn()
    const rightIconOnPressMock = jest.fn()
    const {getByTestId} = await render(
      <IbanInput
        name='test'
        accessibilityLabel='Field'
        testID={inputTestId}
        value=''
        onChangeText={onChangeTextMock}
        rightIcon={{name: 'qr-iban', onPress: rightIconOnPressMock}}
      />
    )

    fireEvent.press(getByTestId(rightIconTestId))

    expect(rightIconOnPressMock).toHaveBeenCalled()
    expect(onChangeTextMock).not.toHaveBeenCalledWith('TR')
  })

  it('runs the QR handler when the right icon is pressed and the value is only TR', async () => {
    const onChangeTextMock = jest.fn()
    const rightIconOnPressMock = jest.fn()
    const {getByTestId} = await render(
      <IbanInput
        name='test'
        accessibilityLabel='Field'
        testID={inputTestId}
        value='TR'
        onChangeText={onChangeTextMock}
        rightIcon={{name: 'qr-iban', onPress: rightIconOnPressMock}}
      />
    )

    fireEvent.press(getByTestId(rightIconTestId))

    expect(rightIconOnPressMock).toHaveBeenCalled()
    expect(onChangeTextMock).not.toHaveBeenCalledWith('TR')
  })

  it('resets the content to TR when the right icon is pressed with a value present', async () => {
    const onChangeTextMock = jest.fn()
    const {getByTestId} = await render(
      <IbanInput
        name='test'
        accessibilityLabel='Field'
        testID={inputTestId}
        value='TR123'
        onChangeText={onChangeTextMock}
      />
    )

    fireEvent.press(getByTestId(rightIconTestId))

    expect(onChangeTextMock).toHaveBeenCalledWith('TR')
  })

  it('does not clear on right icon press while disabled, even with a value present', async () => {
    const onChangeTextMock = jest.fn()
    const {getByTestId} = await render(
      <IbanInput
        name='test'
        accessibilityLabel='Field'
        testID={inputTestId}
        value='TR123'
        disabled
        onChangeText={onChangeTextMock}
      />
    )

    fireEvent.press(getByTestId(rightIconTestId))

    expect(onChangeTextMock).not.toHaveBeenCalledWith('TR')
  })

  it('disables the clear button of a disabled field, and only that one', async () => {
    const onPress = jest.fn()
    const inputOf = (props: Partial<IbanInputProps>) => (
      <IbanInput
        name='test'
        accessibilityLabel='Field'
        rightIcon={{name: 'qr-iban', onPress}}
        {...props}
      />
    )
    const {getByTestId, rerenderAsync} = await render(inputOf({value: 'TR123', disabled: true}))
    expect(getByTestId(rightIconTestId)).toBeDisabled()
    expect(getByTestId(rightIconTestId).props.accessibilityState).toMatchObject({disabled: true})

    await rerenderAsync(inputOf({value: 'TR123'}))
    expect(getByTestId(rightIconTestId)).toBeEnabled()

    // The button of the app, as before.
    await rerenderAsync(inputOf({value: 'TR', disabled: true}))
    expect(getByTestId(rightIconTestId)).toBeEnabled()
    fireEvent.press(getByTestId(rightIconTestId))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('renders the leading icon when leftIcon is given', async () => {
    const {getByTestId} = await render(
      <IbanInput
        name='test'
        accessibilityLabel='Field'
        testID={inputTestId}
        leftIcon={{name: 'qr-iban'}}
      />
    )

    expect(getByTestId('input-field-left-icon', HIDDEN)).toBeTruthy()
  })

  it('accepts only digits after the leading TR', async () => {
    const onChangeTextMock = jest.fn()
    const {getByTestId} = await render(
      <IbanInput
        name='test'
        accessibilityLabel='Field'
        testID={inputTestId}
        onChangeText={onChangeTextMock}
      />
    )

    await waitFor(() => {
      const inputElement = getByTestId(inputTestId)
      fireEvent.changeText(inputElement, 'A*a123 334--34')
    })

    expect(onChangeTextMock).toHaveBeenCalledWith('TR12333434')
  })

  describe('when a copied IBAN is pasted', () => {
    it('trims whitespace', async () => {
      const onChangeTextMock = jest.fn()
      const {getByTestId} = await render(
        <IbanInput
          name='test'
          accessibilityLabel='Field'
          testID={inputTestId}
          onChangeText={onChangeTextMock}
        />
      )

      await waitFor(() => {
        const inputElement = getByTestId(inputTestId)
        fireEvent.changeText(inputElement, 'aaA*a   123')
      })

      expect(onChangeTextMock).toHaveBeenCalledWith('TR123')
    })

    it('prefixes TR to a digits-only value to reach the correct format', async () => {
      const onChangeTextMock = jest.fn()
      const {getByTestId} = await render(
        <IbanInput
          name='test'
          accessibilityLabel='Field'
          testID={inputTestId}
          onChangeText={onChangeTextMock}
        />
      )

      await waitFor(() => {
        const inputElement = getByTestId(inputTestId)
        fireEvent.changeText(inputElement, '123')
      })

      expect(onChangeTextMock).toHaveBeenCalledWith('TR123')
    })

    it('reaches the correct format when the pasted value starts with TR', async () => {
      const onChangeTextMock = jest.fn()
      const {getByTestId} = await render(
        <IbanInput
          name='test'
          accessibilityLabel='Field'
          testID={inputTestId}
          onChangeText={onChangeTextMock}
        />
      )

      await waitFor(() => {
        const inputElement = getByTestId(inputTestId)
        fireEvent.changeText(inputElement, 'TR99 8888 7777 6666 5555 4444 33')
      })

      expect(onChangeTextMock).toHaveBeenCalledWith('TR998888777766665555444433')
    })

    it('reaches the correct format when the pasted value has no TR', async () => {
      const onChangeTextMock = jest.fn()
      const {getByTestId} = await render(
        <IbanInput
          name='test'
          accessibilityLabel='Field'
          testID={inputTestId}
          onChangeText={onChangeTextMock}
        />
      )

      await waitFor(() => {
        const inputElement = getByTestId(inputTestId)
        fireEvent.changeText(inputElement, '99 8888 7777 6666 5555 4444 33')
      })

      expect(onChangeTextMock).toHaveBeenCalledWith('TR998888777766665555444433')
    })
  })

  it('shows the number-pad keyboard when the IBAN input renders', async () => {
    const {getByTestId} = await render(
      <IbanInput name='test' accessibilityLabel='Field' testID={inputTestId} />
    )
    const inputElement = getByTestId(inputTestId)

    expect(inputElement).toHaveProp('keyboardType', 'number-pad')
  })
  describe('without a value (uncontrolled)', () => {
    it('keeps what is typed and shows it through the mask', async () => {
      const onChangeTextMock = jest.fn()
      const user = userEvent.setup()
      await render(
        <IbanInput
          name='test'
          accessibilityLabel='Field'
          testID={inputTestId}
          onChangeText={onChangeTextMock}
        />
      )

      await user.type(screen.getByTestId(inputTestId), '123456')

      expect(screen.getByTestId(inputTestId)).toHaveProp('value', 'TR12 3456')
      expect(onChangeTextMock).toHaveBeenLastCalledWith('TR123456')
    })

    it('starts with the QR icon, and the clear icon resets the typed text to TR', async () => {
      const onChangeTextMock = jest.fn()
      const rightIconOnPressMock = jest.fn()
      const user = userEvent.setup()
      await render(
        <IbanInput
          name='test'
          accessibilityLabel='Field'
          testID={inputTestId}
          onChangeText={onChangeTextMock}
          rightIcon={{name: 'qr-iban', onPress: rightIconOnPressMock}}
        />
      )

      fireEvent.press(screen.getByTestId(rightIconTestId))
      expect(rightIconOnPressMock).toHaveBeenCalledTimes(1)

      await user.type(screen.getByTestId(inputTestId), '12')
      fireEvent.press(screen.getByTestId(rightIconTestId))

      expect(rightIconOnPressMock).toHaveBeenCalledTimes(1)
      expect(onChangeTextMock).toHaveBeenLastCalledWith('TR')
      expect(screen.getByTestId(inputTestId)).toHaveProp('value', 'TR')
    })

    it('draws the QR icon as decoration, and as the clear button once something is typed', async () => {
      const user = userEvent.setup()
      await render(<IbanInput name='test' accessibilityLabel='Field' testID={inputTestId} />)
      const icon = () => screen.getByTestId(rightIconTestId, HIDDEN)
      const drawnIcon = () => (icon().children[0] as any).props.name

      expect(drawnIcon()).toBe('qr-iban')
      expect(screen.queryByTestId(rightIconTestId)).toBeNull()
      expect(icon()).not.toHaveProp('accessibilityRole', 'button')
      expect(icon().props.accessibilityLabel).toBeUndefined()

      await user.type(screen.getByTestId(inputTestId), '12')

      expect(drawnIcon()).toBe('remove-circle')
      fireEvent.press(screen.getByRole('button', {name: 'Clear'}))
      expect(screen.getByTestId(inputTestId)).toHaveProp('value', 'TR')

      expect(drawnIcon()).toBe('qr-iban')
      expect(screen.queryByTestId(rightIconTestId)).toBeNull()
    })

    it('draws the QR icon as a button when the app gives it an onPress', async () => {
      const onPress = jest.fn()
      await render(
        <IbanInput
          name='test'
          accessibilityLabel='Field'
          testID={inputTestId}
          rightIcon={{name: 'qr-iban', onPress}}
        />
      )

      fireEvent.press(screen.getByRole('button', {name: 'Scan QR code'}))

      expect(onPress).toHaveBeenCalledTimes(1)
    })

    it("keeps the app's name on a QR icon that does nothing", async () => {
      await render(
        <IbanInput
          name='test'
          accessibilityLabel='Field'
          testID={inputTestId}
          rightIcon={{name: 'qr-iban', accessibilityLabel: 'IBAN'}}
        />
      )

      expect(screen.getByTestId(rightIconTestId)).toHaveProp('accessibilityLabel', 'IBAN')
      expect(screen.queryByRole('button')).toBeNull()
    })
  })

  describe('with a null value', () => {
    it('does not crash and keeps what is typed', async () => {
      const user = userEvent.setup()
      await render(
        <IbanInput
          name='test'
          accessibilityLabel='Field'
          testID={inputTestId}
          value={null as unknown as string}
        />
      )

      await user.type(screen.getByTestId(inputTestId), '123456')

      expect(screen.getByTestId(inputTestId)).toHaveProp('value', 'TR12 3456')
    })
  })

  describe('with a value (controlled)', () => {
    it('shows the value and ignores typing the parent does not pass back', async () => {
      const onChangeTextMock = jest.fn()
      const user = userEvent.setup()
      await render(
        <IbanInput
          name='test'
          accessibilityLabel='Field'
          testID={inputTestId}
          value='TR12'
          onChangeText={onChangeTextMock}
        />
      )

      await user.type(screen.getByTestId(inputTestId), '3')

      expect(onChangeTextMock).toHaveBeenLastCalledWith('TR123')
      expect(screen.getByTestId(inputTestId)).toHaveProp('value', 'TR12')
    })

    it('follows the parent when it clears the value after typing', async () => {
      const user = userEvent.setup()
      let clear = () => {}
      const Parent = () => {
        const [value, setValue] = useState('')
        clear = () => setValue('')

        return (
          <IbanInput
            name='test'
            accessibilityLabel='Field'
            testID={inputTestId}
            value={value}
            onChangeText={setValue}
          />
        )
      }
      await render(<Parent />)

      await user.type(screen.getByTestId(inputTestId), '123456')
      expect(screen.getByTestId(inputTestId)).toHaveProp('value', 'TR12 3456')

      await act(async () => clear())
      expect(screen.getByTestId(inputTestId)).toHaveProp('value', '')
    })
  })
})
