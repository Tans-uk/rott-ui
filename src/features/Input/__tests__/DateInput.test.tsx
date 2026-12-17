import React from 'react'

import {act, fireEvent, render, waitFor} from '../../../__tests__/utils/testUtils'
import {setActiveLanguage} from '../../../libs/i18n/utils/activeLanguage'
import {ModalIdEnum} from '../../../models'
import {RottProvider} from '../../../providers'
import {Modal, modalRef} from '../../Modal'
import {DateInput, Input} from '../components'

import {startOfDay} from 'date-fns'

describe('Date Input -> Custom Input', () => {
  const dateInputTestId = 'date-input-test-id'
  const dateInputValueContainerTestId = 'date-input-value-container'
  const dateInputConfirmButtonTestId = 'date-input-confirm-button'
  const dateInputClearmButtonTestId = 'date-input-clear-button'
  const dateInputModalTestId = 'date-input-modal'
  const currentDate = new Date()

  it('matches the snapshot on first render', async () => {
    const renderedDateInput = await render(
      <DateInput name='test' testID={dateInputTestId} date={currentDate} />
    )

    expect(renderedDateInput).toMatchSnapshot()
  })

  it('opens the date input as a modal when tapped', async () => {
    const {getByTestId} = await render(<DateInput name='test' date={currentDate} />)

    const dateInputValueContainer = getByTestId(dateInputValueContainerTestId)
    fireEvent.press(dateInputValueContainer)

    const dateInputModal = getByTestId(dateInputModalTestId)
    expect(dateInputModal).toBeVisible()
  })

  it('hides the clear button when the date input does not have allowClear.', async () => {
    const {getByTestId, queryByTestId} = await render(<DateInput name='test' date={currentDate} />)

    const dateInputValueContainer = getByTestId(dateInputValueContainerTestId)
    fireEvent.press(dateInputValueContainer)

    const clearButton = queryByTestId(dateInputClearmButtonTestId)
    expect(clearButton).toBeNull()
  })

  it('clears the value when the Clear button is tapped and the date input has allowClear.', async () => {
    const onDateChangeMock = jest.fn()
    const {getByTestId, queryByTestId} = await render(
      <DateInput
        name='test'
        value={currentDate.toDateString()} // Fix: Pass a valid date value in the format 'YYYY-MM-DD'.
        date={currentDate}
        mode='date'
        allowClear
        onDateChange={onDateChangeMock}
      />
    )

    const dateInputValueContainer = getByTestId(dateInputValueContainerTestId)
    fireEvent.press(dateInputValueContainer)
    const modalElement = getByTestId(dateInputModalTestId)
    expect(modalElement).toBeVisible()
    await waitFor(() => {
      const dateInput = getByTestId(dateInputTestId)
      expect(dateInput).toBeOnTheScreen()
      expect(dateInput).toHaveProp('date')
    })
    const clearButton = getByTestId(dateInputClearmButtonTestId)
    fireEvent.press(clearButton)

    const modalShouldNotVisible = queryByTestId(dateInputModalTestId)
    expect(modalShouldNotVisible).not.toBeOnTheScreen()
  })

  it('renders the date input in date mode', async () => {
    const {getByTestId} = await render(<DateInput name='test' mode='date' />)

    const dateInputValueContainer = getByTestId(dateInputValueContainerTestId)
    fireEvent.press(dateInputValueContainer)

    await waitFor(() => {
      const dateInput = getByTestId(dateInputTestId)
      expect(dateInput).toBeOnTheScreen()
      expect(dateInput).toHaveProp('mode', 'date')
    })
  })

  it('renders the date input in time mode', async () => {
    const {getByTestId} = await render(<DateInput name='test' mode='time' />)

    const dateInputValueContainer = getByTestId(dateInputValueContainerTestId)
    fireEvent.press(dateInputValueContainer)

    await waitFor(() => {
      const dateInput = getByTestId(dateInputTestId)
      expect(dateInput).toBeOnTheScreen()
      expect(dateInput).toHaveProp('mode', 'time')
    })
  })

  it('renders the date input in datetime mode', async () => {
    const {getByTestId} = await render(<DateInput name='test' mode='datetime' />)

    const dateInputValueContainer = getByTestId(dateInputValueContainerTestId)
    fireEvent.press(dateInputValueContainer)

    await waitFor(() => {
      const dateInput = getByTestId(dateInputTestId)
      expect(dateInput).toBeOnTheScreen()
      expect(dateInput).toHaveProp('mode', 'datetime')
    })
  })

  it('does not crash when confirming without onDateChange', async () => {
    const {getByTestId} = await render(<DateInput name='test' mode='date' date={currentDate} />)

    fireEvent.press(getByTestId(dateInputValueContainerTestId))

    const confirmButton = getByTestId(dateInputConfirmButtonTestId)
    expect(() => fireEvent.press(confirmButton)).not.toThrow()
  })

  it('clamps to the minimum date when an earlier day is selected.', async () => {
    const onDateChangeMock = jest.fn()
    const {getByTestId} = await render(
      <DateInput
        name='test'
        mode='date'
        date={new Date()}
        minimumDate={currentDate}
        onDateChange={onDateChangeMock}
      />
    )

    const dateInputValueContainer = getByTestId(dateInputValueContainerTestId)
    fireEvent.press(dateInputValueContainer)

    const dateInput = getByTestId(dateInputTestId)
    expect(dateInput).toBeOnTheScreen()
    await waitFor(() => {
      fireEvent(dateInput, 'onDateChange', new Date('2023.09.14'))

      setTimeout(() => {}, 150)
    })

    const confirmButton = getByTestId(dateInputConfirmButtonTestId)
    fireEvent.press(confirmButton)

    expect(onDateChangeMock).toHaveBeenCalledWith(startOfDay(currentDate))
  })

  it('clamps to the maximum date when a later day is selected.', async () => {
    const onDateChangeMock = jest.fn(() => currentDate)
    const maxDate = new Date(currentDate)
    const {getByTestId} = await render(
      <DateInput
        name='test'
        mode='date'
        date={currentDate}
        maximumDate={maxDate}
        onDateChange={onDateChangeMock}
      />
    )

    await waitFor(() => {
      const dateInputValueContainer = getByTestId(dateInputValueContainerTestId)

      fireEvent.press(dateInputValueContainer)
    })

    await waitFor(() => {
      const dateInput = getByTestId(dateInputTestId)
      expect(dateInput).toBeOnTheScreen()

      // Create a new date that's one day after the maximum date without mutating currentDate
      const futureDate = new Date(currentDate.getTime() + 24 * 60 * 60 * 1000)
      fireEvent(dateInput, 'onDateChange', futureDate)

      const confirmButton = getByTestId(dateInputConfirmButtonTestId)
      fireEvent.press(confirmButton)
    })

    expect(onDateChangeMock).toHaveBeenCalledWith(startOfDay(maxDate))
  })

  it('opens the modal date picker', async () => {
    const {getByTestId} = await render(
      <DateInput name='test' mode='modal-date' data={[{label: 'Today', value: new Date()}]} />
    )

    fireEvent.press(getByTestId(dateInputValueContainerTestId))

    expect(getByTestId('date-input-modal-picker-test-id')).toBeVisible()
  })

  it('keeps each date input on its own date', async () => {
    const onFirstDateChange = jest.fn()
    const {getAllByTestId, getByTestId} = await render(
      <>
        <DateInput
          name='first'
          mode='date'
          value='2026-01-10T12:00:00'
          onDateChange={onFirstDateChange}
        />
        <DateInput name='second' mode='date' value='2026-02-20T12:00:00' />
      </>
    )
    onFirstDateChange.mockClear()

    fireEvent.press(getAllByTestId(dateInputValueContainerTestId)[0]!)
    fireEvent.press(getByTestId(dateInputConfirmButtonTestId))

    const confirmed = onFirstDateChange.mock.calls[0]?.[0] as Date
    expect(confirmed.getMonth()).toBe(0)
    expect(confirmed.getDate()).toBe(10)
  })

  it('confirms the value it received after mounting', async () => {
    const onDateChange = jest.fn()
    const {getByTestId, rerenderAsync} = await render(
      <DateInput name='test' mode='date' onDateChange={onDateChange} />
    )
    await rerenderAsync(
      <DateInput name='test' mode='date' value='1990-05-17T12:00:00' onDateChange={onDateChange} />
    )

    fireEvent.press(getByTestId(dateInputValueContainerTestId))
    fireEvent.press(getByTestId(dateInputConfirmButtonTestId))

    const confirmed = onDateChange.mock.calls.at(-1)?.[0] as Date
    expect([confirmed.getFullYear(), confirmed.getMonth(), confirmed.getDate()]).toEqual([
      1990, 4, 17,
    ])
  })

  // Fails on a UTC parse only in time zones behind UTC: run with TZ=America/New_York to see it.
  it('reads a date-only value as that calendar day', async () => {
    const onDateChange = jest.fn()
    await render(
      <DateInput name='test' mode='date' value='2026-01-10' onDateChange={onDateChange} />
    )

    const mounted = onDateChange.mock.calls[0]?.[0] as Date
    expect([mounted.getFullYear(), mounted.getMonth(), mounted.getDate()]).toEqual([2026, 0, 10])
  })

  it('does not open the picker from the button view while disabled', async () => {
    const {getByTestId, queryByTestId} = await render(
      <DateInput name='test' mode='date' viewType='button' disabled testID='date-input-button' />
    )

    fireEvent.press(getByTestId('date-input-button'))

    expect(queryByTestId(dateInputModalTestId)).toBeNull()
  })

  describe('modalId', () => {
    const NATIVE = ModalIdEnum.NativeDatePicker
    const LIST = ModalIdEnum.DatePickerModal

    it('opens and confirms the native picker under the default id', async () => {
      const {getByTestId} = await render(<DateInput name='test' mode='date' />)

      fireEvent.press(getByTestId(dateInputValueContainerTestId))
      expect(Modal.hasModalById(NATIVE)).toBe(true)

      fireEvent.press(getByTestId(dateInputConfirmButtonTestId))
      await waitFor(() => expect(Modal.hasModalById(NATIVE)).toBe(false))
    })

    it('opens and confirms the native picker under the custom id', async () => {
      const {getByTestId} = await render(<DateInput name='test' mode='date' modalId={77} />)

      fireEvent.press(getByTestId(dateInputValueContainerTestId))
      expect(Modal.hasModalById(77)).toBe(true)
      expect(Modal.hasModalById(NATIVE)).toBe(false)

      fireEvent.press(getByTestId(dateInputConfirmButtonTestId))
      await waitFor(() => expect(Modal.hasModalById(77)).toBe(false))
    })

    it('opens the list picker under the default id', async () => {
      const {getByTestId} = await render(
        <DateInput name='test' mode='modal-date' data={[{label: 'Today', value: new Date()}]} />
      )

      fireEvent.press(getByTestId(dateInputValueContainerTestId))
      expect(Modal.hasModalById(LIST)).toBe(true)
    })

    it('opens the list picker under the custom id and swaps to the native picker under it', async () => {
      const {getByTestId, getAllByTestId} = await render(
        <DateInput
          name='test'
          mode='modal-date'
          modalId={78}
          data={[{label: 'Today', value: new Date()}]}
        />
      )

      fireEvent.press(getByTestId(dateInputValueContainerTestId))
      expect(Modal.hasModalById(78)).toBe(true)
      expect(Modal.hasModalById(LIST)).toBe(false)

      // The last list row is "select date": it hides the list and opens the native picker.
      const rows = getAllByTestId('date-input-modal-picker-item-test-id')
      fireEvent.press(rows[rows.length - 1]!)
      await waitFor(() => expect(getByTestId(dateInputModalTestId)).toBeVisible())
      expect(Modal.hasModalById(NATIVE)).toBe(false)
    })
  })

  describe('list picker height', () => {
    const LIST = ModalIdEnum.DatePickerModal
    const items = [{label: 'Today', value: new Date()}]

    const openedHeight = async (
      referenceDevice: {width: number; height: number} | undefined,
      data: typeof items
    ) => {
      const {getByTestId} = await render(<DateInput name='test' mode='modal-date' data={data} />, {
        wrapper: ({children}: {children: React.ReactNode}) => (
          <RottProvider config={referenceDevice ? {referenceDevice} : undefined}>
            {children}
          </RottProvider>
        ),
      })
      fireEvent.press(getByTestId(dateInputValueContainerTestId))
      // Lets the list finish its own updates before the test ends.
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0))
      })

      return modalRef.current?.modals.find((modal) => modal.id === LIST)?.height as number
    }

    it('keeps the default reference result: 3 rows of 52 plus the header, as a percentage of 844', async () => {
      const height = await openedHeight(undefined, items)

      // 12.1 + 156 / 8.44 before the reference height was read from the config
      expect(Math.abs(height - (12.1 + 156 / 8.44))).toBeLessThan(0.05)
    })

    it('follows the configured reference height', async () => {
      const height = await openedHeight({width: 430, height: 932}, items)

      expect(height).toBeCloseTo((102 + 156) / 9.32, 5)
    })

    it('caps at 100', async () => {
      const many = Array.from({length: 40}, (_, index) => ({
        label: `Day ${index}`,
        value: new Date(),
      }))

      expect(await openedHeight(undefined, many)).toBe(100)
    })
  })
})

