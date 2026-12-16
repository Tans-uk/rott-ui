import React from 'react'

import {StyleSheet} from 'react-native'

import {contrast} from '../../../__tests__/utils/contrast'
import {render} from '../../../__tests__/utils/testUtils'
import {InputValidation} from '../components/InputValidation/components/InputValidation'

describe('InputValidation -> readable message', () => {
  it.each(['danger', 'warning', 'secondary', 'info', 'success'] as const)(
    'message on %s reaches 4.5:1',
    async (variant) => {
      const {getByTestId, getByText} = await render(
        <InputValidation {...({testID: 'v'} as object)} name='x' variant={variant} message='Msg' />
      )
      const background = StyleSheet.flatten(getByTestId('v').props.style).backgroundColor
      const color = StyleSheet.flatten(getByText('Msg').props.style).color

      expect(contrast(background, color)).toBeGreaterThanOrEqual(4.5)
    }
  )
})
