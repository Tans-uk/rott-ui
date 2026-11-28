import React from 'react'

import {StyleSheet} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {Content} from '../components'

describe('Content -> Custom Component', () => {
  const testId = {
    keyboardAvoidingViewTestId: 'keyboard-avoiding-view-test-id',
  }

  it('matches the snapshot on first render', async () => {
    const rendered = await render(<Content />)

    expect(rendered).toMatchSnapshot()
  })

  it('hides the keyboard avoiding view by default', async () => {
    const {keyboardAvoidingViewTestId} = testId
    const {queryByTestId} = await render(<Content />)

    const keyboardAvoidingViewElement = queryByTestId(keyboardAvoidingViewTestId)

    expect(keyboardAvoidingViewElement).not.toBeTruthy()
  })

  it('renders the keyboard avoiding view when it is given', async () => {
    const {keyboardAvoidingViewTestId} = testId
    const {getByTestId} = await render(<Content keyboardAvoidingView />)

    const keyboardAvoidingViewElement = getByTestId(keyboardAvoidingViewTestId)

    expect(keyboardAvoidingViewElement).toBeTruthy()
  })
})

describe('Content -> scroll mode layout props (#27)', () => {
  const overrideStyle = {gap: 4}
  const outerStyle = {alignItems: 'center'} as const

  const read = (el: any, key: 'style' | 'contentContainerStyle') =>
    StyleSheet.flatten(el.props[key]) as Record<string, unknown>

  it('applies gap, alignItems and justifyContent to the scroll container', async () => {
    const {getByTestId} = await render(
      <Content testID='content' scrollEnabled gap={20} alignItemsCenter justifyContentCenter />
    )

    expect(read(getByTestId('scroll-view-test-id'), 'contentContainerStyle')).toMatchObject({
      gap: 20,
      alignItems: 'center',
      justifyContent: 'center',
      flexGrow: 1,
    })
  })

  it('keeps layout keys off the outer view', async () => {
    const {getByTestId} = await render(
      <Content testID='content' scrollEnabled gap={20} alignItemsCenter justifyContentCenter />
    )
    const outer = read(getByTestId('content'), 'style')

    expect(outer).not.toHaveProperty('gap')
    expect(outer).not.toHaveProperty('alignItems')
    expect(outer).not.toHaveProperty('justifyContent')
    expect(outer.flexDirection).toBe('column')
  })

  it('applies row to the scroll container only', async () => {
    const {getByTestId} = await render(<Content testID='content' scrollEnabled row />)

    expect(read(getByTestId('scroll-view-test-id'), 'contentContainerStyle').flexDirection).toBe(
      'row'
    )
    expect(read(getByTestId('content'), 'style').flexDirection).toBe('column')
  })

  it('applies flexWrap to the scroll container only', async () => {
    const {getByTestId} = await render(
      <Content testID='content' scrollEnabled row {...({flexWrap: 'wrap'} as any)} />
    )

    expect(read(getByTestId('scroll-view-test-id'), 'contentContainerStyle').flexWrap).toBe('wrap')
    expect(read(getByTestId('content'), 'style')).not.toHaveProperty('flexWrap')
  })

  it('lets the consumer contentContainerStyle win', async () => {
    const {getByTestId} = await render(
      <Content testID='content' scrollEnabled gap={20} contentContainerStyle={overrideStyle} />
    )

    expect(read(getByTestId('scroll-view-test-id'), 'contentContainerStyle').gap).toBe(4)
  })

  it('treats keyboardAvoidingView like scroll mode', async () => {
    const {getByTestId} = await render(<Content testID='content' keyboardAvoidingView gap={20} />)

    expect(read(getByTestId('keyboard-avoiding-view-test-id'), 'contentContainerStyle').gap).toBe(
      20
    )
  })

  // Contract, not a recommendation: alignItems in style shrinks the ScrollView; use alignItemsCenter or contentContainerStyle.
  it('keeps the consumer style on the outer view (deliberate: style is outer-owned)', async () => {
    const {getByTestId} = await render(
      <Content testID='content' scrollEnabled style={outerStyle} />
    )

    expect(read(getByTestId('content'), 'style').alignItems).toBe('center')
    expect(read(getByTestId('scroll-view-test-id'), 'contentContainerStyle')).not.toHaveProperty(
      'alignItems'
    )
  })

  it('ignores gap={0} without errors', async () => {
    const {getByTestId} = await render(<Content testID='content' scrollEnabled gap={0} />)

    expect(read(getByTestId('content'), 'style')).not.toHaveProperty('gap')
    expect(read(getByTestId('scroll-view-test-id'), 'contentContainerStyle')).not.toHaveProperty(
      'gap'
    )
  })

  it('leaves non-scroll mode unchanged', async () => {
    const {getByTestId} = await render(<Content testID='content' gap={20} alignItemsCenter />)

    expect(read(getByTestId('content'), 'style')).toMatchObject({gap: 20, alignItems: 'center'})
  })
})
