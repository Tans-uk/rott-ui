import React from 'react'

import {AccessibilityInfo, ScrollView, StyleSheet} from 'react-native'

import {render} from '../../../__tests__/utils/testUtils'
import {formatMessage} from '../../../libs'
import {Button} from '../../Button'
import {AlertDialog} from '../index'

import {act, fireEvent, within} from '@testing-library/react-native'

import {withTiming} from 'react-native-reanimated'

const DIALOG = 'alert-dialog-test-id'
const CONTENT = 'alert-dialog-content-test-id'
const HANDLE = 'alert-dialog-sheet-handle-test-id'
const CONFIRM = 'alert-dialog-confirm-button-test-id'
const CANCEL = 'alert-dialog-cancel-button-test-id'

const objectButtons = () => ({
  cancelButton: {text: 'COMMON.CANCEL' as const},
  confirmButton: {text: 'COMMON.OK' as const},
})

const flush = async () => {
  await act(async () => {})
}

const flat = (node: {props: {style?: unknown}}): Record<string, any> =>
  StyleSheet.flatten(node.props.style as any) ?? {}

/** Indices of the test ids in a depth-first walk of the rendered JSON tree. */
const order = (screen: Awaited<ReturnType<typeof render>>, ids: string[]) => {
  const seen: string[] = []
  const walk = (node: any) => {
    if (!node || typeof node === 'string') return
    if (node.props?.testID && ids.includes(node.props.testID)) seen.push(node.props.testID)
    ;(node.children ?? []).forEach(walk)
  }
  walk(screen.toJSON())

  return seen
}

/** The innermost rendered node that contains every one of the given test ids. */
const smallestHostAround = (screen: Awaited<ReturnType<typeof render>>, ids: string[]) => {
  const has = (node: any, id: string): boolean =>
    !!node &&
    typeof node !== 'string' &&
    (node.props?.testID === id || (node.children ?? []).some((child: any) => has(child, id)))
  let found: any
  const walk = (node: any) => {
    if (!node || typeof node === 'string') return
    if (ids.every((id) => has(node, id))) found = node
    ;(node.children ?? []).forEach(walk)
  }
  walk(screen.toJSON())

  return found
}

const show = (model: Parameters<typeof AlertDialog.show>[0]) => {
  let promise!: Promise<unknown>
  act(() => {
    promise = AlertDialog.show(model)
  })

  return promise
}

describe('AlertDialog layout', () => {
  it('vertical layout stacks confirm above cancel', async () => {
    const screen = await render(<></>)
    show({text: 'x', buttonLayout: 'vertical', buttons: objectButtons()})
    await flush()

    const confirm = screen.getByTestId(CONFIRM)
    const cancel = screen.getByTestId(CANCEL)
    const container = smallestHostAround(screen, [CONFIRM, CANCEL])
    expect(flat(container).flexDirection).not.toBe('row')
    expect(order(screen, [CONFIRM, CANCEL])).toEqual([CONFIRM, CANCEL])
    expect(flat(confirm).width).toBe('100%')
    expect(flat(cancel).width).toBe('100%')
  })

  it('vertical confirm without a variant renders like an explicit danger one', async () => {
    const screen = await render(<></>)
    show({text: 'x', buttonLayout: 'vertical', buttons: objectButtons()})
    await flush()
    const confirmButton = () =>
      screen.UNSAFE_getAllByType(Button).find((button) => button.props.testID === CONFIRM)!
    expect(confirmButton().props.variant).toBe('danger')
    const withoutVariant = JSON.stringify(screen.toJSON())
    act(() => AlertDialog.hide())
    await flush()

    const buttons = objectButtons()
    show({
      text: 'x',
      buttonLayout: 'vertical',
      buttons: {...buttons, confirmButton: {...buttons.confirmButton, variant: 'danger'}},
    })
    await flush()

    expect(JSON.stringify(screen.toJSON())).toBe(withoutVariant)
  })

  it('horizontal default keeps the row, cancel before confirm', async () => {
    const screen = await render(<></>)
    show({text: 'x', buttons: objectButtons()})
    await flush()

    expect(order(screen, [CONFIRM, CANCEL])).toEqual([CANCEL, CONFIRM])
    expect(flat(smallestHostAround(screen, [CONFIRM, CANCEL])).flexDirection).toBe('row')
  })

  it('vertical is ignored by the array form', async () => {
    const buttons = [{text: 'COMMON.OK' as const}, {text: 'COMMON.CANCEL' as const}]
    const screen = await render(<></>)
    show({text: 'x', buttons})
    await flush()
    const without = JSON.stringify(screen.toJSON())
    act(() => AlertDialog.hide())
    await flush()

    show({text: 'x', buttons, buttonLayout: 'vertical'})
    await flush()

    expect(JSON.stringify(screen.toJSON())).toBe(without)
  })
})

