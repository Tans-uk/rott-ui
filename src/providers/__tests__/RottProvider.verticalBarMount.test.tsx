import React from 'react'

import NativeRottScreen from '../../specs/NativeRottScreen'
import {RottProvider} from '../RottProvider'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../providers')
jest.unmock('../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
jest.mock('rott.config', () => ({config: {}}), {virtual: true})
jest.mock('../../specs/NativeRottScreen', () => ({
  __esModule: true,
  default: {
    getState: jest.fn(() => null),
    onScreenChange: jest.fn(() => ({remove() {}})),
    setVerticalBarDisabled: jest.fn(),
  },
}))

describe("RottProvider and the system's vertical bar: mounted with 'off'", () => {
  // A `false` before it would undo the 'off' native remembers, and move the status area at every
  // launch. In a file of its own: the store must not have told native anything yet.
  it("tells native 'off' and nothing before it", async () => {
    await renderAsync(<RottProvider config={{layout: {sideBar: 'off'}}} />)

    expect(jest.mocked(NativeRottScreen!.setVerticalBarDisabled).mock.calls).toEqual([[true]])
  })
})
