import React from 'react'

import {StyleSheet} from 'react-native'

import {fireEvent, render, renderAsync} from '../../../__tests__/utils/testUtils'
import {RottProvider} from '../../../providers'
import {colorFromVariant} from '../../../utils'
import {resolveTone} from '../../../utils/resolveTone'
import {Alert} from '../components'

const flat = (node: any) => StyleSheet.flatten(node.props.style)
const iconFill = (node: any) => {
  const svg = node.findAll((n: any) => n.props?.fill !== undefined)[0]

  return svg?.props.fill
}
const base = {text: 'Message', size: 'full' as const, variant: 'warning' as const}

describe('Alert new layout', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('renders the title', async () => {
    const {getByText} = await render(<Alert {...base} title='Connection lost' />)

    expect(getByText('Connection lost')).toBeOnTheScreen()
    expect(getByText('Message')).toBeOnTheScreen()
  })

  it('renders the action and calls onPress without closing', async () => {
    const onPress = jest.fn()
    const onClose = jest.fn()
    const {getByTestId} = await render(
      <Alert {...base} action={{text: 'Try again', onPress}} onClose={onClose} />
    )

    const action = getByTestId('alert-action')

    expect(action.props.accessibilityRole).toBe('button')
    expect(flat(action).minHeight).toBeGreaterThanOrEqual(44)
    await fireEvent.press(action)
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('uses a custom action testID', async () => {
    const {getByTestId, queryByTestId} = await render(
      <Alert {...base} action={{text: 'Go', onPress: jest.fn(), testID: 'my-action'}} />
    )

    expect(getByTestId('my-action')).toBeOnTheScreen()
    expect(queryByTestId('alert-action')).toBeNull()
  })

  it('shows the X only with onClose and calls it', async () => {
    const onClose = jest.fn()
    const view = await render(<Alert {...base} title='T' />)

    expect(view.queryByTestId('alert-close')).toBeNull()

    await view.rerenderAsync(<Alert {...base} title='T' onClose={onClose} />)
    await fireEvent.press(view.getByTestId('alert-close'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('labels the X "Close" by default and honours closeAccessibilityLabel', async () => {
    const view = await render(<Alert {...base} onClose={jest.fn()} />)

    expect(view.getByTestId('alert-close').props.accessibilityLabel).toBe('Close')
    expect(view.getByTestId('alert-close').props.accessibilityRole).toBe('button')

    await view.rerenderAsync(
      <Alert {...base} onClose={jest.fn()} closeAccessibilityLabel='Dismiss banner' />
    )
    expect(view.getByTestId('alert-close').props.accessibilityLabel).toBe('Dismiss banner')
  })

  it('relabels the X when the provider language changes at runtime', async () => {
    // The same element is reused, so only a context subscription inside Alert can re-render it.
    const alert = <Alert {...base} onClose={jest.fn()} />
    const withLanguage = (name: string) => (
      <RottProvider config={{options: {language: {name}}} as any}>{alert}</RottProvider>
    )
    const view = await renderAsync(withLanguage('en-US'))

    expect(view.getByTestId('alert-close').props.accessibilityLabel).toBe('Close')

    await view.rerenderAsync(withLanguage('tr-TR'))
    expect(view.getByTestId('alert-close').props.accessibilityLabel).toBe('Kapat')
  })

  it('hides rightIcon when onClose is set', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => undefined)
    const {queryByTestId} = await render(
      <Alert {...base} onClose={jest.fn()} rightIcon={{name: 'warning-error'}} />
    )

    expect(queryByTestId('alert-right-icon')).toBeNull()
  })

  it('keeps rightIcon without onClose', async () => {
    const {getByTestId} = await render(
      <Alert {...base} title='T' rightIcon={{name: 'warning-error'}} />
    )

    expect(getByTestId('alert-right-icon')).toBeOnTheScreen()
  })

  it('renders the left icon', async () => {
    const {getByTestId} = await render(
      <Alert {...base} title='T' leftIcon={{name: 'warning-error'}} />
    )

    expect(getByTestId('alert-left-icon')).toBeOnTheScreen()
  })

  it('has the alert role on the root', async () => {
    const {getByTestId} = await render(<Alert {...base} title='T' />)

    expect(getByTestId('alert-test-id').props.accessibilityRole).toBe('alert')
  })

  it('defaults the radius to 12 with appearance and 0 without', async () => {
    const view = await render(<Alert {...base} appearance='soft' />)

    expect(flat(view.getByTestId('alert-test-id')).borderRadius).toBe(12)

    await view.rerenderAsync(<Alert {...base} title='T' />)
    expect(flat(view.getByTestId('alert-test-id')).borderRadius).toBe(0)

    await view.rerenderAsync(<Alert {...base} appearance='soft' borderRadius={4} />)
    expect(flat(view.getByTestId('alert-test-id')).borderRadius).toBe(4)
  })

  it('paints the soft tone background', async () => {
    const {getByTestId} = await render(<Alert {...base} appearance='soft' tone='success' />)

    expect(flat(getByTestId('alert-test-id')).backgroundColor).toBe(
      resolveTone('success', 'soft').background
    )
  })

  it('keeps a variant given on the message label', async () => {
    const {getByText} = await render(
      <Alert {...base} title='T' text={{text: 'x', variant: 'danger'}} />
    )

    expect(flat(getByText('x')).color).toBe(colorFromVariant('danger'))
  })

  it('lets the text column take the width and fixes the X wrapper at 44', async () => {
    const {getByTestId} = await render(<Alert {...base} title='T' onClose={jest.fn()} />)

    expect(flat(getByTestId('alert-text-column')).flex).toBe(1)
    expect(flat(getByTestId('alert-close')).width).toBe(44)
  })

  it('keeps the action and the X from stretching (flex 0)', async () => {
    const {getByTestId} = await render(
      <Alert {...base} title='T' action={{text: 'Go', onPress: jest.fn()}} onClose={jest.fn()} />
    )

    expect(flat(getByTestId('alert-close')).flex).toBe(0)
    expect(flat(getByTestId('alert-action')).flex).toBe(0)
    expect(flat(getByTestId('alert-close')).width).toBe(44)
    expect(flat(getByTestId('alert-action')).minHeight).toBeGreaterThanOrEqual(44)
  })

  it('lets a variant on leftIcon win over the foreground colour', async () => {
    const {getByTestId} = await render(
      <Alert {...base} title='T' leftIcon={{name: 'warning-error', variant: 'danger'}} />
    )

    expect(iconFill(getByTestId('alert-left-icon'))).toBe(colorFromVariant('danger'))
  })

  it('lets a variant on rightIcon win over the foreground colour', async () => {
    const {getByTestId} = await render(
      <Alert {...base} title='T' rightIcon={{name: 'warning-error', variant: 'danger'}} />
    )

    expect(iconFill(getByTestId('alert-right-icon'))).toBe(colorFromVariant('danger'))
  })

  it('gives a plain icon the foreground colour', async () => {
    const {getByTestId} = await render(
      <Alert {...base} title='T' leftIcon={{name: 'warning-error'}} />
    )

    expect(iconFill(getByTestId('alert-left-icon'))).toBe(colorFromVariant('white'))
  })

  it('reads title and message as one element that excludes the action', async () => {
    const {getByText, getByTestId} = await render(
      <Alert {...base} title='Title' action={{text: 'Go', onPress: jest.fn()}} />
    )
    const accessibleAncestor = (node: any) => {
      let current = node.parent
      while (current && !current.props?.accessible) current = current.parent

      return current
    }
    const titleGroup = accessibleAncestor(getByText('Title'))

    expect(titleGroup).toBeTruthy()
    expect(accessibleAncestor(getByText('Message'))).toBe(titleGroup)
    expect(titleGroup.findAll((n: any) => n.props?.testID === 'alert-action')).toHaveLength(0)
    expect(accessibleAncestor(getByTestId('alert-action')).props.testID).not.toBe(
      titleGroup.props.testID
    )
  })
})
