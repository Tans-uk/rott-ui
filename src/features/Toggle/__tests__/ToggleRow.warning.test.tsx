import React from 'react'

import {Text} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {ToggleRow} from '../components'

const ownWarnings = (warn: jest.SpyInstance) =>
  warn.mock.calls.filter((call) => String(call[0]).includes('ToggleRow'))

// Own file: the warning is gated by a module-level flag, so the order of these tests matters
// and no other test file may render an element title here.
describe('ToggleRow element title warning', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('does not warn when accessibilityLabel is given', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    await render(<ToggleRow title={<Text>Custom</Text>} accessibilityLabel='Custom' />)
    expect(ownWarnings(warn)).toHaveLength(0)
  })

  it('gives a numeric title a label and does not warn', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    const {getByTestId} = await render(<ToggleRow title={42 as any} />)
    expect(getByTestId('toggle-row').props.accessibilityLabel).toBe('42')
    expect(ownWarnings(warn)).toHaveLength(0)
  })

  it('warns once per process for an element title without accessibilityLabel', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    const {rerenderAsync} = await render(<ToggleRow title={<Text>Custom</Text>} />)
    await rerenderAsync(<ToggleRow title={<Text>Custom</Text>} />)
    await render(<ToggleRow title={<Text>Another</Text>} />)
    expect(ownWarnings(warn)).toHaveLength(1)
  })
})
