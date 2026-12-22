import React from 'react'

import {AccessibilityInfo, I18nManager, Platform, ScrollView, StyleSheet} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {themeConfig} from '../../../providers'
import {SegmentedBar} from '../components/SegmentedBar'
import {getSegmentColors} from '../utils'

import {fireEvent} from '@testing-library/react-native'

import {withTiming} from 'react-native-reanimated'

const flat = (node: {props: {style?: unknown}}): Record<string, any> =>
  StyleSheet.flatten(node.props.style as never) as never

const measure = (getByTestId: (id: string) => never, count: number, width = 100) => {
  for (let i = 0; i < count; i += 1) {
    fireEvent(getByTestId(`b-segment-${i}`), 'layout', {
      nativeEvent: {layout: {x: i * width, y: 0, width, height: 44}},
    })
  }
}

const measureViewport = (getByTestId: (id: string) => never, width = 300) =>
  fireEvent(getByTestId('b-segment-scroll'), 'layout', {
    nativeEvent: {layout: {x: 0, y: 0, width, height: 44}},
  })

const bar = (props: Partial<React.ComponentProps<typeof SegmentedBar>> = {}) => (
  <SegmentedBar
    testID='b'
    titles={['One', 'Two', 'Three']}
    index={0}
    onSelect={() => {}}
    {...props}
  />
)

