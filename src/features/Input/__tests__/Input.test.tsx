import React from 'react'

import {AccessibilityInfo, StyleSheet, Text, View} from 'react-native'

import {fireEvent, render, screen, userEvent} from '../../../__tests__/utils/testUtils'
import {themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {IconKeys} from '../../Icon'
import {Input} from '../components'

describe('Input -> Custom Input', () => {
  const inputTestId = 'input-test-id'
  const inputLabelTestId = 'input-label-test-id'
  const inputLabelDescriptionTestId = 'input-label-description-test-id'
  const inputLabelIconTestId = 'input-label-description-icon-test-id'
  const defaultLabel = 'Test Label'
  const defaultLabelDesc = 'Test Desc'
  const defaultName = 'input'

  it('input matches the snapshot on first render', async () => {
    const renderedInput = await render(
      <Input type='default' testID={inputTestId} label={defaultLabel} name={defaultName} />
    )

    expect(renderedInput).toMatchSnapshot()
  })

  it("shows the input's label uppercased", async () => {
    const {getByText} = await render(
      <Input type='default' testID={inputTestId} label={defaultLabel} name={defaultName} />
    )

    expect(getByText(defaultLabel.toUpperCase())).toBeTruthy()
  })

  it('keeps the label and description as written when uppercase is false', async () => {
    const {getByTestId} = await render(
      <Input
        type='default'
        testID={inputTestId}
        label={{text: 'E-posta adresi', description: 'iş', uppercase: false}}
        name={defaultName}
      />
    )

    expect(getByTestId(inputLabelTestId)).toHaveTextContent('E-posta adresi')
    expect(getByTestId(inputLabelDescriptionTestId)).toHaveTextContent('(iş)')
  })

  it('puts gap below the label and marginTop above it', async () => {
    const {getByTestId} = await render(
      <Input
        type='default'
        testID={inputTestId}
        label={{text: defaultLabel, gap: 8, marginTop: 24}}
        name={defaultName}
      />
    )

    const row = getByTestId('input-label-row-test-id')
    const {StyleSheet} = require('react-native')
    // The row's parent View is the wrapper that holds the label and the field.
    let wrapper = row.parent
    while (wrapper && wrapper.type !== 'View') wrapper = wrapper.parent

    expect(row).toHaveStyle({marginBottom: display.normalize(8, 'width')})
    expect(StyleSheet.flatten(wrapper?.props.style)?.paddingTop).toBe(
      display.normalize(24, 'width')
    )
  })

  it('keeps 16 above the label and nothing below it by default', async () => {
    const {getByTestId} = await render(
      <Input type='default' testID={inputTestId} label={defaultLabel} name={defaultName} />
    )

    const row = getByTestId('input-label-row-test-id')
    const {StyleSheet} = require('react-native')
    let wrapper = row.parent
    while (wrapper && wrapper.type !== 'View') wrapper = wrapper.parent

    expect(StyleSheet.flatten(row.props.style)?.marginBottom).toBeUndefined()
    expect(StyleSheet.flatten(wrapper?.props.style)?.paddingTop).toBe(
      display.normalize(16, 'width')
    )
  })

  it("hides the input's label when no text is given", async () => {
    const {queryByTestId} = await render(
      <Input
        type='default'
        testID={inputTestId}
        label=''
        name={defaultName}
        accessibilityLabel='Field'
      />
    )

    expect(queryByTestId(inputLabelTestId)).toBeNull()
  })

  it('shows the given placeholder', async () => {
    const {getByTestId} = await render(
      <Input type='default' testID={inputTestId} label={defaultLabel} name={defaultName} />
    )
    const renderedInput = getByTestId(inputTestId)

    expect(renderedInput.props.placeholder).toBe(defaultLabel)
  })

  it('falls back to the title as the placeholder when none is given', async () => {
    const placeholder = 'Test Placeholder'
    const {getByTestId} = await render(
      <Input
        type='default'
        testID={inputTestId}
        label={defaultLabel}
        placeholder={placeholder}
        name={defaultName}
      />
    )
    const renderedInput = getByTestId(inputTestId)

    expect(renderedInput.props.placeholder).toBe(placeholder)
  })

  it('renders the given input type correctly', async () => {
    const {rerenderAsync, getByTestId} = await render(
      <Input type='default' testID={inputTestId} label={defaultLabel} name={defaultName} />
    )
    const defaultInput = getByTestId(inputTestId)
    expect(defaultInput.props.keyboardType).toBe('default')

    await rerenderAsync(
      <Input testID={inputTestId} label={defaultLabel} type='numeric' name={defaultName} />
    )

    const numberInput = getByTestId(inputTestId)
    expect(numberInput.props.keyboardType).toBe('number-pad')
  })

  it('shows the label description when it is given', async () => {
    const {getByTestId} = await render(
      <Input
        type='default'
        testID={inputTestId}
        label={{text: defaultLabel, description: defaultLabelDesc}}
        name={defaultName}
      />
    )
    const labelElement = getByTestId(inputLabelTestId)
    expect(labelElement).toBeOnTheScreen()

    const labelDescriptionElement = getByTestId(inputLabelDescriptionTestId)
    expect(labelDescriptionElement).toBeOnTheScreen()
    expect(labelDescriptionElement).toHaveTextContent(`(${defaultLabelDesc.toUpperCase()})`)
  })

  it('renders the label icon when it is given', async () => {
    const mockIcon = 'INFORMATION' as IconKeys
    const {getByTestId} = await render(
      <Input
        type='default'
        testID={inputTestId}
        label={{
          text: defaultLabel,
          description: defaultLabelDesc,
          icon: {name: mockIcon},
        }}
        name={defaultName}
      />
    )
    const labelElement = getByTestId(inputLabelTestId)
    expect(labelElement).toBeOnTheScreen()

    const labelDescriptionIconElement = getByTestId(inputLabelIconTestId, {
      includeHiddenElements: true,
    })
    expect(labelDescriptionIconElement).toBeOnTheScreen()
  })

  it('calls onPress when the label icon is given', async () => {
    const mockIcon = 'INFORMATION' as IconKeys
    const mockIconOnPress = jest.fn()
    const {getByTestId} = await render(
      <Input
        type='default'
        testID={inputTestId}
        label={{
          text: defaultLabel,
          description: defaultLabelDesc,
          icon: {name: mockIcon, accessibilityLabel: 'Info', onPress: mockIconOnPress},
        }}
        name={defaultName}
      />
    )
    const labelElement = getByTestId(inputLabelTestId)
    expect(labelElement).toBeOnTheScreen()

    const labelDescriptionIconElement = getByTestId(inputLabelIconTestId)
    fireEvent.press(labelDescriptionIconElement)

    expect(mockIconOnPress).toHaveBeenCalled()
  })
})

describe('Input -> border suppresses Separator', () => {
  const separatorTestId = 'input-separator-test-id'

  it('hides the Separator when border is set and renderSeparator is omitted', async () => {
    const {queryByTestId} = await render(
      <Input
        type='default'
        name='b1'
        accessibilityLabel='Field'
        border={{width: 1, radius: 8, variant: 'grey-200'}}
      />
    )
    expect(queryByTestId(separatorTestId)).toBeNull()
  })

  it('keeps the Separator when border is set and renderSeparator is explicitly true', async () => {
    const {getByTestId} = await render(
      <Input
        type='default'
        name='b2'
        accessibilityLabel='Field'
        border={{width: 1}}
        renderSeparator
      />
    )
    expect(getByTestId(separatorTestId)).toBeTruthy()
  })

  it('keeps the Separator when no border is provided', async () => {
    const {getByTestId} = await render(
      <Input type='default' name='b3' accessibilityLabel='Field' />
    )
    expect(getByTestId(separatorTestId)).toBeTruthy()
  })
})

describe('Input -> outer spacing does not leak into TextInput', () => {
  it('applies marginBottom to the outer root Item without leaking into the TextInput style', async () => {
    const {getByTestId} = await render(
      <Input
        type='default'
        name='email'
        accessibilityLabel='Field'
        size='md'
        marginBottom={16}
        testID='leak-check-input'
      />
    )
    const input = getByTestId('leak-check-input')
    const {StyleSheet} = require('react-native')
    const flat = StyleSheet.flatten(input.props.style) ?? {}
    expect(flat.marginBottom).toBeUndefined()
  })
})

describe('Input -> type otp', () => {
  const separatorTestId = 'input-separator-test-id'
  const HIDDEN = {includeHiddenElements: true}

  beforeEach(() => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)
  })
  afterEach(() => jest.restoreAllMocks())

  it('renders 6 cells and no separator by default', async () => {
    const {queryByTestId} = await render(<Input name='otp' type='otp' />)

    expect(queryByTestId('otp-input-cell-5', HIDDEN)).toBeTruthy()
    expect(queryByTestId('otp-input-cell-6', HIDDEN)).toBeNull()
    expect(queryByTestId(separatorTestId)).toBeNull()
  })

  it('renders the separator only when renderSeparator is true', async () => {
    const {queryByTestId} = await render(<Input name='otp' type='otp' renderSeparator />)

    expect(queryByTestId(separatorTestId)).toBeTruthy()
  })

  it('shows errorMessage at once, without touched or onBlur', async () => {
    const {getByText} = await render(<Input name='otp' type='otp' errorMessage='Wrong code' />)

    expect(getByText('Wrong code')).toBeTruthy()
  })

  it('shows the label row', async () => {
    const {getByTestId} = await render(<Input name='otp' type='otp' label='Verification code' />)

    expect(getByTestId('input-label-row-test-id')).toBeTruthy()
  })

  it('has no horizontal padding on the label row, unlike default', async () => {
    const otp = await render(<Input name='otp' type='otp' label='Code' />)
    const otpRow = StyleSheet.flatten(otp.getByTestId('input-label-row-test-id').props.style) ?? {}
    expect(otpRow.paddingHorizontal ?? 0).toBe(0)

    const other = await render(<Input name='x' type='default' label='Code' />)
    const row = StyleSheet.flatten(other.getByTestId('input-label-row-test-id').props.style) ?? {}
    expect(row.paddingHorizontal).toBeGreaterThan(0)
  })

  it('passes the dark theme down to the cells', async () => {
    const {getByTestId} = await render(<Input name='otp' type='otp' theme='dark' />)

    const flat = StyleSheet.flatten(getByTestId('otp-input-cell-0', HIDDEN).props.style)
    expect(flat.backgroundColor).toBe(themeConfig.colors['grey-800'])
  })

  it('does not wrap the cells in the padded, filled field container', async () => {
    const {getByTestId} = await render(<Input name='otp' type='otp' theme='dark' />)

    let node = getByTestId('otp-input-row-test-id', HIDDEN).parent
    while (node) {
      const flat = StyleSheet.flatten(node.props?.style) ?? {}
      expect(flat.paddingHorizontal).not.toBe(16)
      expect(flat.backgroundColor).not.toBe(themeConfig.colors['grey-800'])
      node = node.parent
    }
  })

  it('keeps the otp placeholder colour unless one is passed', async () => {
    const plain = await render(<Input name='otp' type='otp' placeholder='-' />)
    const custom = await render(
      <Input name='otp' type='otp' placeholder='-' placeholderTextColor='#ff0000' />
    )
    const colorOf = (screen: typeof plain) =>
      StyleSheet.flatten(
        screen.getByTestId('otp-input-cell-0', HIDDEN).findByType(Text).props.style
      ).color

    expect(colorOf(plain)).toBe(themeConfig.colors['grey-500'])
    expect(colorOf(custom)).toBe('#ff0000')
  })

  it('dims a disabled otp input exactly once', async () => {
    const {getByTestId} = await render(<Input name='otp' type='otp' disabled />)

    const dimmed: number[] = []
    let node: any = getByTestId('otp-input-cell-0', HIDDEN)
    while (node) {
      // Only host views count; composite wrappers repeat their host's style.
      const opacity =
        typeof node.type === 'string' ? StyleSheet.flatten(node.props?.style)?.opacity : undefined
      if (opacity !== undefined && opacity !== 1) dimmed.push(opacity)
      node = node.parent
    }

    expect(dimmed).toEqual([0.3])
  })

  it('keeps the touched rule for pinPassword: errorMessage alone is not shown', async () => {
    const {queryByText} = await render(
      <Input name='pin' accessibilityLabel='Field' type='pinPassword' errorMessage='Wrong pin' />
    )

    expect(queryByText('Wrong pin')).toBeNull()
  })
})

