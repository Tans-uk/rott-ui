import React from 'react'

import {Text} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {ToggleRow} from '../components'

const ownWarnings = (warn: jest.SpyInstance) =>
  warn.mock.calls.filter((call) => String(call[0]).includes('ToggleRow'))

// Own file: the warnings are gated by module-level flags, so each file gets a fresh process state.
describe('ToggleRow dev warnings', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('warns for a LabelProps title with element children and no accessibilityLabel', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    await render(<ToggleRow title={{children: <Text>X</Text>}} />)
    expect(ownWarnings(warn)).toHaveLength(1)
  })
})