describe('SegmentedBar', () => {
  beforeEach(() => {
    jest.restoreAllMocks()
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)
    ;(withTiming as jest.Mock).mockClear()
  })

  it('selects a segment on press', async () => {
    const onSelect = jest.fn()
    const {getByTestId} = await render(bar({onSelect}))
    fireEvent.press(getByTestId('b-segment-2'))
    expect(onSelect).toHaveBeenCalledWith(2)
  })

  it('ignores the selected segment and presses while disabled', async () => {
    const onSelect = jest.fn()
    const {getByTestId, rerenderAsync} = await render(bar({onSelect}))
    fireEvent.press(getByTestId('b-segment-0'))
    expect(onSelect).not.toHaveBeenCalled()

    await rerenderAsync(bar({onSelect, disabled: true}))
    fireEvent.press(getByTestId('b-segment-1'))
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('dims the bar when disabled', async () => {
    const {getByTestId} = await render(bar({disabled: true}))
    expect(flat(getByTestId('b-segmented')).opacity).toBe(0.3)
  })

  it('exposes tablist and tab roles with states', async () => {
    const {getByTestId} = await render(bar({disabled: true}))
    expect(getByTestId('b-segmented').props.accessibilityRole).toBe('tablist')
    expect(getByTestId('b-segment-0').props.accessibilityRole).toBe('tab')
    expect(getByTestId('b-segment-0').props.accessibilityState).toEqual({
      selected: true,
      disabled: true,
    })
    expect(getByTestId('b-segment-1').props.accessibilityState.selected).toBe(false)
  })

  it('styles selected and unselected labels', async () => {
    const colors = getSegmentColors({appearance: 'outline', tone: 'neutral'})
    const {getByText} = await render(bar({index: 1}))
    const selected = StyleSheet.flatten(getByText('Two').props.style)
    const other = StyleSheet.flatten(getByText('One').props.style)
    expect(Number(selected.fontWeight)).toBe(700)
    expect(selected.color).toBe(colors.selectedText)
    expect(Number(other.fontWeight)).toBe(400)
    expect(other.color).toBe(colors.unselectedText)
  })

  describe('indicator colours', () => {
    it('outline + neutral has no border', async () => {
      const colors = getSegmentColors({appearance: 'outline', tone: 'neutral'})
      const {getByTestId} = await render(bar())
      measure(getByTestId as never, 3)
      const style = flat(getByTestId('b-segment-indicator'))
      expect(style.backgroundColor).toBe(colors.indicator)
      expect(style.borderWidth).toBeUndefined()
    })

    it('outline + primary has a 1pt accent border', async () => {
      const colors = getSegmentColors({appearance: 'outline', tone: 'primary'})
      const {getByTestId} = await render(bar({tone: 'primary'}))
      measure(getByTestId as never, 3)
      const style = flat(getByTestId('b-segment-indicator'))
      expect(style.borderWidth).toBe(1)
      expect(style.borderColor).toBe(colors.indicatorBorder)
    })

    it('solid uses the solid indicator colour', async () => {
      const colors = getSegmentColors({appearance: 'solid', tone: 'primary'})
      const {getByTestId} = await render(bar({appearance: 'solid', tone: 'primary'}))
      measure(getByTestId as never, 3)
      expect(flat(getByTestId('b-segment-indicator')).backgroundColor).toBe(colors.indicator)
    })
  })

  describe('indicator shadow', () => {
    it.each(['outline'] as const)('%s has the shadow', async (appearance) => {
      const {getByTestId} = await render(bar({appearance, tone: 'primary'}))
      measure(getByTestId as never, 3)
      const style = flat(getByTestId('b-segment-indicator'))
      expect(style.shadowOpacity).toBe(1)
      expect(style.shadowRadius).toBe(3)
      expect(style.shadowColor).toBe(themeConfig.colors['neutral-shadow-300'])
    })

    it.each(['soft', 'solid'] as const)('%s has no shadow or elevation', async (appearance) => {
      const {getByTestId} = await render(bar({appearance, tone: 'primary'}))
      measure(getByTestId as never, 3)
      const style = flat(getByTestId('b-segment-indicator'))
      expect(style.shadowOpacity).toBeUndefined()
      expect(style.elevation).toBeUndefined()
    })
  })

  describe('android shadow', () => {
    beforeEach(() => {
      jest.spyOn(Platform, 'select').mockImplementation((spec: any) => spec.android)
    })

    // Elevation on a transparent, rounded view makes Android paint its shadow through the view,
    // a grey frame inside every tab. The indicator's shadow is a boxShadow instead, which does
    // not lift it, so the segments drawn after it stay on top without elevation of their own.
    it('gives no segment an elevation, selected or not', async () => {
      const {getByTestId} = await render(bar({appearance: 'outline'}))
      measure(getByTestId as never, 3)

      for (const i of [0, 1, 2]) {
        const segment = flat(getByTestId(`b-segment-${i}`))
        expect(segment.elevation).toBeUndefined()
        expect(segment.boxShadow).toBeUndefined()
      }
    })

    it('draws the outline indicator shadow as a boxShadow, without elevation', async () => {
      const {getByTestId} = await render(bar({appearance: 'outline'}))
      measure(getByTestId as never, 3)
      const indicator = flat(getByTestId('b-segment-indicator'))

      expect(indicator.elevation).toBeUndefined()
      expect(indicator.boxShadow).toEqual([
        {
          offsetX: 0,
          offsetY: 1,
          blurRadius: 3,
          color: themeConfig.colors['neutral-shadow-300'],
        },
      ])
    })

    it('draws the indicator before the segments, so the labels sit above it', async () => {
      const view = await render(bar({appearance: 'outline'}))
      measure(view.getByTestId as never, 3)
      // Depth-first, so the order of the testIDs is the drawing order of siblings.
      const ids = view.UNSAFE_root.findAll(
        (node: {props: {testID?: unknown}}) => typeof node.props.testID === 'string'
      ).map((node: {props: {testID?: unknown}}) => node.props.testID as string)

      expect(ids.indexOf('b-segment-indicator')).toBeLessThan(ids.indexOf('b-segment-0'))
    })

    it('adds no shadow for the flat appearances', async () => {
      const {getByTestId} = await render(bar({appearance: 'solid'}))
      measure(getByTestId as never, 3)
      expect(flat(getByTestId('b-segment-0')).elevation).toBeUndefined()
      expect(flat(getByTestId('b-segment-indicator')).boxShadow).toBeUndefined()
    })
  })

  it('uses the grey-100 track and honours backgroundColor', async () => {
    const {getByTestId, rerenderAsync} = await render(bar())
    expect(flat(getByTestId('b-segmented')).backgroundColor).toBe(themeConfig.colors['grey-100'])
    await rerenderAsync(bar({backgroundColor: '#123456'}))
    expect(flat(getByTestId('b-segmented')).backgroundColor).toBe('#123456')
  })

  it('splits equally with fit=equal and not with fit=content', async () => {
    const {getByTestId, rerenderAsync} = await render(bar({fit: 'equal'}))
    expect(flat(getByTestId('b-segment-0')).flex).toBe(1)
    await rerenderAsync(bar({fit: 'content'}))
    expect(flat(getByTestId('b-segment-0')).flex).toBeUndefined()
  })

  it('scrolls with more than four titles, sized to content, without warning', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    const {getByTestId} = await render(bar({titles: ['A', 'B', 'C', 'D', 'E'], fit: 'equal'}))
    expect(getByTestId('b-segment-scroll')).toBeOnTheScreen()
    expect(flat(getByTestId('b-segment-0')).flex).toBeUndefined()
    expect(warn).not.toHaveBeenCalled()
  })

  it('does not scroll with four titles or fewer', async () => {
    const {queryByTestId} = await render(bar())
    expect(queryByTestId('b-segment-scroll')).toBeNull()
  })

  describe('scrolling to the selection', () => {
    const five = ['A', 'B', 'C', 'D', 'E']

    it('scrolls when index changes from outside', async () => {
      const scrollTo = jest.spyOn(ScrollView.prototype as never, 'scrollTo' as never)
      const {getByTestId, rerenderAsync} = await render(bar({titles: five}))
      measure(getByTestId as never, 5)
      measureViewport(getByTestId as never)
      scrollTo.mockClear()
      await rerenderAsync(bar({titles: five, index: 4}))
      expect(scrollTo).toHaveBeenCalledTimes(1)
    })

    it('waits for the viewport before the first scroll, then centres once', async () => {
      const scrollTo = jest.spyOn(ScrollView.prototype as never, 'scrollTo' as never)
      scrollTo.mockClear() // the spy can carry calls over from an earlier test
      const {getByTestId} = await render(bar({titles: five, index: 3}))
      measure(getByTestId as never, 5)
      expect(scrollTo).not.toHaveBeenCalled()

      measureViewport(getByTestId as never)
      expect(scrollTo).toHaveBeenCalledTimes(1)
      // Segment 3 spans x 300..400 (width 100); centred in a 300 viewport: 300 - (300 - 100) / 2.
      expect(scrollTo).toHaveBeenCalledWith({x: 200, animated: true})
    })

    it('does not scroll after its own press echoed by the parent', async () => {
      const scrollTo = jest.spyOn(ScrollView.prototype as never, 'scrollTo' as never)
      const {getByTestId, rerenderAsync} = await render(bar({titles: five}))
      measure(getByTestId as never, 5)
      measureViewport(getByTestId as never)
      scrollTo.mockClear()
      fireEvent.press(getByTestId('b-segment-3'))
      await rerenderAsync(bar({titles: five, index: 3}))
      expect(scrollTo).not.toHaveBeenCalled()
    })
  })

  it('survives titles shrinking and follows the new selection', async () => {
    const {getByTestId, rerenderAsync} = await render(bar({index: 2}))
    measure(getByTestId as never, 3)
    await rerenderAsync(bar({titles: ['One', 'Two'], index: 1}))
    expect(getByTestId('b-segment-indicator')).toBeOnTheScreen()
    expect(withTiming).toHaveBeenCalledWith(100, {duration: 200})
  })

  describe('indicator anchor', () => {
    it('anchors to the left edge in LTR', async () => {
      const {getByTestId} = await render(bar())
      measure(getByTestId as never, 3)
      const style = flat(getByTestId('b-segment-indicator'))
      expect(style.left).toBe(0)
      expect(style.end).toBeUndefined()
    })

    it('anchors to the physical left (end) in RTL, where RN swaps left to the right edge', async () => {
      jest.replaceProperty(I18nManager, 'isRTL', true)
      jest.replaceProperty(I18nManager, 'doLeftAndRightSwapInRTL', true)
      const {getByTestId} = await render(bar())
      measure(getByTestId as never, 3)
      const style = flat(getByTestId('b-segment-indicator'))
      expect(style.end).toBe(0)
      expect(style.left).toBeUndefined()
    })

    it('keeps left in RTL when the app disabled the left/right swap', async () => {
      jest.replaceProperty(I18nManager, 'isRTL', true)
      jest.replaceProperty(I18nManager, 'doLeftAndRightSwapInRTL', false)
      const {getByTestId} = await render(bar())
      measure(getByTestId as never, 3)
      expect(flat(getByTestId('b-segment-indicator')).left).toBe(0)
    })
  })

  it('keeps a segment mounted when only its title changes', async () => {
    const {getByTestId, getByText, rerenderAsync} = await render(
      bar({titles: ['One', 'Two (3)', 'Three']})
    )
    const before = getByTestId('b-segment-1')
    await rerenderAsync(bar({titles: ['One', 'Two (4)', 'Three']}))
    expect(getByText('Two (4)')).toBeOnTheScreen()
    // Same instance: a remount would drop screen-reader focus on the segment.
    expect(getByTestId('b-segment-1')).toBe(before)
  })

  it('draws no indicator without titles or before measuring', async () => {
    const {queryByTestId, rerenderAsync} = await render(bar({titles: []}))
    expect(queryByTestId('b-segment-indicator')).toBeNull()
    await rerenderAsync(bar())
    expect(queryByTestId('b-segment-indicator')).toBeNull()
  })

  describe('animation', () => {
    it('animates index changes with the default duration', async () => {
      const {getByTestId, rerenderAsync} = await render(bar())
      measure(getByTestId as never, 3)
      expect(withTiming).not.toHaveBeenCalled()
      await rerenderAsync(bar({index: 1}))
      expect(withTiming).toHaveBeenCalledWith(100, {duration: 200})
    })

    it('does not animate with animationDuration=0', async () => {
      const {getByTestId, rerenderAsync} = await render(bar({animationDuration: 0}))
      measure(getByTestId as never, 3)
      await rerenderAsync(bar({animationDuration: 0, index: 1}))
      expect(withTiming).not.toHaveBeenCalled()
    })

    it('does not animate when reduce motion is on', async () => {
      jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
      const {getByTestId, rerenderAsync} = await render(bar())
      measure(getByTestId as never, 3)
      await rerenderAsync(bar({index: 1}))
      expect(withTiming).not.toHaveBeenCalled()
    })
  })

  it('matches the snapshot', async () => {
    const {toJSON} = await render(bar())
    expect(toJSON()).toMatchSnapshot()
  })
})

describe('SegmentedBar, with a large system text size', () => {
  afterEach(() => jest.restoreAllMocks())

  it('lets its titles grow up to 1.3 times', async () => {
    const {getByText} = await render(bar())

    expect(getByText('One').props.maxFontSizeMultiplier).toBe(1.3)
    expect(getByText('Two').props.maxFontSizeMultiplier).toBe(1.3)
  })

  it('lets them grow without a limit when the setting is 0', async () => {
    jest.replaceProperty(themeConfig.layout!, 'barMaxFontSizeMultiplier', 0)
    const {getByText} = await render(bar())

    expect(getByText('One').props.maxFontSizeMultiplier).toBe(0)
  })
})
