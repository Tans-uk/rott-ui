import React from 'react'

import {render} from '../../../__tests__/utils/testUtils'
import {Alert} from '../components'

// Own file on purpose: the warning is logged once per module registry, so this test needs a fresh one.
describe('Alert rightIcon with onClose', () => {
  it('warns once across two renders', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined)
    const element = (
      <Alert
        text='Message'
        size='full'
        variant='warning'
        onClose={jest.fn()}
        rightIcon={{name: 'warning-error'}}
      />
    )
    const view = await render(element)

    await view.rerenderAsync(element)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0]?.[0]).toContain('rightIcon')
    warn.mockRestore()
  })
})
