import React from 'react'

import {fireEvent, render} from '../../../__tests__/utils/testUtils'
import {resetWarnUnnamed} from '../../../utils/warnUnnamed'
import {CommonItem} from '../components'
import type {CommonItemProps} from '../models'

const ROW = 'row'
const HIDDEN = {includeHiddenElements: true}

const act = (node: any, actionName: string) =>
  fireEvent(node, 'accessibilityAction', {nativeEvent: {actionName}})

const row = (props: Partial<CommonItemProps> & Record<string, unknown> = {}) => (
  <CommonItem testID={ROW} title='Bills' {...props} />
)

let warn: jest.SpyInstance

// React Native itself warns once about a deprecated export, so only the library's lines count.
const libraryWarnings = () =>
  warn.mock.calls.map(([text]) => text).filter((text) => `${text}`.startsWith('[rott-ui]'))

beforeEach(() => {
  resetWarnUnnamed()
  warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => warn.mockRestore())

describe('Common Item -> its pressable icons as actions of the row', () => {
  it('offers each named icon, and an action presses that icon alone', async () => {
    const onPress = jest.fn()
    const left = jest.fn()
    const right = jest.fn()
    const {getByTestId} = await render(
      row({
        value: 'bills',
        onPress,
        leftIcon: {name: 'star', accessibilityLabel: 'Favourite', onPress: left},
        rightIcon: {name: 'information', accessibilityLabel: 'Details', onPress: right},
      })
    )

    // VoiceOver reads the name, not the label, on React Native's new architecture.
    expect(getByTestId(ROW).props.accessibilityActions).toEqual([
      {name: 'Favourite', label: 'Favourite'},
      {name: 'Details', label: 'Details'},
    ])

    act(getByTestId(ROW), 'Favourite')
    expect([left, right, onPress].map((fn) => fn.mock.calls.length)).toEqual([1, 0, 0])

    act(getByTestId(ROW), 'Details')
    expect([left, right, onPress].map((fn) => fn.mock.calls.length)).toEqual([1, 1, 0])

    // `activate` is not in the list, so a double tap stays the press of the row.
    fireEvent.press(getByTestId(ROW))
    expect(onPress).toHaveBeenCalledWith('bills')
    expect([left, right, onPress].map((fn) => fn.mock.calls.length)).toEqual([1, 1, 1])
    expect(libraryWarnings()).toEqual([])
  })

  it('offers two icons with the same name once, for the left one', async () => {
    const left = jest.fn()
    const right = jest.fn()
    const {getByTestId} = await render(
      row({
        leftIcon: {name: 'star', accessibilityLabel: 'Details', onPress: left},
        rightIcon: {name: 'information', accessibilityLabel: 'Details', onPress: right},
      })
    )

    expect(getByTestId(ROW).props.accessibilityActions).toEqual([
      {name: 'Details', label: 'Details'},
    ])

    act(getByTestId(ROW), 'Details')
    expect(left).toHaveBeenCalledTimes(1)
    expect(right).not.toHaveBeenCalled()
  })

  it('gives the icon an event, so a handler that stops it does not throw', async () => {
    const stopPropagation = jest.fn()
    const {getByTestId} = await render(
      row({
        rightIcon: {
          name: 'information',
          accessibilityLabel: 'Details',
          onPress: (event: any) => event.stopPropagation(),
        },
      })
    )

    fireEvent(getByTestId(ROW), 'accessibilityAction', {
      nativeEvent: {actionName: 'Details'},
      stopPropagation,
    })

    expect(stopPropagation).toHaveBeenCalledTimes(1)
  })

  it.each(['leftIcon', 'rightIcon'])(
    'warns once about an unnamed %s, not offered',
    async (side) => {
      const ui = row({[side]: {name: 'star', onPress: () => {}}})
      const {getByTestId, rerenderAsync} = await render(ui)
      expect(getByTestId(ROW).props.accessibilityActions).toBeUndefined()

      await rerenderAsync(React.cloneElement(ui, {key: 'second'}))
      expect(libraryWarnings()).toEqual([
        `[rott-ui] CommonItem: ${side} has onPress but no accessibilityLabel, so a screen reader cannot name it; pass ${side}.accessibilityLabel.`,
      ])
    }
  )

  it('neither offers nor warns about an icon the app named with an empty text', async () => {
    const {getByTestId} = await render(
      row({rightIcon: {name: 'star', accessibilityLabel: '', onPress: () => {}}})
    )

    expect(getByTestId(ROW).props.accessibilityActions).toBeUndefined()
    expect(libraryWarnings()).toEqual([])
  })

  it.each([
    {leftIcon: 'star', rightIcon: 'star'},
    {leftIcon: {name: 'star'}, rightIcon: {name: 'star', accessibilityLabel: 'Star'}},
    {showChevron: true, onPress: () => {}},
  ])('offers nothing for icons without a press of their own, case %#', async (props) => {
    const {getByTestId} = await render(row(props as Partial<CommonItemProps>))

    expect(getByTestId(ROW).props.accessibilityActions).toBeUndefined()
    expect(libraryWarnings()).toEqual([])
  })

  it('offers no icon that the selection mark replaces', async () => {
    const icon = {name: 'star', onPress: () => {}} as const
    const {getByTestId} = await render(
      row({
        showSelected: true,
        selectedPosition: 'left',
        leftIcon: {...icon, accessibilityLabel: 'Favourite'},
        rightIcon: icon,
      })
    )

    expect(getByTestId(ROW).props.accessibilityActions).toBeUndefined()
    expect(libraryWarnings()).toEqual([])
  })

  it('offers no action on a disabled row, nor for a disabled icon', async () => {
    const onPress = jest.fn()
    const leftIcon = {name: 'star', accessibilityLabel: 'Favourite', onPress} as const
    const {getByTestId, rerenderAsync} = await render(row({selectionDisabled: true, leftIcon}))
    expect(getByTestId(ROW).props.accessibilityActions).toBeUndefined()
    act(getByTestId(ROW), 'Favourite')

    await rerenderAsync(row({leftIcon: {...leftIcon, disabled: true}}))
    expect(getByTestId(ROW).props.accessibilityActions).toBeUndefined()
    act(getByTestId(ROW), 'Favourite')

    expect(onPress).not.toHaveBeenCalled()
  })

  it.each(['leftIcon', 'rightIcon'])('a disabled %s is no action and no button', async (side) => {
    const onPress = jest.fn()
    const onRowPress = jest.fn()
    const icon = {name: 'star', accessibilityLabel: 'Favourite', disabled: true, onPress}
    const {getByTestId} = await render(row({onPress: onRowPress, [side]: icon}))
    const button = side === 'leftIcon' ? 'left-icon-test-id' : 'right-icon-test-id'

    expect(getByTestId(ROW).props.accessibilityActions).toBeUndefined()
    act(getByTestId(ROW), 'Favourite')
    expect(onRowPress).not.toHaveBeenCalled()

    // A touch on it goes to the row.
    fireEvent.press(getByTestId(button))
    expect(onPress).not.toHaveBeenCalled()
    expect(onRowPress).toHaveBeenCalledTimes(1)
  })
})

describe('Common Item -> the check box of a selectable row', () => {
  it.each(['left', 'right'])('is hidden on the %s and logs nothing', async (selectedPosition) => {
    const {getByTestId, queryByTestId} = await render(
      row({showSelected: true, selectedPosition, selectedIconType: 'check'})
    )

    expect(queryByTestId('checkbox-input-test-id')).toBeNull()
    expect(getByTestId('checkbox-input-test-id', HIDDEN).props).toMatchObject({
      accessible: false,
      accessibilityElementsHidden: true,
      importantForAccessibility: 'no-hide-descendants',
    })
    expect(libraryWarnings()).toEqual([])
  })
})