describe('AlertDialog content', () => {
  it('renders between text and buttons and stays interactive', async () => {
    const screen = await render(<></>)
    const onInner = jest.fn()
    const promise = show({
      text: 'the text',
      buttons: objectButtons(),
      content: (
        <Button testID='inner' onPress={onInner}>
          x
        </Button>
      ),
    })
    const settled = jest.fn()
    promise.then(settled)
    await flush()

    const ids = ['the text', CONTENT, CANCEL]
    const seen: string[] = []
    const walk = (node: any) => {
      if (!node || typeof node === 'string') {
        if (node === 'the text') seen.push(node)

        return
      }
      if (node.props?.testID === CONTENT || node.props?.testID === CANCEL) {
        seen.push(node.props.testID)
      }
      ;(node.children ?? []).forEach(walk)
    }
    walk(screen.toJSON())
    expect(seen).toEqual(ids)

    fireEvent.press(screen.getByTestId('inner'))
    await flush()
    expect(onInner).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId(DIALOG)).toBeTruthy()
    expect(settled).not.toHaveBeenCalled()
  })

  it.each([
    ['0', 0],
    ['an empty string', ''],
    ['a bare string', 'loose text'],
    ['false', false],
    ['null', null],
    ['[false]', [false]],
    ['an array of strings and numbers', ['loose', 0, '']],
  ])('renders nothing for %s', async (_label, content) => {
    const screen = await render(<></>)
    show({text: 'x', buttons: objectButtons()})
    await flush()
    const without = JSON.stringify(screen.toJSON())
    act(() => AlertDialog.hide())
    await flush()

    show({text: 'x', buttons: objectButtons(), content})
    await flush()

    expect(screen.queryByTestId(CONTENT)).toBeNull()
    expect(JSON.stringify(screen.toJSON())).toBe(without)
  })
})

describe('AlertDialog content arrays', () => {
  it('renders only the elements of an array, dropping bare strings and numbers', async () => {
    const screen = await render(<></>)
    show({
      text: 'x',
      buttons: objectButtons(),
      content: [
        'loose text',
        <Button key='a' testID='inner'>
          x
        </Button>,
        7,
      ],
    })
    await flush()

    const area = screen.getByTestId(CONTENT)
    expect(within(area).getByTestId('inner')).toBeTruthy()
    expect(within(area).queryByText('loose text')).toBeNull()
    const bareText = (node: any): boolean =>
      typeof node === 'string' ||
      (node?.type !== 'Text' && (node?.children ?? []).some((child: any) => bareText(child)))
    expect(bareText(area)).toBe(false)
  })
})