describe('Date Input -> default placeholder', () => {
  const inLanguage = (language: string, ui: React.ReactElement) => (
    <RottProvider config={{options: {language: {name: language}}}}>{ui}</RottProvider>
  )

  afterEach(() => {
    setActiveLanguage('en-US')
  })

  it('is English by default', async () => {
    const {getByText} = await render(<DateInput name='test' />)

    expect(getByText('Select a date')).toBeOnTheScreen()
  })

  it('follows the language when it changes', async () => {
    const {getByText, rerenderAsync} = await render(
      inLanguage('en-US', <DateInput name='test' />),
      {
        wrapper: undefined,
      }
    )
    expect(getByText('Select a date')).toBeOnTheScreen()

    await rerenderAsync(inLanguage('tr-TR', <DateInput name='test' />))

    expect(getByText('Lütfen bir tarih seçiniz')).toBeOnTheScreen()
  })

  it('is translated on the button view too', async () => {
    const {getByText} = await render(
      inLanguage('tr-TR', <DateInput name='test' viewType='button' />),
      {
        wrapper: undefined,
      }
    )

    expect(getByText('Lütfen bir tarih seçiniz')).toBeOnTheScreen()
  })

  it('gives way to an explicit placeholder', async () => {
    const {getByText, queryByText} = await render(
      inLanguage('tr-TR', <DateInput name='test' placeholder='Pick a day' />),
      {wrapper: undefined}
    )

    expect(getByText('Pick a day')).toBeOnTheScreen()
    expect(queryByText('Lütfen bir tarih seçiniz')).toBeNull()
  })

  describe('accessibility of the field', () => {
    it('is a button named by the input label, with the shown date as its value', async () => {
      const {getByRole} = await render(
        <Input
          name='birth'
          type='date'
          label='Birth date'
          value='2024-01-31T00:00:00.000Z'
          onDateChange={() => {}}
        />
      )

      const field = getByRole('button', {name: 'Birth date'})
      expect(field.props.testID).toBe('date-input-value-container')
      expect(field.props.accessibilityValue?.text).toBeTruthy()
    })

    it("takes the app's accessibilityLabel over the label", async () => {
      const {getByRole} = await render(
        <Input
          name='birth'
          type='date'
          label='Birth date'
          accessibilityLabel='Date of birth'
          onDateChange={() => {}}
        />
      )

      expect(getByRole('button', {name: 'Date of birth'}).props.testID).toBe(
        'date-input-value-container'
      )
    })

    it('without a label, is named by its placeholder', async () => {
      const {getByRole} = await render(
        <DateInput name='d' placeholder='Pick a day' onDateChange={() => {}} />
      )

      expect(getByRole('button', {name: 'Pick a day'})).toBeTruthy()
    })
  })
})
