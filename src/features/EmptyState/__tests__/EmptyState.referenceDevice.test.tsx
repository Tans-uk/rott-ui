import React from 'react'

import {StyleSheet} from 'react-native'

import {RottProvider} from '../../../providers/RottProvider'
import display from '../../../utils/display'
import {EmptyState} from '../components'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../../providers')
jest.unmock('../../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
jest.mock('rott.config', () => ({config: {}}), {virtual: true})

const maxWidths = (screen: Awaited<ReturnType<typeof renderAsync>>) =>
  screen.UNSAFE_root.findAll((node: any) => typeof node.type === 'string')
    .map((node: any) => StyleSheet.flatten(node.props.style)?.maxWidth)
    .filter((value: unknown) => value !== undefined)

const ui = (referenceDevice?: {width: number; height: number}) => (
  <RottProvider config={referenceDevice ? {referenceDevice} : undefined}>
    <EmptyState
      icon={() => null}
      title='Title'
      description='Description'
      action={{text: 'Go', onPress: () => {}}}
    />
  </RottProvider>
)

describe('EmptyState -> reference device', () => {
  it('scales the description and button widths with the provider reference device', async () => {
    const screen = await renderAsync(ui())
    const defaultPx = display.px(280)
    expect(
      maxWidths(screen).filter((value: unknown) => value === defaultPx).length
    ).toBeGreaterThan(1)

    await screen.rerenderAsync(ui({width: 780, height: 1688}))
    const customPx = display.px(280)

    expect(customPx).not.toBe(defaultPx)
    // the description (icon layout) and the primary button
    expect(maxWidths(screen).filter((value: unknown) => value === customPx).length).toBeGreaterThan(
      1
    )
    expect(maxWidths(screen)).not.toContain(defaultPx)
  })
})
