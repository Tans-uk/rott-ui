import React from 'react'

import {StyleSheet, Text} from 'react-native'

import {fireEvent, render, within} from '../../../__tests__/utils/testUtils'
import {themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {resetWarnUnnamed} from '../../../utils/warnUnnamed'
import {ToggleInput} from '../components'

// An icon without onPress is decoration, hidden from screen readers.
const HIDDEN = {includeHiddenElements: true}

describe('Toggle Input -> icon slots', () => {
  it('renders the rightIcon before the switch without its onPress leaking to the toggle', async () => {
    const onToggle = jest.fn()
    const onIconPress = jest.fn()
    const {getByTestId} = await render(
      <ToggleInput
        name='t'
        label='Bildirim'
        onToggle={onToggle}
        rightIcon={{name: 'information', accessibilityLabel: 'Info', onPress: onIconPress}}
      />
    )
    fireEvent.press(getByTestId('input-field-right-icon'))
    expect(onIconPress).toHaveBeenCalledTimes(1)
    expect(onToggle).not.toHaveBeenCalled()
  })

  it('leftIcon render eder', async () => {
    const onToggle = jest.fn()
    const {getByTestId} = await render(
      <ToggleInput name='t' label='Bildirim' onToggle={onToggle} leftIcon={{name: 'lock'}} />
    )
    expect(getByTestId('input-field-left-icon', HIDDEN)).toBeTruthy()
  })
})

describe('Toggle Input -> ToggleRow delegation', () => {
  it('toggles when the row of an element label is pressed', async () => {
    const onToggle = jest.fn()
    const {getByRole} = await render(
      <ToggleInput
        name='t'
        label={(<Text>Custom</Text>) as unknown as string}
        accessibilityLabel='Custom'
        onToggle={onToggle}
      />
    )
    fireEvent.press(getByRole('switch'))
    expect(onToggle).toHaveBeenCalledWith(true)
  })

  it('renders the description, lock and badge', async () => {
    const {getByText, getByTestId} = await render(
      <ToggleInput
        testID='ti'
        name='t'
        label='SMS'
        description='Reminders by text'
        locked
        lockedLabel='Premium'
        onToggle={jest.fn()}
      />
    )
    expect(getByText('Reminders by text')).toBeTruthy()
    expect(getByText('Premium')).toBeTruthy()
    expect(getByTestId('t-toggle-row-test-id-lock')).toBeTruthy()
  })

  it('does not toggle when disabled, yet still reveals the input', async () => {
    const onToggle = jest.fn()
    const {getByText, getByRole, getByTestId} = await render(
      <ToggleInput
        name='t'
        label='Bildirim'
        inputLabel='Field'
        checked
        disabled
        onToggle={onToggle}
      />
    )
    fireEvent.press(getByText('Bildirim'))
    fireEvent.press(getByRole('switch'))
    expect(onToggle).not.toHaveBeenCalled()
    expect(getByTestId('toggle-t-input-test-id')).toBeTruthy()
  })

  it('only the switch toggles with pressableRow={false}', async () => {
    const onToggle = jest.fn()
    const {getByText, getByTestId} = await render(
      <ToggleInput name='t' label='Bildirim' pressableRow={false} onToggle={onToggle} />
    )
    fireEvent.press(getByText('Bildirim'))
    expect(onToggle).not.toHaveBeenCalled()
    fireEvent.press(getByTestId('toggle-container-test-id'))
    expect(onToggle).toHaveBeenCalledTimes(1)
  })

  it('keeps its own separators and the reveal; the row draws no separator', async () => {
    const {getByTestId, queryByTestId} = await render(
      <ToggleInput
        name='t'
        label='Bildirim'
        inputLabel='Field'
        checked
        bottomSeparator
        onToggle={jest.fn()}
      />
    )
    expect(getByTestId('toggle-t-input-test-id')).toBeTruthy()
    expect(getByTestId('t-bottom-separator-test-id')).toBeTruthy()
    expect(queryByTestId('t-toggle-row-test-id-separator')).toBeNull()
  })
})

describe('Toggle Input -> geometry and labels', () => {
  const flat = (node: any) => StyleSheet.flatten(node.props.style)

  it('keeps 16/16 padding on the row', async () => {
    const {getByRole} = await render(<ToggleInput name='t' label='A' onToggle={jest.fn()} />)
    expect(flat(getByRole('switch'))).toMatchObject({
      paddingHorizontal: display.normalize(16, 'width'),
      paddingVertical: display.normalize(16, 'width'),
    })
  })

  it('renders an InputLabelProps label and uses it as the accessibility label', async () => {
    const {getByText, getByRole} = await render(
      <ToggleInput name='t' label={{text: 'Alerts'}} onToggle={jest.fn()} />
    )
    expect(getByText('Alerts')).toBeTruthy()
    expect(getByRole('switch', {name: 'Alerts'})).toBeTruthy()
  })

  it('resolves the switch by its stable testID and keeps the icon gap', async () => {
    const onToggle = jest.fn()
    const {getByTestId} = await render(
      <ToggleInput name='t' label='A' onToggle={onToggle} rightIcon={{name: 'information'}} />
    )
    const sw = getByTestId('t-toggle-test-id')
    expect(within(sw).getByTestId('toggle-container-test-id')).toBeTruthy()
    expect(flat(within(sw).getByTestId('toggle-test-id'))).toMatchObject({
      width: display.px(64),
      height: display.px(32),
    })
    expect(flat(getByTestId('input-field-right-icon', HIDDEN)).marginRight).toBeGreaterThan(0)
  })
})

describe('Toggle Input -> label area', () => {
  it('adds no gap before the switch cluster', async () => {
    const {getByTestId} = await render(<ToggleInput name='t' label='A' onToggle={jest.fn()} />)
    let node: any = getByTestId('t-toggle-test-id').parent
    while (node && StyleSheet.flatten(node.props.style)?.marginLeft === undefined) {
      node = node.parent
    }
    expect(node === null || StyleSheet.flatten(node.props.style).marginLeft === 0).toBe(true)
  })
})

describe('Toggle Input -> label description', () => {
  it('uses label.description as the row description when description is not given', async () => {
    const {getByText} = await render(
      <ToggleInput
        name='t'
        onToggle={jest.fn()}
        label={{text: 'Bildirim', description: 'Kisa aciklama'}}
      />
    )
    expect(getByText('Kisa aciklama')).toBeOnTheScreen()
  })

  it('prefers the description prop over label.description', async () => {
    const {getByText, queryByText} = await render(
      <ToggleInput
        name='t'
        onToggle={jest.fn()}
        label={{text: 'Bildirim', description: 'Kisa aciklama'}}
        description='Prop aciklama'
      />
    )
    expect(getByText('Prop aciklama')).toBeOnTheScreen()
    expect(queryByText('Kisa aciklama')).toBeNull()
  })
})

describe('Toggle Input -> icon colour', () => {
  it('gives an icon the grey-800 default and lets an explicit variant win', async () => {
    const {toJSON, rerenderAsync} = await render(
      <ToggleInput name='t' label='A' onToggle={jest.fn()} leftIcon={{name: 'lock'}} />
    )
    const grey = `"fill":"${themeConfig.colors['grey-800']}"`
    expect(JSON.stringify(toJSON())).toContain(grey)
    expect(JSON.stringify(toJSON())).not.toContain(`"fill":"${themeConfig.colors.white}"`)

    await rerenderAsync(
      <ToggleInput
        name='t'
        label='A'
        onToggle={jest.fn()}
        leftIcon={{name: 'lock', variant: 'primary'}}
      />
    )
    expect(JSON.stringify(toJSON())).not.toContain(grey)
  })
})

describe('Toggle Input -> a revealed field without a name', () => {
  let warn: jest.SpyInstance

  // React Native itself warns once about a deprecated export, so only the library's lines count.
  const libraryWarnings = () =>
    warn.mock.calls.map(([text]) => text).filter((text) => `${text}`.startsWith('[rott-ui]'))

  beforeEach(() => {
    resetWarnUnnamed()
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => warn.mockRestore())

  it.each([
    {inputType: 'default'},
    {inputType: 'amount'},
    {inputLabel: ''},
    {inputLabel: {text: ''}},
  ] as const)('warns once and names inputLabel, case %#', async (props) => {
    const input = <ToggleInput name='t' label='Limit' checked onToggle={jest.fn()} {...props} />
    const {rerenderAsync} = await render(input)
    await rerenderAsync(React.cloneElement(input, {key: 'second'}))

    expect(libraryWarnings()).toEqual([
      '[rott-ui] Input: a field of type "toggle" shows an input that has no name for screen readers; pass inputLabel.',
    ])
  })

  it.each([
    {checked: true, inputLabel: 'Amount'},
    {checked: true, inputLabel: {text: 'Amount'}},
    {checked: false},
    {checked: true, disabledInput: false},
  ])('does not warn with an inputLabel or without a field, case %#', async (props) => {
    await render(<ToggleInput name='t' label='Limit' onToggle={jest.fn()} {...props} />)

    expect(libraryWarnings()).toEqual([])
  })
})