describe('AlertDialog sheet', () => {
  it('anchors to the bottom, full width, rounded top only', async () => {
    const screen = await render(<></>)
    show({text: 'x', presentation: 'sheet', buttons: objectButtons()})
    await flush()

    const card = flat(screen.getByTestId(DIALOG))
    expect(card.width).toBe('100%')
    expect(card.borderTopStartRadius).toBe(24)
    expect(card.borderTopEndRadius).toBe(24)
    expect(card.borderBottomStartRadius).toBe(0)
    expect(card.borderBottomEndRadius).toBe(0)

    // Modal's container is not a centring one, and the sheet's own wrapper pushes it down.
    const scroll = screen.UNSAFE_getByType(ScrollView)
    expect(scroll.props.contentContainerStyle.justifyContent).toBeUndefined()
    expect(scroll.props.contentContainerStyle.alignItems).toBeUndefined()
    const anchor = screen.getByTestId('alert-dialog-anchor-test-id')
    expect(flat(anchor).justifyContent).toBe('flex-end')
  })

  it('shows the handle only when dismissible', async () => {
    const screen = await render(<></>)
    show({text: 'x', presentation: 'sheet', buttons: objectButtons()})
    await flush()
    expect(screen.queryByTestId(HANDLE)).toBeNull()

    show({text: 'y', presentation: 'sheet', dismissible: true, buttons: objectButtons(), id: 77})
    await flush()
    expect(screen.getByTestId(HANDLE)).toBeTruthy()
  })

  it('uses a handle colour that shows on the light card', async () => {
    const screen = await render(<></>)
    show({text: 'x', presentation: 'sheet', dismissible: true, buttons: objectButtons()})
    await flush()

    expect(screen.UNSAFE_getByProps({testID: HANDLE, variant: 'neutral-alpha-400'})).toBeTruthy()
  })

  it('closes on a tap outside the card and resolves the closed value', async () => {
    const screen = await render(<></>)
    const promise = show({
      text: 'x',
      presentation: 'sheet',
      dismissible: true,
      buttons: objectButtons(),
    })
    await flush()
    fireEvent.press(screen.getByTestId('alert-dialog-backdrop-test-id'))

    await expect(promise).resolves.toBe(false)
    expect(screen.queryByTestId(DIALOG)).toBeNull()
  })

  it('has no backdrop tap area when not dismissible', async () => {
    const screen = await render(<></>)
    show({text: 'x', presentation: 'sheet', buttons: objectButtons()})
    await flush()

    expect(screen.queryByTestId('alert-dialog-backdrop-test-id')).toBeNull()
  })

  it('puts the safe-area inset inside the card, not around it', async () => {
    const screen = await render(<></>)
    show({text: 'x', presentation: 'sheet', buttons: objectButtons()})
    await flush()

    const inset = screen.getByTestId('alert-dialog-sheet-inset-test-id')
    expect(screen.getByTestId(DIALOG).findAll((node: unknown) => node === inset)).toHaveLength(1)
  })

  describe('motion', () => {
    const slideCalls = () =>
      (withTiming as jest.Mock).mock.calls.filter(
        ([value, config]) => value === 0 && config?.duration === 250
      )

    afterEach(() => jest.restoreAllMocks())

    it('slides up over 250 ms by default', async () => {
      jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)
      ;(withTiming as jest.Mock).mockClear()
      await render(<></>)
      show({text: 'x', presentation: 'sheet', buttons: objectButtons()})
      await flush()

      expect(slideCalls()).toHaveLength(1)
    })

    it('reduce motion skips the slide (no 250 ms withTiming, offset set to 0 directly)', async () => {
      jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
      ;(withTiming as jest.Mock).mockClear()
      const screen = await render(<></>)
      show({text: 'x', presentation: 'sheet', buttons: objectButtons()})
      await flush()

      expect(slideCalls()).toHaveLength(0)
      expect(screen.getByTestId(DIALOG)).toBeTruthy()
    })
  })
})

