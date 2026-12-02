import React from 'react'

import {render} from '../../../__tests__/utils/testUtils'
import {Alert} from '../components'

// Own file on purpose: the warning is logged once per module registry, so this test needs a fresh one.
describe('Alert autoDismissMs without onClose', () => {
  it('warns once across two renders', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined)
    const element = <Alert text='Message' size='full' variant='warning' autoDismissMs={3000} />
    const view = await render(element)

    await view.rerenderAsync(element)
    // The harness also logs an unrelated SafeAreaView deprecation, so count only ours.
    const ours = warn.mock.calls.filter(([message]) => String(message).includes('autoDismissMs'))

    expect(ours).toHaveLength(1)
    warn.mockRestore()
  })
})