describe('Input -> label inset', () => {
  const defaultLabel = 'Test Label'
  const defaultName = 'input'
  const rowPadding = (rendered: Awaited<ReturnType<typeof render>>) =>
    StyleSheet.flatten(rendered.getByTestId('input-label-row-test-id').props.style)
      ?.paddingHorizontal

  // The field wrapper is the closest ancestor of the text input that carries horizontal padding.
  const fieldPadding = (rendered: Awaited<ReturnType<typeof render>>) => {
    let node = rendered.getByTestId('default-input-test-id').parent

    while (node) {
      const padding = StyleSheet.flatten(node.props?.style)?.paddingHorizontal

      if (padding !== undefined) return padding
      node = node.parent
    }

    return undefined
  }

  it('lines the label up with the field padding by default', async () => {
    const rendered = await render(
      <Input type='default' name={defaultName} label={{text: defaultLabel}} />
    )

    expect(rowPadding(rendered)).toBe(fieldPadding(rendered))
    expect(rowPadding(rendered)).toBe(display.normalize(16, 'width'))
  })

  it('treats inset field the same as the default', async () => {
    const rendered = await render(
      <Input type='default' name={defaultName} label={{text: defaultLabel, inset: 'field'}} />
    )

    expect(rowPadding(rendered)).toBe(fieldPadding(rendered))
  })

  it('puts the label flush with the border for inset border', async () => {
    const rendered = await render(
      <Input type='default' name={defaultName} label={{text: defaultLabel, inset: 'border'}} />
    )

    expect(rowPadding(rendered)).toBe(0)
  })

  it('normalizes a number inset like other spacing props', async () => {
    const rendered = await render(
      <Input type='default' name={defaultName} label={{text: defaultLabel, inset: 24}} />
    )

    expect(rowPadding(rendered)).toBe(display.normalize(24, 'width'))
  })

  it('keeps the otp label flush by default', async () => {
    const rendered = await render(<Input type='otp' name='otp' label={{text: defaultLabel}} />)

    expect(rowPadding(rendered) ?? 0).toBe(0)
  })

  it('keeps the otp label flush for inset field', async () => {
    const rendered = await render(
      <Input type='otp' name='otp' label={{text: defaultLabel, inset: 'field'}} />
    )

    expect(rowPadding(rendered) ?? 0).toBe(0)
  })

  it('applies an explicit number inset on otp', async () => {
    const rendered = await render(
      <Input type='otp' name='otp' label={{text: defaultLabel, inset: 12}} />
    )

    expect(rowPadding(rendered)).toBe(display.normalize(12, 'width'))
  })
})

