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

    // A still or hidden skeleton has no use for the setting. Reading it anyway drew the skeleton
    // again once the answer came, an update a test that does not wait for it reports as not
    // wrapped in act. Other parts of the tree (the provider) read it too, so the reads are
    // compared with the same tree without a skeleton.
    const readsFor = async (ui: React.ReactElement) => {
      const read = jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)
      read.mockClear()
      const view = await render(ui)
      await act(async () => {})
      const count = read.mock.calls.length
      await view.unmountAsync()
      read.mockRestore()

      return count
    }

    it.each([
      ['with noAnimation', <Skeleton key='still' show noAnimation width={80} height={16} />],
      ['while hidden', <Skeleton key='hidden' show={false} width={80} height={16} />],
    ])('does not read the setting %s', async (_title, skeleton) => {
      const without = await readsFor(<Item />)

      expect(await readsFor(<Item>{skeleton}</Item>)).toBe(without)
    })

    it('reads the setting once it may shimmer, and stays still if the phone asks for less motion', async () => {
      const view = await renderWith(true)
      await view.rerenderAsync(<Skeleton testID='s' show noAnimation width={80} height={16} />)
      await act(async () => {})
      const before = (AccessibilityInfo.isReduceMotionEnabled as jest.Mock).mock.calls.length

      await view.rerenderAsync(<Skeleton testID='s' show width={80} height={16} />)
      await act(async () => {})

      expect((AccessibilityInfo.isReduceMotionEnabled as jest.Mock).mock.calls.length).toBe(
        before + 1
      )
      expect(withRepeat).not.toHaveBeenCalled()
    })
  })
})
