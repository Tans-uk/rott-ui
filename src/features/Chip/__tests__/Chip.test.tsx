import React from 'react'

import {StyleSheet, Text, View} from 'react-native'

import {fireEvent, render} from '../../../__tests__/utils/testUtils'
import {Chip} from '../components'
import {getChipColors} from '../utils'

import {createIntl} from 'react-intl'

const hidden = {includeHiddenElements: true}
const flat = (node: any) => StyleSheet.flatten(node.props.style)

describe('Chip', () => {
  it('calls onPress', async () => {
    const onPress = jest.fn()
    const {getByTestId} = await render(<Chip label='Kedi' onPress={onPress} />)
    await fireEvent.press(getByTestId('chip-body'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('does not press when disabled and hides ×', async () => {
    const onPress = jest.fn()
    const {getByTestId, queryByTestId} = await render(
      <Chip label='Kedi' disabled onPress={onPress} onRemove={jest.fn()} />
    )
    await fireEvent.press(getByTestId('chip-body'))
    expect(onPress).not.toHaveBeenCalled()
    expect(queryByTestId('chip-remove')).toBeNull()
    expect(flat(getByTestId('chip')).opacity).toBe(0.3)
  })

  it('uses getChipColors for unselected and selected', async () => {
    const unselected = getChipColors({appearance: 'outline', tone: 'primary', selected: false})
    const view = await render(<Chip label='Kedi' />)
    expect(flat(view.getByTestId('chip'))).toMatchObject({
      backgroundColor: unselected.background,
      borderColor: unselected.border,
    })
    expect(flat(view.getByText('Kedi'))).toMatchObject({color: unselected.text})
    expect(flat(view.getByText('Kedi')).fontWeight).toBe(400)
    const selected = getChipColors({appearance: 'solid', tone: 'danger', selected: true})
    await view.rerenderAsync(<Chip label='Kedi' selected appearance='solid' tone='danger' />)
    expect(flat(view.getByTestId('chip'))).toMatchObject({
      backgroundColor: selected.background,
      borderColor: selected.border,
    })
    expect(flat(view.getByText('Kedi'))).toMatchObject({color: selected.text, fontWeight: 700})
  })

  it('md is 40 high, sm is 32, pill radius', async () => {
    const md = await render(<Chip label='Kedi' />)
    expect(flat(md.getByTestId('chip'))).toMatchObject({height: 40, borderRadius: 20})
    await md.rerenderAsync(<Chip label='Kedi' size='sm' />)
    const sm = md
    expect(flat(sm.getByTestId('chip'))).toMatchObject({height: 32, borderRadius: 16})
  })

  it.each([
    ['sm', 32],
    ['md', 40],
  ] as const)('reaches a 44pt target (%s)', async (size, height) => {
    const {getByTestId} = await render(<Chip label='Kedi' size={size} onRemove={jest.fn()} />)
    const body = getByTestId('chip-body').props.hitSlop
    expect(body.left).toBe(0)
    expect(body.right).toBe(0)
    expect(body.top + body.bottom + height).toBeGreaterThanOrEqual(44)
    const remove = getByTestId('chip-remove').props.hitSlop
    expect(remove.top + remove.bottom + height).toBeGreaterThanOrEqual(44)
    const width = flat(getByTestId('chip-remove')).width
    expect(remove.left).toBe(0)
    expect(remove.left + remove.right + width).toBeGreaterThanOrEqual(44)
  })

  it('dims the body and the remove button while pressed', async () => {
    const {getByTestId} = await render(
      <Chip label='Kedi' onPress={jest.fn()} onRemove={jest.fn()} />
    )
    expect(flat(getByTestId('chip-body')).opacity).toBeUndefined()
    await fireEvent(getByTestId('chip-body'), 'pressIn')
    expect(flat(getByTestId('chip-body')).opacity).toBe(0.7)
    await fireEvent(getByTestId('chip-body'), 'pressOut')
    expect(flat(getByTestId('chip-body')).opacity).toBeUndefined()
    await fireEvent(getByTestId('chip-remove'), 'pressIn')
    expect(flat(getByTestId('chip-remove')).opacity).toBe(0.7)
  })

  it('shows count and reads "label, N"', async () => {
    const zero = await render(<Chip label='Kedi' count={0} />)
    expect(zero.getByTestId('chip-count')).toHaveTextContent('0')
    expect(zero.getByRole('button', {name: 'Kedi, 0'})).toBeTruthy()
    await zero.rerenderAsync(<Chip label='Kedi' count={120} />)
    const big = zero
    expect(big.getByTestId('chip-count')).toHaveTextContent('99+')
    expect(big.getByRole('button', {name: 'Kedi, 99+'})).toBeTruthy()
  })

  it('hides count when undefined', async () => {
    const {queryByTestId, getByRole} = await render(<Chip label='Kedi' />)
    expect(queryByTestId('chip-count')).toBeNull()
    expect(getByRole('button', {name: 'Kedi'})).toBeTruthy()
  })

  it('accessibilityLabel overrides the computed label', async () => {
    const {getByRole} = await render(<Chip label='Kedi' count={3} accessibilityLabel='Cats' />)
    expect(getByRole('button', {name: 'Cats'})).toBeTruthy()
  })

  it('checkmark replaces icon only when selected', async () => {
    const selected = await render(<Chip label='Kedi' icon='remove' showCheckmark selected />)
    expect(selected.getByTestId('chip-check', hidden)).toBeTruthy()
    expect(selected.queryByTestId('chip-icon', hidden)).toBeNull()
    await selected.rerenderAsync(<Chip label='Kedi' icon='remove' showCheckmark />)
    const unselected = selected
    expect(unselected.queryByTestId('chip-check', hidden)).toBeNull()
    expect(unselected.getByTestId('chip-icon', hidden)).toBeTruthy()
  })

  it('renders leading when no icon is set', async () => {
    const {getByTestId} = await render(
      <Chip
        label='Kedi'
        leading={
          <View testID='custom-leading'>
            <Text>x</Text>
          </View>
        }
      />
    )
    expect(getByTestId('custom-leading')).toBeTruthy()
  })

  it('× is a separate button with its own label and does not press the chip', async () => {
    const onPress = jest.fn()
    const onRemove = jest.fn()
    const {getByRole} = await render(<Chip label='Kedi' onPress={onPress} onRemove={onRemove} />)
    expect(getByRole('button', {name: 'Kedi'})).toBeTruthy()
    await fireEvent.press(getByRole('button', {name: 'Remove Kedi'}))
    expect(onRemove).toHaveBeenCalledTimes(1)
    expect(onPress).not.toHaveBeenCalled()
  })

  it('removeAccessibilityLabel overrides the default', async () => {
    const {getByRole} = await render(
      <Chip label='Kedi' onRemove={jest.fn()} removeAccessibilityLabel='Sil' />
    )
    expect(getByRole('button', {name: 'Sil'})).toBeTruthy()
  })

  it('defaults to role button with selected state; accepts radio/checkbox', async () => {
    const button = await render(<Chip label='Kedi' selected />)
    const body = button.getByTestId('chip-body')
    expect(body.props.accessibilityRole).toBe('button')
    expect(body.props.accessibilityState).toMatchObject({selected: true})
    await button.rerenderAsync(<Chip label='Kedi' accessibilityRole='radio' selected />)
    const radio = button
    expect(radio.getByRole('radio', {name: 'Kedi'})).toBeTruthy()
    await radio.rerenderAsync(<Chip label='Kedi' accessibilityRole='checkbox' selected />)
    const checkbox = radio
    expect(checkbox.getByRole('checkbox', {name: 'Kedi'})).toBeTruthy()
  })

  it('matches snapshot (selected outline with count and ×)', async () => {
    const {toJSON} = await render(
      <Chip label='Kedi' selected count={3} onRemove={jest.fn()} onPress={jest.fn()} />
    )
    expect(toJSON()).toMatchSnapshot()
  })
})

describe('Chip localization without app translations', () => {
  // jest.setup mocks useIntl globally, so each test swaps in an intl with the messages under test.
  const mockedIntl = jest.requireMock('react-intl')
  const originalUseIntl = mockedIntl.useIntl
  afterAll(() => {
    mockedIntl.useIntl = originalUseIntl
  })
  afterEach(() => jest.restoreAllMocks())
  const renderWith = (messages: Record<string, string>) => {
    const intl = createIntl({locale: 'en-US', messages})
    mockedIntl.useIntl = () => intl

    return render(<Chip label='Kedi' onRemove={jest.fn()} />)
  }

  it('falls back to English and logs nothing when CHIP.REMOVE is missing', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => undefined)
    const {getByRole} = await renderWith({'APP.OTHER': 'x'})
    expect(getByRole('button', {name: 'Remove Kedi'})).toBeTruthy()
    expect(error).not.toHaveBeenCalled()
  })

  it('uses the app translation when present', async () => {
    const {getByRole} = await renderWith({'CHIP.REMOVE': '{label} kaldır'})
    expect(getByRole('button', {name: 'Kedi kaldır'})).toBeTruthy()
  })
})
