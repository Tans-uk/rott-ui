import React, {useEffect} from 'react'

import {RefreshControl, StyleSheet, View} from 'react-native'

import {act, render} from '../../../__tests__/utils/testUtils'
import {resetPosture, setPosture} from '../../../layout/__fixtures__/postures'
import {Content} from '../components'

import {fireEvent} from '@testing-library/react-native'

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

describe('Content -> scrollViewProps (#53)', () => {
  const scrollEvent = {nativeEvent: {contentOffset: {y: 120}}}

  it.each([
    ['scrollEnabled', {scrollEnabled: true}, 'scroll-view-test-id'],
    ['keyboardAvoidingView', {keyboardAvoidingView: true}, 'keyboard-avoiding-view-test-id'],
  ])('delivers onScroll to the inner scroll view with %s', async (_name, modeProps, scrollId) => {
    const onScroll = jest.fn()
    const {getByTestId} = await render(
      <Content
        testID='content'
        {...modeProps}
        scrollViewProps={{onScroll, scrollEventThrottle: 16}}
      />
    )

    expect(getByTestId(scrollId).props.onScroll).toBe(onScroll)
    expect(getByTestId(scrollId).props.scrollEventThrottle).toBe(16)

    fireEvent.scroll(getByTestId(scrollId), scrollEvent)

    expect(onScroll).toHaveBeenCalledTimes(1)
  })

  it('keeps scrollViewProps off the outer view', async () => {
    const onScroll = jest.fn()
    const {getByTestId} = await render(
      <Content testID='content' scrollEnabled scrollViewProps={{onScroll}} />
    )
    const outer = getByTestId('content')

    expect(outer.props.onScroll).toBeUndefined()
    expect(outer.props).not.toHaveProperty('scrollViewProps')
  })

  // The jest mock renders KeyboardAwareScrollView as the plain React Native ScrollView, so this proves
  // the ref lands on a scroll view instance (not the outer View), not on the real KeyboardAwareScrollViewRef.
  it('points a ref inside scrollViewProps at the inner scroll view', async () => {
    const ref = React.createRef<any>()
    const outerRef = React.createRef<any>()
    const {getByTestId} = await render(
      <Content
        testID='content'
        scrollEnabled
        {...({ref: outerRef} as any)}
        scrollViewProps={{ref}}
      />
    )

    expect(ref.current).toBeTruthy()
    expect(typeof ref.current.scrollTo).toBe('function')
    expect(ref.current).not.toBe(outerRef.current)
    expect(getByTestId('scroll-view-test-id')).toBeTruthy()
  })

  it('lets a default be overridden', async () => {
    const {getByTestId} = await render(
      <Content
        scrollEnabled
        scrollViewProps={{bounces: false, showsVerticalScrollIndicator: true, testID: 'custom'}}
      />
    )
    const scroll = getByTestId('custom')

    expect(scroll.props.bounces).toBe(false)
    expect(scroll.props.showsVerticalScrollIndicator).toBe(true)
  })

  it('keeps the owned keys even when they are passed through a cast', async () => {
    const refreshControl = <RefreshControl refreshing={false} />
    const injected = {
      contentContainerStyle: {backgroundColor: 'red'},
      refreshControl: <RefreshControl refreshing />,
      enabled: true,
      extraKeyboardSpace: 999,
      children: null,
    } as any
    const {getByTestId} = await render(
      <Content
        scrollEnabled
        refreshControl={refreshControl}
        keyboardVerticalOffset={10}
        scrollViewProps={injected}>
        <View testID='child' />
      </Content>
    )
    const scroll = getByTestId('scroll-view-test-id')

    expect(StyleSheet.flatten(scroll.props.contentContainerStyle)).not.toHaveProperty(
      'backgroundColor'
    )
    expect(scroll.props.refreshControl.props.refreshing).toBe(false)
    expect(scroll.props.enabled).toBe(false)
    expect(scroll.props.extraKeyboardSpace).toBe(10)
    expect(getByTestId('child')).toBeTruthy()
  })

  it('ignores scrollViewProps when the content does not scroll', async () => {
    const onScroll = jest.fn()
    const {getByTestId, queryByTestId} = await render(
      <Content testID='content' scrollViewProps={{onScroll}} />
    )

    expect(queryByTestId('scroll-view-test-id')).toBeNull()
    expect(getByTestId('content').props.onScroll).toBeUndefined()
    expect(getByTestId('content').props).not.toHaveProperty('scrollViewProps')
  })
})

describe('Content -> keyboardShouldPersistTaps', () => {
  it.each([
    ['scrollEnabled', {scrollEnabled: true}, 'scroll-view-test-id'],
    ['keyboardAvoidingView', {keyboardAvoidingView: true}, 'keyboard-avoiding-view-test-id'],
  ])(
    "lets taps through the keyboard by default ('handled') with %s",
    async (_name, modeProps, scrollId) => {
      const {getByTestId} = await render(<Content {...modeProps} />)

      expect(getByTestId(scrollId).props.keyboardShouldPersistTaps).toBe('handled')
    }
  )

  it('lets a value in scrollViewProps win over the default', async () => {
    const {getByTestId} = await render(
      <Content scrollEnabled scrollViewProps={{keyboardShouldPersistTaps: 'never'}} />
    )

    expect(getByTestId('scroll-view-test-id').props.keyboardShouldPersistTaps).toBe('never')
  })
})

describe('Content -> contentInsetAdjustmentBehavior', () => {
  afterEach(async () => {
    await act(async () => resetPosture())
  })

  it('takes no side inset in the left app of Split View', async () => {
    setPosture('splitLeft')
    const {getByTestId} = await render(<Content scrollEnabled />)

    expect(getByTestId('scroll-view-test-id').props.contentInsetAdjustmentBehavior).toBe(
      'scrollableAxes'
    )
  })

  it.each(['splitRight', 'closed', 'openLeft', 'upright', 'plainPhone'] as const)(
    "stays 'always' in %s",
    async (name) => {
      setPosture(name)
      const {getByTestId} = await render(<Content scrollEnabled />)

      expect(getByTestId('scroll-view-test-id').props.contentInsetAdjustmentBehavior).toBe('always')
    }
  )

  it('does the same with keyboardAvoidingView', async () => {
    setPosture('splitLeft')
    const {getByTestId} = await render(<Content keyboardAvoidingView />)

    expect(getByTestId('keyboard-avoiding-view-test-id').props.contentInsetAdjustmentBehavior).toBe(
      'scrollableAxes'
    )
  })

  it('lets a value in scrollViewProps win', async () => {
    setPosture('splitLeft')
    const {getByTestId} = await render(
      <Content scrollEnabled scrollViewProps={{contentInsetAdjustmentBehavior: 'never'}} />
    )

    expect(getByTestId('scroll-view-test-id').props.contentInsetAdjustmentBehavior).toBe('never')
  })

  it('follows a change of posture without a remount', async () => {
    const onUnmount = jest.fn()
    const Child = () => {
      useEffect(() => onUnmount, [])

      return null
    }
    setPosture('closed')
    const {getByTestId} = await render(
      <Content scrollEnabled>
        <Child />
      </Content>
    )
    const behavior = () => getByTestId('scroll-view-test-id').props.contentInsetAdjustmentBehavior
    expect(behavior()).toBe('always')

    await act(async () => setPosture('splitLeft'))
    expect(behavior()).toBe('scrollableAxes')

    await act(async () => setPosture('closed'))
    expect(behavior()).toBe('always')
    expect(onUnmount).not.toHaveBeenCalled()
  })
})
