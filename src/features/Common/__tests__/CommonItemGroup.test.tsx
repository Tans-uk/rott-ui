import React from 'react'

import {StyleSheet} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {RottProvider, themeConfig} from '../../../providers'
import {CommonItem, CommonItemGroup} from '../components'

const row = (id: string) => <CommonItem key={id} title={id} testID={id} />
const flat = (el: any) => StyleSheet.flatten(el.props.style)
const transparent = 'rgba(0, 0, 0, 0)'
const sep = 'common-item-group-separator-test-id'

describe('Common -> CommonItemGroup', () => {
  it('draws N-1 separators for N rows', async () => {
    const {getAllByTestId} = await render(
      <CommonItemGroup>{[row('a'), row('b'), row('c')]}</CommonItemGroup>
    )
    expect(getAllByTestId(sep)).toHaveLength(2)
  })

  it('skips falsy children when drawing separators', async () => {
    const {getAllByTestId} = await render(
      <CommonItemGroup>
        {row('a')}
        {false}
        {null}
        {row('b')}
      </CommonItemGroup>
    )
    expect(getAllByTestId(sep)).toHaveLength(1)
  })

  it('draws no separator for a single row', async () => {
    const {queryAllByTestId} = await render(<CommonItemGroup>{row('a')}</CommonItemGroup>)
    expect(queryAllByTestId(sep)).toHaveLength(0)
  })

  it('uppercases the title with the provider language', async () => {
    const {getByTestId, getByRole} = await render(
      <CommonItemGroup title='istanbul'>{row('a')}</CommonItemGroup>,
      {
        wrapper: ({children}: any) => (
          <RottProvider config={{options: {language: {name: 'tr-TR'}}} as any}>
            {children}
          </RottProvider>
        ),
      }
    )
    expect(getByTestId('common-item-group-title-test-id')).toHaveTextContent('İSTANBUL')
    expect(getByRole('header')).toBeTruthy()
  })

  it('has no title node without a title', async () => {
    const {queryByTestId} = await render(<CommonItemGroup>{row('a')}</CommonItemGroup>)
    expect(queryByTestId('common-item-group-title-test-id')).toBeNull()
  })

  it('inset draws the card', async () => {
    const {getByTestId} = await render(
      <CommonItemGroup inset testID='g'>
        {row('a')}
      </CommonItemGroup>
    )
    const style = flat(getByTestId('g-card'))
    expect(style.backgroundColor).toBe(themeConfig.colors.white)
    expect(style.borderRadius).toBe(12)
    expect(style.borderWidth).toBe(1)
    expect(style.borderColor).toBe(themeConfig.colors['grey-100'])
  })

  it('draws no card without inset', async () => {
    const {getByTestId} = await render(<CommonItemGroup testID='g'>{row('a')}</CommonItemGroup>)
    const style = flat(getByTestId('g-card'))
    expect(style.backgroundColor).toBeUndefined()
    expect(style.borderWidth).toBeUndefined()
  })

  it('lets group props win over the inset card', async () => {
    const {getByTestId} = await render(
      <CommonItemGroup inset testID='g' backgroundColor='grey-100'>
        {row('a')}
      </CommonItemGroup>
    )
    expect(flat(getByTestId('g-card')).backgroundColor).toBe(themeConfig.colors['grey-100'])
  })

  it('rows inside default to transparent', async () => {
    const Wrapper = () => <CommonItem title='x' testID='w' />
    const {getByTestId} = await render(
      <CommonItemGroup>
        {row('a')}
        <Wrapper />
        <CommonItem title='y' testID='white' backgroundColor='white' />
      </CommonItemGroup>
    )
    expect(flat(getByTestId('a')).backgroundColor).toBe(transparent)
    expect(flat(getByTestId('w')).backgroundColor).toBe(transparent)
    expect(flat(getByTestId('white')).backgroundColor).toBe(themeConfig.colors.white)
  })

  it('draws separators in neutral-alpha-200', async () => {
    const {getAllByTestId} = await render(
      <CommonItemGroup>
        {row('a')}
        {row('b')}
      </CommonItemGroup>
    )
    expect(flat(getAllByTestId(sep)[0]).backgroundColor).toBe(
      themeConfig.colors['neutral-alpha-200']
    )
  })

  it('sends margins to the wrapper and visual props to the card', async () => {
    const {getByTestId} = await render(
      <CommonItemGroup title='Account' marginTop={24} testID='g' paddingTop={4}>
        {row('a')}
      </CommonItemGroup>
    )
    const wrapper = flat(getByTestId('g'))
    const card = flat(getByTestId('g-card'))
    expect(wrapper.marginTop).toBeGreaterThan(0)
    expect(card.marginTop).toBeUndefined()
    expect(card.paddingTop).toBeGreaterThan(0)
    expect(wrapper.paddingTop).toBeUndefined()
  })

  it('sends layout props to the wrapper and not to the card', async () => {
    const {getByTestId} = await render(
      <CommonItemGroup title='Account' flex={1} width={200} testID='g'>
        {row('a')}
      </CommonItemGroup>
    )
    const wrapper = flat(getByTestId('g'))
    const card = flat(getByTestId('g-card'))
    expect(wrapper.flex).toBe(1)
    expect(wrapper.width).toBeGreaterThan(0)
    expect(card.width).toBeUndefined()
  })

  it('sends absolute to the wrapper and not to the card', async () => {
    const {getByTestId} = await render(
      <CommonItemGroup absolute top={0} testID='g'>
        {row('a')}
      </CommonItemGroup>
    )
    expect(flat(getByTestId('g')).position).toBe('absolute')
    expect(flat(getByTestId('g-card')).position).toBeUndefined()
  })

  it('does not fill the wrapper for flex={0}', async () => {
    const {getByTestId} = await render(
      <CommonItemGroup flex={0} testID='g'>
        {row('a')}
      </CommonItemGroup>
    )
    expect(flat(getByTestId('g-card')).flex).toBeUndefined()
  })

  it('makes the card fill the wrapper when the wrapper has flex', async () => {
    const {getByTestId} = await render(
      <CommonItemGroup flex={1} testID='g'>
        {row('a')}
      </CommonItemGroup>
    )
    expect(flat(getByTestId('g-card')).flex).toBe(1)
  })

  it('makes the card fill the wrapper for a numeric height', async () => {
    const {getByTestId} = await render(
      <CommonItemGroup height={120} testID='g'>
        {row('a')}
      </CommonItemGroup>
    )
    expect(flat(getByTestId('g-card')).flex).toBe(1)
  })

  it.each([
    ['50%', '50%'],
    ['33.3%', '33.3%'],
  ])('makes the card fill the wrapper for a percentage height of %s', async (_name, height) => {
    const {getByTestId} = await render(
      <CommonItemGroup height={height as any} testID='g'>
        {row('a')}
      </CommonItemGroup>
    )
    expect(flat(getByTestId('g-card')).flex).toBe(1)
  })

  it.each([
    ['a zero percentage height', {height: '0%'}],
    ['minHeight', {minHeight: 200}],
  ])('does not fill the wrapper for %s', async (_name, layout) => {
    const {getByTestId} = await render(
      <CommonItemGroup testID='g' {...(layout as any)}>
        {row('a')}
      </CommonItemGroup>
    )
    expect(flat(getByTestId('g-card')).flex).toBeUndefined()
  })

  it('puts the consumer testID on the wrapper and a -card suffix on the card', async () => {
    const {getByTestId, queryByTestId} = await render(
      <CommonItemGroup testID='g'>{row('a')}</CommonItemGroup>
    )
    expect(getByTestId('g')).toBeTruthy()
    expect(getByTestId('g-card')).toBeTruthy()
    expect(queryByTestId('common-item-group-wrapper-test-id')).toBeNull()
  })

  it('keeps the card at its natural height without layout props', async () => {
    const {getByTestId} = await render(<CommonItemGroup testID='g'>{row('a')}</CommonItemGroup>)
    expect(flat(getByTestId('g-card')).flex).toBeUndefined()
  })

  it('keeps the original title string as the accessibility label', async () => {
    const {getByTestId} = await render(
      <CommonItemGroup title='Account'>{row('a')}</CommonItemGroup>
    )
    const title = getByTestId('common-item-group-title-test-id')
    expect(title).toHaveTextContent('ACCOUNT')
    expect(title.props.accessibilityLabel).toBe('Account')
  })
})
