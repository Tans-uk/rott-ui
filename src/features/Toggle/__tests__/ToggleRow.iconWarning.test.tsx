import React from 'react'

import {render} from '../../../__tests__/utils/testUtils'
import {ToggleRow} from '../components'

const ownWarnings = (warn: jest.SpyInstance) =>
  warn.mock.calls.filter((call) => String(call[0]).includes('pressable icon'))

describe('ToggleRow pressable icon warning', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('does not warn for a labelled or non-pressable icon', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    await render(
      <ToggleRow
        title='A'
        leftIcon={{name: 'information'}}
        rightIcon={{name: 'information', onPress: jest.fn(), accessibilityLabel: 'Info'}}
      />
    )
    expect(ownWarnings(warn)).toHaveLength(0)
  })

  it('warns once for a pressable icon without accessibilityLabel', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    const {rerenderAsync} = await render(
      <ToggleRow title='A' rightIcon={{name: 'information', onPress: jest.fn()}} />
    )
    await rerenderAsync(
      <ToggleRow title='A' leftIcon={{name: 'information', onPress: jest.fn()}} />
    )
    expect(ownWarnings(warn).map(([text]) => text)).toEqual([
      '[rott-ui] ToggleRow: a pressable icon has no accessibilityLabel, so a screen reader reads its file name or nothing; pass leftIcon.accessibilityLabel or rightIcon.accessibilityLabel.',
    ])
  })
})
