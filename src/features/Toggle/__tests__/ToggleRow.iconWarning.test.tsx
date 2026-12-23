import React from 'react'

import {render} from '../../../__tests__/utils/testUtils'
import {resetWarnUnnamed} from '../../../utils/warnUnnamed'
import {ToggleRow} from '../components'

const ownWarnings = (warn: jest.SpyInstance) =>
  warn.mock.calls.filter((call) => String(call[0]).includes('pressable icon'))

describe('ToggleRow pressable icon warning', () => {
  beforeEach(() => resetWarnUnnamed())

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it.each(['Info', ''])('does not warn for an icon labelled %j or not pressable', async (label) => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    await render(
      <ToggleRow
        title='A'
        leftIcon={{name: 'information'}}
        rightIcon={{name: 'information', onPress: jest.fn(), accessibilityLabel: label}}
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
      '[rott-ui] ToggleRow: a pressable icon has no accessibilityLabel, so it has no name for screen readers and is not offered as an action of the row; pass leftIcon.accessibilityLabel or rightIcon.accessibilityLabel.',
    ])
  })
})
