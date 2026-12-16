import React from 'react'

import {StyleSheet} from 'react-native'

import {RottProvider} from '../../../providers/RottProvider'
import display from '../../../utils/display'
import {FormContainer} from '../../FormContainer'
import {ListSkeletonItem} from '../../List/components/ListSkeletonItem'
import {CommonItem} from '../components/CommonItem'
import {CommonItemContainer} from '../components/CommonItemContainer'

import {renderAsync} from '@testing-library/react-native'

jest.unmock('../../../providers')
jest.unmock('../../../theme')
jest.mock('@rott-consumer-assets', () => ({images: {}, icons: {}}), {virtual: true})
jest.mock('rott.config', () => ({config: {}}), {virtual: true})

const heights = (screen: Awaited<ReturnType<typeof renderAsync>>) =>
  screen.UNSAFE_root.findAll((node: any) => typeof node.type === 'string')
    .map((node: any) => StyleSheet.flatten(node.props.style)?.height)
    .filter((value: unknown) => value !== undefined)

const ui = (child: React.ReactElement, referenceDevice?: {width: number; height: number}) => (
  <RottProvider config={referenceDevice ? {referenceDevice} : undefined}>{child}</RottProvider>
)

// The element is created once, so a memo component sees unchanged props on every rerender.
describe.each([
  ['CommonItem', <CommonItem key='a' height={60} title='Title' />, 60],
  ['CommonItemContainer', <CommonItemContainer key='b' height={60} />, 60],
  ['ListSkeletonItem', <ListSkeletonItem key='c' />, 71],
  ['FormContainer', <FormContainer key='d' marginTop={60} />, undefined],
])('%s -> reference device', (_name, element, referenceHeight) => {
  it('re-renders with unchanged props when the provider reference device changes', async () => {
    const screen = await renderAsync(ui(element))
    const defaultHeight = referenceHeight && display.normalize(referenceHeight)
    const before = JSON.stringify(screen.toJSON())

    await screen.rerenderAsync(ui(element, {width: 780, height: 1688}))

    // The sizes follow the new reference device: the rendered tree is not the one memo kept.
    expect(JSON.stringify(screen.toJSON()) === before).toBe(false)
    if (referenceHeight !== undefined) {
      expect(display.normalize(referenceHeight)).not.toBe(defaultHeight)
      expect(heights(screen)).toContain(display.normalize(referenceHeight))
      expect(heights(screen)).not.toContain(defaultHeight)
    }
  })
})
