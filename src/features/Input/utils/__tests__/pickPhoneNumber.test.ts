import {createElement} from 'react'

import {render} from '../../../../__tests__/utils/testUtils'
import {resetWarnOnce} from '../../../../utils/warnOnce'
import {Input} from '../../components'
import {pickPhoneNumber} from '../pickPhoneNumber'

let mockModule: {pickPhoneNumber: jest.Mock} | null = null

jest.mock('../../../../specs/NativeRottContacts', () => ({
  __esModule: true,
  get default() {
    return mockModule
  },
}))

/** Puts a module in place whose picker ends with this. */
const moduleWith = (pick: () => Promise<string | null>) => {
  mockModule = {pickPhoneNumber: jest.fn(pick)}
}

describe('pickPhoneNumber', () => {
  let warn: jest.SpyInstance
  let error: jest.SpyInstance

  // React Native itself warns once about a deprecated export, so only the library's lines count.
  const libraryWarnings = () =>
    warn.mock.calls.map(([text]) => text).filter((text) => `${text}`.startsWith('[rott-ui]'))

  beforeEach(() => {
    resetWarnOnce()
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    error = jest.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    warn.mockRestore()
    error.mockRestore()
  })

  it('gives the number of the module', async () => {
    moduleWith(async () => '+90 532 123 45 67')

    await expect(pickPhoneNumber()).resolves.toBe('+90 532 123 45 67')
    expect(mockModule?.pickPhoneNumber).toHaveBeenCalledTimes(1)
    expect(warn).not.toHaveBeenCalled()
  })

  it('gives null when the module gives null', async () => {
    moduleWith(async () => null)

    await expect(pickPhoneNumber()).resolves.toBeNull()
  })

  it('rejects when the module rejects', async () => {
    const failure = new Error('No app to open')
    moduleWith(() => Promise.reject(failure))

    await expect(pickPhoneNumber()).rejects.toBe(failure)
    expect(warn).not.toHaveBeenCalled()
  })

  describe('without the module', () => {
    beforeEach(() => {
      // The real spec file, as an app's own Jest run and an app that was not rebuilt read it.
      mockModule = jest.requireActual('../../../../specs/NativeRottContacts').default
      expect(mockModule).toBeNull()
    })

    it('rejects, and warns once for two calls', async () => {
      await expect(pickPhoneNumber()).rejects.toThrow('RottContacts')
      await expect(pickPhoneNumber()).rejects.toThrow('RottContacts')

      const warnings = libraryWarnings()
      expect(warnings).toHaveLength(1)
      expect(warnings[0]).toMatch(/^\[rott-ui\] Input: /)
      expect(warnings[0]).toContain('pod install')
      expect(warnings[0]).toContain('rebuild the app')
    })

    it('drawing a phone field neither throws nor warns', async () => {
      const {getByTestId} = await render(
        createElement(Input, {type: 'phone', name: 'phone', label: 'Phone'})
      )

      expect(getByTestId('input-field-right-icon')).toBeTruthy()
      expect(libraryWarnings()).toEqual([])
      expect(error).not.toHaveBeenCalled()
    })
  })
})
