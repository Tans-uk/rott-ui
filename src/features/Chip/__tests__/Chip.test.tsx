import React from 'react'

import {StyleSheet, Text, View} from 'react-native'

import {setFontScale} from '../../../__tests__/utils/fontScale'
import {fireEvent, render} from '../../../__tests__/utils/testUtils'
import {PILL_RADIUS} from '../../../hooks/useLargeText'
import {colorFromVariant, display} from '../../../utils'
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
    expect(flat(view.getByTestId('chip-pill', hidden))).toMatchObject({
      backgroundColor: unselected.background,
      borderColor: unselected.border,
    })
    expect(flat(view.getByText('Kedi'))).toMatchObject({color: unselected.text})
    expect(flat(view.getByText('Kedi')).fontWeight).toBe(400)
    const selected = getChipColors({appearance: 'solid', tone: 'danger', selected: true})
    await view.rerenderAsync(<Chip label='Kedi' selected appearance='solid' tone='danger' />)
    expect(flat(view.getByTestId('chip-pill', hidden))).toMatchObject({
      backgroundColor: selected.background,
      borderColor: selected.border,
    })
    expect(flat(view.getByText('Kedi'))).toMatchObject({color: selected.text, fontWeight: 700})
  })

  it('md is 40 high, sm is 32, pill radius', async () => {
    const md = await render(<Chip label='Kedi' />)
    expect(flat(md.getByTestId('chip-pill', hidden))).toMatchObject({height: 40, borderRadius: 20})
    await md.rerenderAsync(<Chip label='Kedi' size='sm' />)
    const sm = md
    expect(flat(sm.getByTestId('chip-pill', hidden))).toMatchObject({height: 32, borderRadius: 16})
  })

  it.each(['sm', 'md'] as const)('gives the chip a real 44pt touch area (%s)', async (size) => {
    const {getByTestId} = await render(<Chip label='Kedi' size={size} onRemove={jest.fn()} />)
    expect(flat(getByTestId('chip')).height).toBe(44)
    expect(getByTestId('chip-body').props.hitSlop).toBeUndefined()
    expect(getByTestId('chip-remove').props.hitSlop).toBeUndefined()
    expect(flat(getByTestId('chip-body')).minHeight).toBeGreaterThanOrEqual(44)
    expect(flat(getByTestId('chip-remove')).minHeight).toBeGreaterThanOrEqual(44)
    expect(flat(getByTestId('chip-remove')).width).toBeGreaterThanOrEqual(44)
  })

  it('centres the visible pill inside the touch area', async () => {
    const md = await render(<Chip label='Kedi' />)
    expect(flat(md.getByTestId('chip-pill', hidden))).toMatchObject({top: 2, height: 40})
    expect(md.getByTestId('chip-pill', hidden).props.pointerEvents).toBe('none')
    await md.rerenderAsync(<Chip label='Kedi' size='sm' />)
    expect(flat(md.getByTestId('chip-pill', hidden))).toMatchObject({top: 6, height: 32})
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

  it('drops the pressed opacity when the chip is disabled mid-press', async () => {
    const view = await render(<Chip label='Kedi' onPress={jest.fn()} onRemove={jest.fn()} />)
    await fireEvent(view.getByTestId('chip-body'), 'pressIn')
    expect(flat(view.getByTestId('chip-body')).opacity).toBe(0.7)
    await view.rerenderAsync(
      <Chip label='Kedi' disabled onPress={jest.fn()} onRemove={jest.fn()} />
    )
    expect(flat(view.getByTestId('chip-body')).opacity).toBeUndefined()
    await view.rerenderAsync(<Chip label='Kedi' onPress={jest.fn()} onRemove={jest.fn()} />)
    expect(flat(view.getByTestId('chip-body')).opacity).not.toBe(0.7)
  })

  it('keeps a body press when the remove button appears', async () => {
    const view = await render(<Chip label='Kedi' onPress={jest.fn()} />)
    await fireEvent(view.getByTestId('chip-body'), 'pressIn')
    await view.rerenderAsync(<Chip label='Kedi' onPress={jest.fn()} onRemove={jest.fn()} />)
    expect(flat(view.getByTestId('chip-body')).opacity).toBe(0.7)
  })

  it('applies backgroundColor, borderColor and borderWidth to the pill, not the root', async () => {
    const view = await render(
      <Chip label='Kedi' selected backgroundColor='#123456' borderColor='#654321' borderWidth={3} />
    )
    expect(flat(view.getByTestId('chip-pill', hidden))).toMatchObject({
      backgroundColor: '#123456',
      borderColor: '#654321',
      borderWidth: 3,
    })
    const root = flat(view.getByTestId('chip'))
    expect(root.backgroundColor).toBeUndefined()
    expect(root.borderColor).toBeUndefined()
    expect(root.borderWidth).toBeUndefined()
    await view.rerenderAsync(<Chip label='Kedi' backgroundColor='primary' />)
    expect(flat(view.getByTestId('chip-pill', hidden)).backgroundColor).toBe(
      colorFromVariant('primary')
    )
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

describe('Chip with a larger system text size', () => {
  afterEach(async () => {
    await setFontScale(1)
  })

  const colors = getChipColors({appearance: 'outline', tone: 'primary', selected: false})

  it('keeps the fixed heights and the one-line label at the default size', async () => {
    const {getByTestId, getByText} = await render(
      <>
        <Chip testID='md' label='Medium' />
        <Chip testID='sm' label='Small' size='sm' />
      </>
    )

    expect(flat(getByTestId('md'))).toEqual({
      alignItems: 'stretch',
      alignSelf: 'flex-start',
      flexDirection: 'row',
      height: 44,
    })
    expect(flat(getByTestId('md-pill', hidden))).toEqual({
      position: 'absolute',
      left: 0,
      right: 0,
      top: 2,
      height: 40,
      borderRadius: 20,
      borderWidth: 1,
      backgroundColor: colors.background,
      borderColor: colors.border,
      flex: undefined,
      flexDirection: 'column',
    })
    expect(flat(getByTestId('sm-pill', hidden))).toMatchObject({top: 6, height: 32})
    expect(flat(getByTestId('sm-pill', hidden)).bottom).toBeUndefined()
    expect(getByText('Medium').props.adjustsFontSizeToFit).toBeUndefined()
    expect(getByText('Medium').props.minimumFontScale).toBeUndefined()
  })

  it('grows with its label: the heights become minimums', async () => {
    await setFontScale(1.5)
    const {getByTestId} = await render(
      <>
        <Chip testID='md' label='Medium' />
        <Chip testID='sm' label='Small' size='sm' />
      </>
    )

    expect(flat(getByTestId('md'))).toMatchObject({minHeight: 44})
    expect(flat(getByTestId('md')).height).toBeUndefined()
    // The pill keeps its inset from the touch row instead of a height, so it grows with it.
    // ...and a radius of at least half its height, so it stays a pill.
    expect(flat(getByTestId('md-pill', hidden))).toMatchObject({
      top: 2,
      bottom: 2,
      borderRadius: PILL_RADIUS,
    })
    expect(flat(getByTestId('md-pill', hidden)).height).toBeUndefined()
    expect(flat(getByTestId('sm-pill', hidden))).toMatchObject({
      top: 6,
      bottom: 6,
      borderRadius: PILL_RADIUS,
    })
    expect(flat(getByTestId('sm-pill', hidden)).height).toBeUndefined()
  })

  it('never gets shorter than a minHeight the app gave: the larger of the two wins', async () => {
    await setFontScale(2)
    const {getByTestId} = await render(
      <>
        <Chip testID='tall' label='Tall' minHeight={60} />
        <Chip testID='short' label='Short' minHeight={20} />
      </>
    )

    expect(flat(getByTestId('tall')).minHeight).toBe(display.normalize(60))
    expect(flat(getByTestId('tall')).height).toBeUndefined()
    expect(flat(getByTestId('short')).minHeight).toBe(44)
    expect(flat(getByTestId('short')).height).toBeUndefined()
  })

  it('keeps the box of the default size with an app height, maxHeight or % minHeight', async () => {
    const ids = ['height', 'max', 'percent']
    const parts = (view: any) =>
      ids.flatMap((id) => [
        flat(view.getByTestId(id)),
        flat(view.getByTestId(`${id}-pill`, hidden)),
        flat(view.getByTestId(`${id}-body`)),
      ])
    const chips = (
      <>
        <Chip testID='height' label='A' height={50} />
        <Chip testID='max' label='B' maxHeight={44} />
        <Chip testID='percent' label='C' minHeight='50%' />
      </>
    )
    const atDefault = await render(chips)
    const before = parts(atDefault)
    await atDefault.unmountAsync()
    await setFontScale(2)
    const atLarge = await render(chips)

    expect(parts(atLarge)).toEqual(before)
  })

  it('draws the same label as at the default size: nothing shrinks', async () => {
    const labelProps = async () => {
      const view = await render(<Chip label='A long filter name' count={3} icon='arrow-left' />)
      const labels = view.getAllByText('A long filter name', hidden)
      expect(labels).toHaveLength(1)
      const props = labels[0].props
      await view.unmountAsync()

      return props
    }
    const atDefault = await labelProps()
    await setFontScale(2)
    const atLarge = await labelProps()

    expect(atLarge).toEqual(atDefault)
    expect(atLarge.numberOfLines).toBe(1)
    expect(atLarge.ellipsizeMode).toBe('tail')
    expect(atLarge.adjustsFontSizeToFit).toBeUndefined()
    expect(atLarge.minimumFontScale).toBeUndefined()
    expect(atLarge.onLayout).toBeUndefined()
  })

  it('pads the body by the pill inset, so the pill wraps a label taller than 44', async () => {
    const view = await render(
      <>
        <Chip testID='md' label='Medium' />
        <Chip testID='sm' label='Small' size='sm' onRemove={jest.fn()} />
      </>
    )
    expect(flat(view.getByTestId('md-body')).paddingVertical).toBeUndefined()
    expect(flat(view.getByTestId('sm-body')).paddingVertical).toBeUndefined()

    await setFontScale(1.5)

    expect(flat(view.getByTestId('md-body')).paddingVertical).toBe(2)
    expect(flat(view.getByTestId('sm-body')).paddingVertical).toBe(6)
    expect(flat(view.getByTestId('md-body'))).toMatchObject({minHeight: 44, paddingLeft: 12})
  })
})