describe('Input -> masked types without a value', () => {
  it('keeps what is typed in a creditCard input', async () => {
    const onChangeTextMock = jest.fn()
    const user = userEvent.setup()
    await render(
      <Input
        type='creditCard'
        name='card'
        accessibilityLabel='Field'
        testID='card-input'
        onChangeText={onChangeTextMock}
      />
    )

    await user.type(screen.getByTestId('card-input'), '44443333')

    expect(screen.getByTestId('card-input')).toHaveProp('value', '4444-3333')
    expect(onChangeTextMock).toHaveBeenLastCalledWith('44443333')
  })
})

describe('Input -> flex', () => {
  /** The first host view Input renders: its outer wrapper. */
  const outerWrapper = () => {
    let node: any = screen.getByTestId('flex-parent').children[0]
    while (typeof node.type !== 'string') node = node.children[0]

    return node
  }
  const flexOf = (node: any) => StyleSheet.flatten(node.props.style)?.flex

  const renderWith = (flex?: number) =>
    render(
      <View testID='flex-parent'>
        <Input
          type='default'
          name='flex'
          accessibilityLabel='Field'
          testID='flex-input'
          flex={flex}
        />
      </View>
    )

  it('puts flex on the outer wrapper only', async () => {
    await renderWith(1)

    expect(flexOf(outerWrapper())).toBe(1)
    expect(screen.getByTestId('flex-input').props.flex).toBeUndefined()
    expect(flexOf(screen.getByTestId('flex-input'))).toBeUndefined()
  })

  it('adds no flex when none is given', async () => {
    await renderWith()

    expect(flexOf(outerWrapper())).toBeUndefined()
    expect(screen.getByTestId('flex-input').props.flex).toBeUndefined()
  })

  it('adds no flex for flex 0', async () => {
    await renderWith(0)

    expect(flexOf(outerWrapper())).toBeUndefined()
    expect(flexOf(screen.getByTestId('flex-input'))).toBeUndefined()
  })
})
