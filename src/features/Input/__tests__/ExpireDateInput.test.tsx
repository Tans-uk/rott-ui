import React, {useState} from 'react'

import {act, fireEvent, render, screen, userEvent} from '../../../__tests__/utils/testUtils'
import {ExpireDateInput} from '../components'

describe('ExpireDate Input -> Custom Input', () => {
  const inputTestId = 'input-test-id'

  it('matches the snapshot on first render', async () => {
    const renderedInput = await render(
      <ExpireDateInput name='test' accessibilityLabel='Field' testID={inputTestId} />
    )

    expect(renderedInput).toMatchSnapshot()
  })

  it('leaves the content empty on first render', async () => {
    const {getByTestId} = await render(
      <ExpireDateInput name='test' accessibilityLabel='Field' testID={inputTestId} />
    )

    const expireDateInputElement = getByTestId(inputTestId)

    expect(expireDateInputElement).toHaveProp('value', '')
  })

  it('accepts only digits', async () => {
    const onChangeTextMock = jest.fn()
    const {getByTestId} = await render(
      <ExpireDateInput
        name='test'
        accessibilityLabel='Field'
        testID={inputTestId}
        onChangeText={onChangeTextMock}
      />
    )

    let expireDateInputElement = getByTestId(inputTestId)
    fireEvent.changeText(expireDateInputElement, '12/A*a134')

    expect(onChangeTextMock).not.toHaveBeenCalledWith('12/A*a134')
  })

  it('clamps MM to 12 when an MMYY value carries a month above 12', async () => {
    const onChangeTextMock = jest.fn()
    const {getByTestId} = await render(
      <ExpireDateInput
        name='test'
        accessibilityLabel='Field'
        testID={inputTestId}
        onChangeText={onChangeTextMock}
      />
    )

    let expireDateInputElement = getByTestId(inputTestId)
    fireEvent.changeText(expireDateInputElement, '23')

    expect(onChangeTextMock).toHaveBeenCalledWith('12')
  })

  it('bumps YY to the current year when the MMYY value is in the past', async () => {
    const onChangeTextMock = jest.fn()
    const {getByTestId} = await render(
      <ExpireDateInput
        name='test'
        accessibilityLabel='Field'
        testID={inputTestId}
        onChangeText={onChangeTextMock}
      />
    )

    let expireDateInputElement = getByTestId(inputTestId)
    fireEvent.changeText(expireDateInputElement, '10/15')

    const currentYY = new Date().getFullYear() % 100
    expect(onChangeTextMock).toHaveBeenCalledWith(`10${currentYY}`)
  })

  it('returns the answer in MMYY form', async () => {
    const onChangeTextMock = jest.fn()
    const {getByTestId} = await render(
      <ExpireDateInput
        name='test'
        accessibilityLabel='Field'
        testID={inputTestId}
        onChangeText={onChangeTextMock}
      />
    )

    let expireDateInputElement = getByTestId(inputTestId)
    fireEvent.changeText(expireDateInputElement, '09/28')

    expect(onChangeTextMock).toHaveBeenCalledWith('0928')
  })

  it('shows the number-pad keyboard when the expiry date input renders', async () => {
    const {getByTestId} = await render(
      <ExpireDateInput name='test' accessibilityLabel='Field' testID={inputTestId} />
    )

    const expireDateInputElement = getByTestId(inputTestId)

    expect(expireDateInputElement.props.keyboardType).toBe('number-pad')
  })
  describe('without a value (uncontrolled)', () => {
    it('keeps what is typed and shows it through the mask', async () => {
      const onChangeTextMock = jest.fn()
      const user = userEvent.setup()
      await render(
        <ExpireDateInput
          name='test'
          accessibilityLabel='Field'
          testID={inputTestId}
          onChangeText={onChangeTextMock}
        />
      )

      await user.type(screen.getByTestId(inputTestId), '0938')

      expect(screen.getByTestId(inputTestId)).toHaveProp('value', '09/38')
      expect(onChangeTextMock).toHaveBeenLastCalledWith('0938')
      expect(onChangeTextMock).toHaveBeenCalledTimes(4)
    })

    it('shows the MMYY it reports, as a parent passing it back would', async () => {
      const onChangeTextMock = jest.fn()
      const user = userEvent.setup()
      await render(
        <ExpireDateInput
          name='test'
          accessibilityLabel='Field'
          testID={inputTestId}
          onChangeText={onChangeTextMock}
        />
      )

      await user.type(screen.getByTestId(inputTestId), '13')

      expect(onChangeTextMock).toHaveBeenLastCalledWith('12')
      expect(screen.getByTestId(inputTestId)).toHaveProp('value', '12')
    })
  })

  describe('with a null value', () => {
    it('does not crash and keeps what is typed', async () => {
      const user = userEvent.setup()
      await render(
        <ExpireDateInput
          name='test'
          accessibilityLabel='Field'
          testID={inputTestId}
          value={null as unknown as string}
        />
      )

      await user.type(screen.getByTestId(inputTestId), '0938')

      expect(screen.getByTestId(inputTestId)).toHaveProp('value', '09/38')
    })
  })

  describe('with a value (controlled)', () => {
    it('shows the value and ignores typing the parent does not pass back', async () => {
      const onChangeTextMock = jest.fn()
      const user = userEvent.setup()
      await render(
        <ExpireDateInput
          name='test'
          accessibilityLabel='Field'
          testID={inputTestId}
          value='09'
          onChangeText={onChangeTextMock}
        />
      )

      await user.type(screen.getByTestId(inputTestId), '3')

      expect(onChangeTextMock).toHaveBeenLastCalledWith('093')
      expect(screen.getByTestId(inputTestId)).toHaveProp('value', '09')
    })

    it('follows the parent when it clears the value after typing', async () => {
      const user = userEvent.setup()
      let clear = () => {}
      const Parent = () => {
        const [value, setValue] = useState('')
        clear = () => setValue('')

        return (
          <ExpireDateInput
            name='test'
            accessibilityLabel='Field'
            testID={inputTestId}
            value={value}
            onChangeText={setValue}
          />
        )
      }
      await render(<Parent />)

      await user.type(screen.getByTestId(inputTestId), '0938')
      expect(screen.getByTestId(inputTestId)).toHaveProp('value', '09/38')

      await act(async () => clear())
      expect(screen.getByTestId(inputTestId)).toHaveProp('value', '')
    })
  })
})
