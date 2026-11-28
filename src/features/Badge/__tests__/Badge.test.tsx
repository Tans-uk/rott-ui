import React from 'react'

import {render} from '../../../__tests__/utils/testUtils'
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
    expect(getByTestId('badge')).toHaveStyle({backgroundColor: '#B91C1C'})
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
})
