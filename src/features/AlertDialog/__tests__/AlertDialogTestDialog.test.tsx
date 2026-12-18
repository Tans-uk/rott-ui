import React from 'react'

import {render} from '../../../__tests__/utils/testUtils'
import {setActiveLanguage} from '../../../libs/i18n/utils/activeLanguage'
import {RottProvider} from '../../../providers'
import {AlertDialog} from '../index'

import {act} from '@testing-library/react-native'

const inLanguage = (language: string) => (
  <RottProvider config={{options: {language: {name: language}}}}>{null}</RottProvider>
)

describe('AlertDialog.test()', () => {
  afterEach(() => {
    act(() => AlertDialog.hide())
    setActiveLanguage('en-US')
  })

  it('shows its texts in English', async () => {
    const {findByText} = await render(inLanguage('en-US'), {wrapper: undefined})

    act(() => AlertDialog.test())

    expect(await findByText('Test area')).toBeOnTheScreen()
  })

  it('shows its texts in Turkish', async () => {
    const {findByText} = await render(inLanguage('tr-TR'), {wrapper: undefined})

    act(() => AlertDialog.test())

    expect(await findByText('Test Alanı')).toBeOnTheScreen()
  })
})
