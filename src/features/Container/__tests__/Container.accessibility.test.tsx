import React from 'react'

import {fireEvent, render} from '../../../__tests__/utils/testUtils'
import {setActiveLanguage} from '../../../libs/i18n/utils/activeLanguage'
import {RottProvider} from '../../../providers'
import {Container} from '../components'

// The Container must read the live themeConfig, not the setup's static copy.
jest.unmock('../../../providers')
jest.mock('rott.config', () => ({config: {}}), {virtual: true})

const inLanguage = (name: string, ui: React.ReactElement) => (
  <RottProvider config={{options: {language: {name}}}}>{ui}</RottProvider>
)

afterEach(() => setActiveLanguage('en-US'))

describe('the closeOnClick scrim for screen readers', () => {
  it('is a button named Close that goes back', async () => {
    const goBack = jest.fn()
    const {getByRole} = await render(
      <RottProvider config={{goBack}}>
        <Container closeOnClick />
      </RottProvider>,
      {wrapper: undefined}
    )

    fireEvent.press(getByRole('button', {name: 'Close'}))

    expect(goBack).toHaveBeenCalledTimes(1)
  })

  it('follows the language when it changes', async () => {
    // The same element both times: only the language tells the Container to render again.
    const ui = <Container closeOnClick />
    const view = await render(inLanguage('en-US', ui), {wrapper: undefined})
    expect(view.getByRole('button', {name: 'Close'})).toBeOnTheScreen()

    await view.rerenderAsync(inLanguage('tr-TR', ui))
    expect(view.getByRole('button', {name: 'Kapat'})).toBeOnTheScreen()
  })
})
