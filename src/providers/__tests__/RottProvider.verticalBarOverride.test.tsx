import React from 'react'

import NativeRottScreen from '../../specs/NativeRottScreen'
import {RottProvider} from '../RottProvider'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../providers')
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
jest.mock('rott.config', () => ({config: {layout: {sideBar: 'off'}}}), {virtual: true})
jest.mock('../../specs/NativeRottScreen', () => ({
  __esModule: true,
  default: {
    getState: jest.fn(() => null),
    onScreenChange: jest.fn(() => ({remove() {}})),
    setVerticalBarDisabled: jest.fn(),
  },
}))

describe("RottProvider and the system's vertical bar: 'off' in rott.config", () => {
  it('beats the provider, and native is told once, at import', async () => {
    const {setVerticalBarDisabled} = NativeRottScreen!
    expect(setVerticalBarDisabled).toHaveBeenCalledTimes(1)

    await renderAsync(<RottProvider config={{layout: {sideBar: 'auto'}}} />)

    expect(jest.mocked(setVerticalBarDisabled).mock.calls).toEqual([[true]])
  })
})
