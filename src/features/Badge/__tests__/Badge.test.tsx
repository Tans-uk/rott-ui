import React from 'react'

import {StyleSheet} from 'react-native'

import {setFontScale} from '../../../__tests__/utils/fontScale'
import {render} from '../../../__tests__/utils/testUtils'
import {PILL_RADIUS} from '../../../hooks/useLargeText'
import {display} from '../../../utils'
import {resolveTone} from '../../../utils/resolveTone'
import {Badge} from '../components'

import {within} from '@testing-library/react-native'

const hidden = {includeHiddenElements: true}

describe('Badge', () => {
  it('renders the label', async () => {
    const {getByText} = await render(<Badge label='Ödendi' />)
    expect(getByText('Ödendi')).toBeOnTheScreen()
  })

  it('uses the soft tone colours', async () => {
    const {getByTestId, getByText} = await render(
      <Badge testID='badge' label='Ödendi' tone='success' />
    )
    expect(getByTestId('badge')).toHaveStyle({backgroundColor: '#D1FAE5'})
    expect(getByText('Ödendi')).toHaveStyle({color: '#065F46'})
  })

  it('uses the solid tone colours', async () => {
    const {getByTestId, getByText} = await render(
      <Badge testID='badge' label='Gecikti' tone='danger' appearance='solid' />
    )
    expect(getByTestId('badge')).toHaveStyle({backgroundColor: '#B8142F'})
    expect(getByText('Gecikti')).toHaveStyle({
      color: resolveTone('danger', 'solid').foreground,
    })
  })

  it('defaults to neutral soft', async () => {
    const {getByTestId} = await render(<Badge testID='badge' label='x' />)
    expect(getByTestId('badge')).toHaveStyle({backgroundColor: resolveTone('neutral').background})
  })

  it('applies sm and md metrics', async () => {
    const {getByTestId, getByText} = await render(
      <>
        <Badge testID='sm' label='small' />
        <Badge testID='md' label='medium' size='md' />
      </>
    )
    expect(getByTestId('sm')).toHaveStyle({height: 20, paddingHorizontal: 6})
    expect(getByText('small')).toHaveStyle({fontSize: 11, fontWeight: 700})
    expect(getByTestId('md')).toHaveStyle({height: 24, paddingHorizontal: 8})
    expect(getByText('medium')).toHaveStyle({fontSize: 12, fontWeight: 700})
  })

  it('rounds the corners', async () => {
    const {getByTestId} = await render(
      <>
        <Badge testID='r' label='a' />
        <Badge testID='p-sm' label='a' shape='pill' />
        <Badge testID='p-md' label='a' shape='pill' size='md' />
      </>
    )
    expect(getByTestId('r')).toHaveStyle({borderRadius: 4})
    expect(getByTestId('p-sm')).toHaveStyle({borderRadius: 10})
    expect(getByTestId('p-md')).toHaveStyle({borderRadius: 12})
  })

  it('renders a tinted icon on the left', async () => {
    const {getByTestId, queryByTestId, rerenderAsync} = await render(
      <Badge testID='badge' label='Ödendi' tone='success' icon='arrow-left' />
    )
    const icon = getByTestId('mock-icon', hidden)
    const {display} = require('../../../utils')
    expect(icon.props.width).toBe(display.px(12))
    expect(icon.props.height).toBe(display.px(12))
    expect(icon.props.fill).toBe(resolveTone('success').foreground)
    const badgeChildren = getByTestId('badge').children as any[]
    expect(badgeChildren).toHaveLength(2)
    expect(within(badgeChildren[0]).getByTestId('mock-icon', hidden) === icon).toBe(true)
    expect(within(badgeChildren[1]).queryByTestId('mock-icon', hidden)).toBeNull()
    expect(String(badgeChildren[1].props.children)).toBe('Ödendi')

    await rerenderAsync(<Badge testID='badge' label='Ödendi' />)
    expect(queryByTestId('mock-icon', hidden)).toBeNull()
  })

  it('keeps the label on one line', async () => {
    const {getByText} = await render(<Badge label='long label' />)
    expect(getByText('long label').props.numberOfLines).toBe(1)
    expect(getByText('long label').props.ellipsizeMode).toBe('tail')
  })

  it('hugs its content', async () => {
    const {getByTestId, getByText} = await render(<Badge testID='badge' label='x' />)
    expect(getByTestId('badge')).toHaveStyle({alignSelf: 'flex-start'})
    expect(getByText('x')).not.toHaveStyle({flex: 1})
  })

  it('exposes an accessible name', async () => {
    const {getByTestId, rerenderAsync} = await render(
      <Badge testID='badge' label='Ödendi' icon='arrow-left' />
    )
    expect(getByTestId('badge').props.accessibilityRole).toBe('text')
    expect(getByTestId('badge').props.accessibilityLabel).toBe('Ödendi')
    const iconWrapper = (getByTestId('badge').children as any[])[0]
    expect(iconWrapper.props.accessible).toBe(false)
    expect(iconWrapper.props.importantForAccessibility).toBe('no-hide-descendants')

    await rerenderAsync(<Badge testID='badge' label='Ödendi' accessibilityLabel='Fatura ödendi' />)
    expect(getByTestId('badge').props.accessibilityLabel).toBe('Fatura ödendi')
  })

  it('matches the snapshot', async () => {
    const tree = await render(
      <>
        <Badge label='Ödendi' tone='success' />
        <Badge label='Gecikti' tone='danger' appearance='solid' shape='pill' icon='arrow-left' />
      </>
    )
    expect(tree).toMatchSnapshot()
  })

  describe('with a larger system text size', () => {
    const styleOf = (element: any) => StyleSheet.flatten(element.props.style)

    afterEach(async () => {
      await setFontScale(1)
    })

    it('keeps the fixed height and the one-line label at the default size', async () => {
      const {getByTestId, getByText} = await render(
        <>
          <Badge testID='sm' label='small' />
          <Badge testID='md' label='medium' size='md' shape='pill' />
        </>
      )

      expect(styleOf(getByTestId('sm'))).toEqual({
        alignItems: 'center',
        alignSelf: 'flex-start',
        backgroundColor: resolveTone('neutral').background,
        borderRadius: 4,
        flex: undefined,
        flexDirection: 'row',
        height: 20,
        justifyContent: 'center',
        paddingHorizontal: 6,
      })
      expect(styleOf(getByTestId('md'))).toEqual({
        alignItems: 'center',
        alignSelf: 'flex-start',
        backgroundColor: resolveTone('neutral').background,
        borderRadius: 12,
        flex: undefined,
        flexDirection: 'row',
        height: 24,
        justifyContent: 'center',
        paddingHorizontal: 8,
      })
      expect(styleOf(getByTestId('sm')).minHeight).toBeUndefined()
      expect(getByText('small').props.adjustsFontSizeToFit).toBeUndefined()
      expect(getByText('small').props.minimumFontScale).toBeUndefined()
    })

    it('grows with its label: the height becomes a minimum', async () => {
      await setFontScale(1.5)
      const {getByTestId} = await render(
        <>
          <Badge testID='sm' label='small' />
          <Badge testID='md' label='medium' size='md' shape='pill' />
        </>
      )

      expect(styleOf(getByTestId('sm'))).toMatchObject({minHeight: 20, paddingHorizontal: 6})
      expect(styleOf(getByTestId('sm')).height).toBeUndefined()
      expect(styleOf(getByTestId('md'))).toMatchObject({minHeight: 24, borderRadius: PILL_RADIUS})
      // A rounded badge keeps its 4-point corners.
      expect(styleOf(getByTestId('sm')).borderRadius).toBe(4)
      expect(styleOf(getByTestId('md')).height).toBeUndefined()
    })

    it('never gets shorter than a minHeight the app gave: the larger of the two wins', async () => {
      await setFontScale(2)
      const {getByTestId} = await render(
        <>
          <Badge testID='tall' label='tall' minHeight={40} />
          <Badge testID='short' label='short' minHeight={10} />
        </>
      )

      expect(styleOf(getByTestId('tall')).minHeight).toBe(display.normalize(40))
      expect(styleOf(getByTestId('tall')).height).toBeUndefined()
      expect(styleOf(getByTestId('short')).minHeight).toBe(20)
      expect(styleOf(getByTestId('short')).height).toBeUndefined()
    })

    it('keeps the box of the default size with an app height, maxHeight or % minHeight', async () => {
      const boxes = (
        <>
          <Badge testID='height' label='a' shape='pill' height={30} />
          <Badge testID='max' label='b' shape='pill' maxHeight={18} />
          <Badge testID='percent' label='c' shape='pill' minHeight='50%' />
        </>
      )
      const atDefault = await render(boxes)
      const before = ['height', 'max', 'percent'].map((id) => styleOf(atDefault.getByTestId(id)))
      await atDefault.unmountAsync()
      await setFontScale(2)
      const atLarge = await render(boxes)

      ;['height', 'max', 'percent'].forEach((id, i) => {
        expect(styleOf(atLarge.getByTestId(id))).toEqual(before[i])
      })
      expect(before[0]).toMatchObject({height: 20, borderRadius: 10})
    })

    it('draws the same label as at the default size: nothing shrinks', async () => {
      const labelProps = async () => {
        const view = await render(<Badge label='Overdue 3 days' icon='arrow-left' />)
        const labels = view.getAllByText('Overdue 3 days', hidden)
        expect(labels).toHaveLength(1)
        const props = labels[0].props
        await view.unmountAsync()

        return props
      }
      const atDefault = await labelProps()
      await setFontScale(2)
      const atLarge = await labelProps()

      expect(atLarge).toEqual(atDefault)
      expect(atLarge.numberOfLines).toBe(1)
      expect(atLarge.ellipsizeMode).toBe('tail')
      expect(atLarge.adjustsFontSizeToFit).toBeUndefined()
      expect(atLarge.minimumFontScale).toBeUndefined()
      expect(atLarge.onLayout).toBeUndefined()
    })
  })
})
