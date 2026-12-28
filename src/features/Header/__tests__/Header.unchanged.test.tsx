import React, {Profiler} from 'react'

import {renderTitleOnlyScreen, titleOnlyCases} from '../__fixtures__/titleOnlyScreen'
// The output of the sources from before a Header could be asked for Back (commit 07b4a323).
// Only the maxFontSizeMultiplier of the bar labels was added since, and the element that set the
// system bars, which draws nothing now, and the two empty containers for toasts went.
import recorded from '../__fixtures__/titleOnlyScreen.json'
import {act, render} from '../../../__tests__/utils/testUtils'
import {resetPosture} from '../../../layout/__fixtures__/postures'
import {Container} from '../../Container'
import {Header} from '../components'

afterEach(async () => {
  await act(async () => resetPosture())
})

describe('a Header with a free left side that nobody asks for Back', () => {
  it.each(titleOnlyCases)('renders what it did before: %s', async (name) => {
    expect(await renderTitleOnlyScreen(name)).toEqual(recorded[name])
  })

  it('is not rendered again for having room', async () => {
    const onRender = jest.fn()
    await render(
      <Container>
        <Profiler id='header' onRender={onRender}>
          <Header title='Title' />
        </Profiler>
      </Container>
    )

    expect(onRender).toHaveBeenCalledTimes(1)
  })
})
