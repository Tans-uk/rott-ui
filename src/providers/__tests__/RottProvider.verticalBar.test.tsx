import React from 'react'

import type {ThemeConfig} from '../../models'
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

const calls = () => jest.mocked(NativeRottScreen!.setVerticalBarDisabled).mock.calls
const app = (sideBar?: NonNullable<ThemeConfig['layout']>['sideBar']) => (
  <RottProvider config={sideBar && {layout: {sideBar}}} />
)

describe("RottProvider and the system's vertical bar", () => {
  // One test: what native was last told outlives a provider, as in an app.
  it('tells native the choice when it mounts, and then only when it changes', async () => {
    expect(calls()).toEqual([])

    // Also for the default: native may remember 'off' from the last run.
    const {rerenderAsync, unmountAsync} = await renderAsync(app())
    expect(calls()).toEqual([[false]])

    await rerenderAsync(app('off'))
    expect(calls()).toEqual([[false], [true]])

    await rerenderAsync(app('off'))
    expect(calls()).toHaveLength(2)

    await rerenderAsync(app('auto'))
    expect(calls()).toEqual([[false], [true], [false]])

    await rerenderAsync(app())
    await unmountAsync()
    await renderAsync(app('auto'))
    expect(calls()).toHaveLength(3)
  })
})
