import React from 'react'

import {StyleSheet} from 'react-native'

import {RottProvider} from '../../../providers/RottProvider'
import display from '../../../utils/display'
import {Toggle} from '../components/Toggle'

import {renderAsync} from '@testing-library/react-native'

import {useAnimatedStyle} from 'react-native-reanimated'

jest.unmock('../../../providers')
jest.unmock('../../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
jest.mock('rott.config', () => ({config: {}}), {virtual: true})

const widths = (screen: Awaited<ReturnType<typeof renderAsync>>) =>
  screen.UNSAFE_root.findAll((node: any) => typeof node.type === 'string')
    .map((node: any) => StyleSheet.flatten(node.props.style)?.width)
    .filter((value: unknown) => value !== undefined)

// The element is created once, so only a subscription to the provider re-renders the Toggle.
const toggle = <Toggle testID='t' isOn />
const ui = (referenceDevice?: {width: number; height: number}) => (
  <RottProvider config={referenceDevice ? {referenceDevice} : undefined}>{toggle}</RottProvider>
)

describe('Toggle -> reference device', () => {
  it('resizes a mounted Toggle with unchanged props when the reference device changes', async () => {
    const screen = await renderAsync(ui())
    const defaultTrack = display.px(64)
    const defaultWheel = display.px(23)
    expect(widths(screen)).toEqual(expect.arrayContaining([defaultTrack, defaultWheel]))

    await screen.rerenderAsync(ui({width: 780, height: 1688}))

    const track = display.px(64)
    const wheel = display.px(23)
    expect(track).not.toBe(defaultTrack)
    expect(widths(screen)).toEqual(expect.arrayContaining([track, wheel]))
    expect(widths(screen)).not.toContain(defaultTrack)
  })

  it('moves the thumb margin range with the reference device', async () => {
    const screen = await renderAsync(ui())
    await screen.rerenderAsync(ui({width: 780, height: 1688}))

    const calls = (useAnimatedStyle as jest.Mock).mock.calls
    const deps = calls.map((call) => call[1]).filter((dependencies) => dependencies?.length === 1)

    // The last dependency is the margin range of the new reference device.
    expect(deps[deps.length - 1][0]).toEqual([display.px(4), display.px(36)])
  })

  it('keeps the same margin range array while the config is unchanged', async () => {
    const screen = await renderAsync(ui({width: 780, height: 1688}))
    const ranges = () =>
      (useAnimatedStyle as jest.Mock).mock.calls
        .map((call) => call[1])
        .filter((dependencies) => dependencies?.length === 1)
        .map((dependencies) => dependencies[0])

    const before = ranges()
    const last = before[before.length - 1]
    await screen.rerenderAsync(ui({width: 780, height: 1688}))
    const after = ranges()

    expect(after[after.length - 1]).toBe(last)
  })
})
