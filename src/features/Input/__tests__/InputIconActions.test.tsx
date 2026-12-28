import React from 'react'

import {fireEvent, render} from '../../../__tests__/utils/testUtils'
import {resetWarnUnnamed} from '../../../utils/warnUnnamed'
import {CheckBoxInput, SelectInput} from '../components'

const act = (node: any, actionName: string) =>
  fireEvent(node, 'accessibilityAction', {nativeEvent: {actionName}})

const list = [{label: 'Apple', value: 'apple'}]

let warn: jest.SpyInstance

// React Native itself warns once about a deprecated export, so only the library's lines count.
const libraryWarnings = () =>
  warn.mock.calls.map(([text]) => text).filter((text) => `${text}`.startsWith('[rott-ui]'))

beforeEach(() => {
  resetWarnUnnamed()
  warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => warn.mockRestore())

/** Draws the field and tells how often its own press ran. */
const fields = [
  {
    what: 'a select field',
    row: 'select-input-selection-test-id',
    draw: (props: Record<string, any>, onRowPress: () => void) => (
      <SelectInput name='s' list={list} onTouched={onRowPress} {...props} />
    ),
  },
  {
    what: 'a check box field',
    row: 'checkbox-input-test-id',
    draw: (props: Record<string, any>, onRowPress: () => void) => (
      <CheckBoxInput name='c' description='I agree' onCheckChange={onRowPress} {...props} />
    ),
  },
]

describe.each(fields)('the pressable icons of $what', ({row, draw}) => {
  it('are actions of the row, beside its own press', async () => {
    const onRowPress = jest.fn()
    const left = jest.fn()
    const right = jest.fn()
    const {getByTestId} = await render(
      draw(
        {
          leftIcon: {name: 'star', accessibilityLabel: 'Favourite', onPress: left},
          rightIcon: {name: 'information', accessibilityLabel: 'Details', onPress: right},
        },
        onRowPress
      )
    )
    const calls = () => [left, right, onRowPress].map((fn) => fn.mock.calls.length)

    expect(getByTestId(row).props.accessibilityActions).toEqual([
      {name: 'Favourite', label: 'Favourite'},
      {name: 'Details', label: 'Details'},
    ])

    act(getByTestId(row), 'Favourite')
    expect(calls()).toEqual([1, 0, 0])

    act(getByTestId(row), 'Details')
    expect(calls()).toEqual([1, 1, 0])

    // `activate` is not in the list, so a double tap stays the press of the row.
    fireEvent.press(getByTestId(row))
    expect(calls()).toEqual([1, 1, 1])
    expect(libraryWarnings()).toEqual([])
  })

  it('are offered once under the same name, for the left one', async () => {
    const left = jest.fn()
    const right = jest.fn()
    const {getByTestId} = await render(
      draw(
        {
          leftIcon: {name: 'star', accessibilityLabel: 'Details', onPress: left},
          rightIcon: {name: 'information', accessibilityLabel: 'Details', onPress: right},
        },
        () => {}
      )
    )

    expect(getByTestId(row).props.accessibilityActions).toEqual([
      {name: 'Details', label: 'Details'},
    ])

    act(getByTestId(row), 'Details')
    expect(left).toHaveBeenCalledTimes(1)
    expect(right).not.toHaveBeenCalled()
  })

  it('are not offered without a name, which the field warns about', async () => {
    const {getByTestId} = await render(
      draw({rightIcon: {name: 'information', onPress: () => {}}}, () => {})
    )

    expect(getByTestId(row).props.accessibilityActions).toBeUndefined()
    expect(libraryWarnings()).toEqual([
      '[rott-ui] Input: rightIcon has onPress but no accessibilityLabel, so a screen reader cannot name it; pass rightIcon.accessibilityLabel.',
    ])
  })

  it('are not offered without onPress, nor on a disabled field', async () => {
    const onPress = jest.fn()
    const icon = {name: 'information', accessibilityLabel: 'Details'}
    const {getByTestId, rerenderAsync} = await render(draw({rightIcon: icon}, () => {}))
    expect(getByTestId(row).props.accessibilityActions).toBeUndefined()

    await rerenderAsync(draw({disabled: true, rightIcon: {...icon, onPress}}, () => {}))
    expect(getByTestId(row).props.accessibilityActions).toBeUndefined()
    act(getByTestId(row), 'Details')
    expect(onPress).not.toHaveBeenCalled()
  })

  it('are not offered while the icon itself is disabled', async () => {
    const left = jest.fn()
    const right = jest.fn()
    const {getByTestId} = await render(
      draw(
        {
          leftIcon: {name: 'star', accessibilityLabel: 'Favourite', disabled: true, onPress: left},
          rightIcon: {name: 'information', accessibilityLabel: 'Details', onPress: right},
        },
        () => {}
      )
    )

    expect(getByTestId(row).props.accessibilityActions).toEqual([
      {name: 'Details', label: 'Details'},
    ])

    act(getByTestId(row), 'Favourite')
    expect(left).not.toHaveBeenCalled()
  })
})

describe('a check box field with actions of the app', () => {
  it('keeps them beside those of its icons', async () => {
    const onAccessibilityAction = jest.fn()
    const onPress = jest.fn()
    const {getByTestId} = await render(
      <CheckBoxInput
        name='c'
        description='I agree'
        rightIcon={{name: 'information', accessibilityLabel: 'Details', onPress}}
        accessibilityActions={[{name: 'terms', label: 'Read the terms'}]}
        onAccessibilityAction={onAccessibilityAction}
      />
    )
    const field = getByTestId('checkbox-input-test-id')

    expect(field.props.accessibilityActions).toEqual([
      {name: 'terms', label: 'Read the terms'},
      {name: 'Details', label: 'Details'},
    ])

    act(field, 'terms')
    expect(onAccessibilityAction).toHaveBeenCalledTimes(1)
    expect(onPress).not.toHaveBeenCalled()

    act(field, 'Details')
    expect(onAccessibilityAction).toHaveBeenCalledTimes(1)
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})

describe("a check box field with an action of the app that has an icon's name", () => {
  it("keeps the app's action alone", async () => {
    const accessibilityActions = [{name: 'Details', label: 'All details'}]
    const onAccessibilityAction = jest.fn()
    const onPress = jest.fn()
    const {getByTestId} = await render(
      <CheckBoxInput
        name='c'
        description='I agree'
        rightIcon={{name: 'information', accessibilityLabel: 'Details', onPress}}
        accessibilityActions={accessibilityActions}
        onAccessibilityAction={onAccessibilityAction}
      />
    )
    const field = getByTestId('checkbox-input-test-id')

    expect(field.props.accessibilityActions).toEqual(accessibilityActions)

    act(field, 'Details')
    expect(onAccessibilityAction).toHaveBeenCalledTimes(1)
    expect(onPress).not.toHaveBeenCalled()
  })
})

describe('the sheet of a multi-select field', () => {
  it('logs nothing about the check boxes of its rows', async () => {
    const {getByTestId, findByTestId} = await render(
      <SelectInput name='s' type='multiSelect' list={list} showSelected />
    )

    fireEvent.press(getByTestId('select-input-selection-test-id'))

    expect(await findByTestId('select-input-item-apple-test-id')).toBeOnTheScreen()
    expect(getByTestId('checkbox-input-test-id', {includeHiddenElements: true})).toBeOnTheScreen()
    expect(libraryWarnings()).toEqual([])
  })
})
