import React from 'react'

import {AccessibilityInfo} from 'react-native'

import {act, render} from '../../../__tests__/utils/testUtils'
import {Item} from '../../Item'
import {Label} from '../../Label'
import {Skeleton} from '../components'
import type {SkeletonStyleProps} from '../models'

import {withRepeat} from 'react-native-reanimated'

const testId = {
  itemTestId: 'item-test-id',
  skeletonTestId: 'skeleton-test-id',
}

const skeletonStyle: SkeletonStyleProps = {
  width: 80,
  height: 16,
}

const DummyText = 'Test Content Text'

describe('Skeleton -> Custom Component', () => {
  it('matches the skeleton snapshot', async () => {
    const {skeletonTestId} = testId
    const {width, height} = skeletonStyle
    const rendered = await render(
      <Skeleton testID={skeletonTestId} show={true} width={width} height={height} />
    )
    expect(rendered).toMatchSnapshot()
  })

  it('matches the snapshot for a skeleton rendered inside an item', async () => {
    const {itemTestId, skeletonTestId} = testId
    const rendered = await render(
      <Item
        testID={itemTestId}
        skeletonTestID={skeletonTestId}
        skeletonStyle={skeletonStyle}
        skeletonShow>
        <Label>{DummyText}</Label>
      </Item>
    )
    expect(rendered).toMatchSnapshot()
  })

  it('shows the skeleton while skeletonShow is true', async () => {
    const {itemTestId, skeletonTestId} = testId
    const {getByTestId} = await render(
      <Item
        testID={itemTestId}
        skeletonTestID={skeletonTestId}
        skeletonStyle={skeletonStyle}
        skeletonShow>
        <Label>{DummyText}</Label>
      </Item>
    )

    const skeleton = getByTestId(skeletonTestId)
    expect(skeleton).toBeOnTheScreen()
  })

  it('hides the content while skeletonShow is true', async () => {
    const {itemTestId, skeletonTestId} = testId
    const {queryByTestId} = await render(
      <Item
        testID={itemTestId}
        skeletonTestID={skeletonTestId}
        skeletonStyle={skeletonStyle}
        skeletonShow>
        <Label>{DummyText}</Label>
      </Item>
    )

    const content = queryByTestId(DummyText)
    expect(content).not.toBeOnTheScreen()
  })

  it('hides the skeleton while skeletonShow is false', async () => {
    const {itemTestId, skeletonTestId} = testId
    const {queryByTestId} = await render(
      <Item
        testID={itemTestId}
        skeletonTestID={skeletonTestId}
        skeletonStyle={skeletonStyle}
        skeletonShow={false}>
        <Label>{DummyText}</Label>
      </Item>
    )

    const skeleton = queryByTestId(skeletonTestId)
    expect(skeleton).not.toBeOnTheScreen()
  })

  it('shows the content while skeletonShow is false', async () => {
    const {itemTestId, skeletonTestId} = testId
    const {getByText} = await render(
      <Item
        testID={itemTestId}
        skeletonTestID={skeletonTestId}
        skeletonStyle={skeletonStyle}
        skeletonShow={false}>
        <Label>{DummyText}</Label>
      </Item>
    )

    const content = getByText(DummyText)
    expect(content).toBeOnTheScreen()
  })

  describe('reduced motion', () => {
    const listeners: ((enabled: boolean) => void)[] = []

    const renderWith = async (reduceMotion: boolean) => {
      jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(reduceMotion)
      jest
        .spyOn(AccessibilityInfo, 'addEventListener')
        .mockImplementation((_event: string, listener: any) => {
          listeners.push(listener)

          return {remove: jest.fn()} as any
        })
      ;(withRepeat as jest.Mock).mockClear()
      const view = await render(<Skeleton testID='s' show width={80} height={16} />)
      // Let the setting arrive.
      await act(async () => {})

      return view
    }

    afterEach(() => {
      jest.restoreAllMocks()
      listeners.length = 0
    })

    it('stays still when the phone asks for less motion', async () => {
      await renderWith(true)

      expect(withRepeat).not.toHaveBeenCalled()
    })

    it('shimmers otherwise', async () => {
      await renderWith(false)

      expect(withRepeat).toHaveBeenCalledTimes(1)
    })
  })
})
