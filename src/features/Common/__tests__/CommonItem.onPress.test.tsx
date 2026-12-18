import React from 'react'

import {fireEvent, render} from '../../../__tests__/utils/testUtils'
import {CommonItem} from '../components'

describe('CommonItem onPress', () => {
  // The type check is the test: a handler that returns a value, such as the id a toast call
  // returns, did not compile while onPress had to return void or a Promise of it.
  it('takes a handler that returns a value, and calls it with the value', async () => {
    const showToast = jest.fn((value?: string) => `toast-${value}`)
    const {getByTestId} = await render(
      <CommonItem testID='row' title='Bills' value='bills' onPress={(value) => showToast(value)} />
    )

    fireEvent.press(getByTestId('row'))

    expect(showToast).toHaveBeenCalledWith('bills')
    expect(showToast).toHaveReturnedWith('toast-bills')
  })
})