describe('AlertDialog dismissible dialog', () => {
  const BACKDROP = 'alert-dialog-backdrop-test-id'

  it('closes on a tap on the element that sits over Modal backdrop and resolves the closed value', async () => {
    const screen = await render(<></>)
    const promise = show({text: 'x', dismissible: true, buttons: objectButtons()})
    await flush()
    fireEvent.press(screen.getByTestId(BACKDROP))

    await expect(promise).resolves.toBe(false)
    expect(screen.queryByTestId(DIALOG)).toBeNull()
  })

  it('does the same with content and for the array form (undefined)', async () => {
    const screen = await render(<></>)
    const withContent = show({
      text: 'x',
      dismissible: true,
      content: <Button testID='inner'>x</Button>,
      buttons: objectButtons(),
    })
    await flush()
    fireEvent.press(screen.getByTestId(BACKDROP))
    await expect(withContent).resolves.toBe(false)

    const array = show({text: 'x', dismissible: true, buttons: [{text: 'COMMON.OK'}]})
    await flush()
    fireEvent.press(screen.getByTestId(BACKDROP))
    await expect(array).resolves.toBeUndefined()
  })

  it('hides the backdrop from screen readers', async () => {
    const screen = await render(<></>)
    show({text: 'x', dismissible: true, buttons: objectButtons()})
    await flush()

    expect(screen.getByTestId(BACKDROP).props.accessible).toBe(false)
  })

  it.each(['dialog', 'sheet'] as const)(
    'the screen reader escape gesture closes a dismissible %s with the closed value',
    async (presentation) => {
      const screen = await render(<></>)
      const promise = show({text: 'x', presentation, dismissible: true, buttons: objectButtons()})
      await flush()
      act(() => screen.getByTestId(DIALOG).props.onAccessibilityEscape())

      await expect(promise).resolves.toBe(false)
      expect(screen.queryByTestId(DIALOG)).toBeNull()
    }
  )

  it('has no escape action when not dismissible', async () => {
    const screen = await render(<></>)
    show({text: 'x', buttons: objectButtons()})
    await flush()

    expect(screen.getByTestId(DIALOG).props.onAccessibilityEscape).toBeUndefined()
  })

  it('renders no backdrop or anchor without dismissible', async () => {
    const screen = await render(<></>)
    show({text: 'x', buttons: objectButtons()})
    await flush()

    expect(screen.queryByTestId(BACKDROP)).toBeNull()
    expect(screen.queryByTestId('alert-dialog-anchor-test-id')).toBeNull()
  })
})

describe('AlertDialog array form', () => {
  it('resolves the index of the pressed label, with and without a variant', async () => {
    const screen = await render(<></>)
    const promise = show({
      title: 'Pick',
      buttons: [{text: 'COMMON.OK', variant: 'primary'}, null, {text: 'COMMON.BACK'}],
    })
    await flush()
    fireEvent.press(screen.getByText(formatMessage('COMMON.BACK')))

    await expect(promise).resolves.toBe(2)
    expect(screen.queryByTestId(DIALOG)).toBeNull()

    const first = show({buttons: [{text: 'COMMON.OK', variant: 'primary'}, {text: 'COMMON.BACK'}]})
    await flush()
    fireEvent.press(screen.getByText(formatMessage('COMMON.OK')))
    await expect(first).resolves.toBe(0)
  })

  it('gives every row the full card width so its label has room and is tappable', async () => {
    const screen = await render(<></>)
    show({buttons: [{text: 'COMMON.OK'}, {text: 'COMMON.BACK'}]})
    await flush()

    const label = screen.getByText(formatMessage('COMMON.OK'))
    let row = label.parent
    const widths: unknown[] = []
    while (row && row.props?.testID !== DIALOG) {
      widths.push(flat(row).width)
      row = row.parent
    }
    // Every styled ancestor between the label and the card that sets a width sets the full one.
    expect(widths.filter((width) => width !== undefined).every((width) => width === '100%')).toBe(
      true
    )
    expect(widths).toContain('100%')
  })

  it('uses the object form default (danger) for a label without a variant', async () => {
    const screen = await render(<></>)
    show({buttons: [{text: 'COMMON.OK'}, {text: 'COMMON.BACK', variant: 'danger'}]})
    await flush()

    const noVariant = flat(screen.getByText(formatMessage('COMMON.OK'))).color
    const danger = flat(screen.getByText(formatMessage('COMMON.BACK'))).color
    expect(noVariant).toBeDefined()
    expect(noVariant).toBe(danger)
  })
})
