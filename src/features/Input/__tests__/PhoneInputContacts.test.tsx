import React from 'react'

import {PermissionsAndroid, Platform} from 'react-native'

import {act, fireEvent, render} from '../../../__tests__/utils/testUtils'
import {PhoneInput} from '../components'
import {pickPhoneNumber} from '../utils/pickPhoneNumber'

jest.mock('../utils/pickPhoneNumber', () => ({pickPhoneNumber: jest.fn()}))

const pick = jest.mocked(pickPhoneNumber)
const FIELD = 'phone-input-test-id'

/** Types a number, then presses the contacts icon. Only the calls after the press are reported. */
const typeAndPick = async () => {
  const onChangeText = jest.fn()
  const {getByTestId} = await render(
    <PhoneInput name='phone' accessibilityLabel='Field' onChangeText={onChangeText} />
  )
  await act(async () => fireEvent.changeText(getByTestId(FIELD), '05321234567'))
  onChangeText.mockClear()

  await act(async () => fireEvent.press(getByTestId('input-field-right-icon')))
  expect(pick).toHaveBeenCalledTimes(1)

  return {shown: getByTestId(FIELD).props.value, onChangeText}
}

describe('Phone Input -> contacts icon', () => {
  const originalOS = Platform.OS

  beforeEach(() => {
    pick.mockReset()
  })

  afterEach(() => {
    Platform.OS = originalOS
    jest.restoreAllMocks()
  })

  it.each([
    ['the pick fails', () => Promise.reject(new Error('No app to open'))],
    ['the pick is cancelled', () => Promise.resolve(null)],
    ['the picked number is empty', () => Promise.resolve('')],
    ['the picked number has no digits', () => Promise.resolve('---')],
  ])('keeps the typed number when %s', async (_name, result) => {
    pick.mockImplementation(result)
    const {shown, onChangeText} = await typeAndPick()

    expect(shown).toBe('0(532) 123 45 67')
    expect(onChangeText).not.toHaveBeenCalled()
  })

  it.each(['ios', 'android'] as const)(
    'replaces the typed number with the picked one on %s, without a permission',
    async (os) => {
      Platform.OS = os
      const permission = jest.spyOn(PermissionsAndroid, 'request')
      pick.mockResolvedValue('+90 555 987 65 43')
      const {shown, onChangeText} = await typeAndPick()

      expect(shown).toBe('0(555) 987 65 43')
      expect(onChangeText).toHaveBeenCalledTimes(1)
      expect(onChangeText).toHaveBeenCalledWith('05559876543')
      expect(permission).not.toHaveBeenCalled()
    }
  )
})
