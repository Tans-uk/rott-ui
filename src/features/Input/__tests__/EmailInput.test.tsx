import React from 'react'

import {fireEvent, render} from '../../../__tests__/utils/testUtils'
import {EmailInput} from '../components/EmailInput'

describe('Email Input -> Custom Input', () => {
  const emailInputTestId = 'email-input-test-id'

  it('shows the new value when the value prop changes', async () => {
    const {getByTestId, rerenderAsync} = await render(
      <EmailInput name='email' accessibilityLabel='Field' value='old@example.com' />
    )

    await rerenderAsync(<EmailInput name='email' accessibilityLabel='Field' value='' />)

    expect(getByTestId(emailInputTestId)).toHaveProp('value', '')
  })

  it('clears the field when the value goes back to undefined', async () => {
    const {getByTestId, rerenderAsync} = await render(
      <EmailInput name='email' accessibilityLabel='Field' />
    )

    fireEvent.changeText(getByTestId(emailInputTestId), 'a')
    await rerenderAsync(<EmailInput name='email' accessibilityLabel='Field' value='a' />)
    fireEvent.changeText(getByTestId(emailInputTestId), 'abc@x.io')
    await rerenderAsync(<EmailInput name='email' accessibilityLabel='Field' value='abc@x.io' />)
    await rerenderAsync(<EmailInput name='email' accessibilityLabel='Field' value={undefined} />)

    expect(getByTestId(emailInputTestId)).toHaveProp('value', '')
  })

  it('keeps its own state when no value prop is given', async () => {
    const onChangeText = jest.fn()
    const {getByTestId} = await render(
      <EmailInput name='email' accessibilityLabel='Field' onChangeText={onChangeText} />
    )

    fireEvent.changeText(getByTestId(emailInputTestId), 'new@example.com')

    expect(getByTestId(emailInputTestId)).toHaveProp('value', 'new@example.com')
    expect(onChangeText).toHaveBeenCalledWith('new@example.com')
  })
})
