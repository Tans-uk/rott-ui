import React from 'react'

import {fireEvent, render} from '../../../__tests__/utils/testUtils'
import {PhoneInput} from '../components'

describe('Phone Input -> Custom Input', () => {
  const testId = {
    inputTestId: 'phone-input-test-id',
    iconTestId: 'input-field-right-icon',
    contactPressableTestId: 'input-field-right-icon',
  }

  it('phone input matches the snapshot on first render', async () => {
    const {inputTestId} = testId
    const renderedPhoneInput = await render(
      <PhoneInput name='test' accessibilityLabel='Field' testID={inputTestId} />
    )

    expect(renderedPhoneInput).toMatchSnapshot()
  })

  it('leaves the content empty on first render', async () => {
    const {inputTestId} = testId
    const {getByTestId} = await render(
      <PhoneInput name='test' accessibilityLabel='Field' testID={inputTestId} />
    )

    const inputElement = getByTestId(inputTestId)

    expect(inputElement).toHaveProp('value', '')
  })

  it('rejects letters and special characters in the phone input', async () => {
    const {inputTestId} = testId
    const onChangeTextMock = jest.fn()
    const {getByTestId} = await render(
      <PhoneInput
        name='test'
        accessibilityLabel='Field'
        testID={inputTestId}
        onChangeText={onChangeTextMock}
      />
    )
    const inputElement = getByTestId(inputTestId)
    fireEvent.changeText(inputElement, 'aaA*a123')

    expect(onChangeTextMock).not.toHaveBeenCalledWith('aaA*a123')
  })

  it('shows the contacts icon by default', async () => {
    const {inputTestId, iconTestId} = testId
    const {getByTestId} = await render(
      <PhoneInput name='test' accessibilityLabel='Field' testID={inputTestId} />
    )

    const iconElement = getByTestId(iconTestId)

    expect(iconElement).toBeOnTheScreen()
  })

  describe('when a copied phone number is pasted', () => {
    it('trims whitespace', async () => {
      const {inputTestId} = testId
      const onChangeTextMock = jest.fn()
      const {getByTestId} = await render(
        <PhoneInput
          name='test'
          accessibilityLabel='Field'
          testID={inputTestId}
          onChangeText={onChangeTextMock}
        />
      )
      const inputElement = getByTestId(inputTestId)
      fireEvent.changeText(inputElement, 'aaA*a 123')

      expect(onChangeTextMock).not.toHaveBeenCalledWith('aaA*a123')
    })

    it('reaches the correct format when the pasted value starts with +90', async () => {
      const {inputTestId} = testId
      const onChangeTextMock = jest.fn()
      const {getByTestId} = await render(
        <PhoneInput
          name='test'
          accessibilityLabel='Field'
          testID={inputTestId}
          onChangeText={onChangeTextMock}
        />
      )
      const inputElement = getByTestId(inputTestId)
      fireEvent.changeText(inputElement, '+90543')

      expect(onChangeTextMock).toHaveBeenCalledWith('0543')
    })
  })

  describe('a whole number pasted or autofilled', () => {
    const typeAll = async (text: string) => {
      const onChangeText = jest.fn()
      const {getByTestId} = await render(
        <PhoneInput
          name='test'
          accessibilityLabel='Field'
          testID='phone-input-test-id'
          onChangeText={onChangeText}
        />
      )
      fireEvent.changeText(getByTestId('phone-input-test-id'), text)

      return onChangeText.mock.calls[onChangeText.mock.calls.length - 1]?.[0]
    }

    it.each([
      '+90 532 123 45 67',
      '+905321234567',
      '+90 (532) 123 45 67',
      '0090 532 123 45 67',
      '905321234567',
      '0 532 123 45 67',
      '05321234567',
      '0(532) 123 45 67',
      '5321234567',
    ])('keeps all ten digits of %j', async (text) => {
      expect(await typeAll(text)).toBe('05321234567')
    })

    it('does not cut a pasted number on the native side', async () => {
      const {getByTestId} = await render(
        <PhoneInput name='test' accessibilityLabel='Field' testID='phone-input-test-id' />
      )

      // "+90 532 123 45 67" has 17 characters; the mask itself keeps the result to 16.
      expect(getByTestId('phone-input-test-id').props.maxLength).toBeUndefined()
    })

    it('keeps a smaller maxLength the app asks for', async () => {
      const {getByTestId} = await render(
        <PhoneInput
          name='test'
          accessibilityLabel='Field'
          testID='phone-input-test-id'
          maxLength={10}
        />
      )

      expect(getByTestId('phone-input-test-id').props.maxLength).toBe(10)
    })
  })
})
