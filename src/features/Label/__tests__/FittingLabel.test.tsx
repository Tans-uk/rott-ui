import React from 'react'

import {StyleSheet} from 'react-native'

import {setFontScale} from '../../../__tests__/utils/fontScale'
import {act, fireEvent, render} from '../../../__tests__/utils/testUtils'
import {FittingLabel} from '../components/FittingLabel'

const hidden = {includeHiddenElements: true}

interface Widths {
  /** Width of the label's box (text and its own padding) on one line at the normal text size. */
  natural?: number
  /** Width the label is drawn in. */
  drawn?: number
}

/** The label on show, and the hidden copy that measures it at the normal size. */
const partsOf = (view: Awaited<ReturnType<typeof render>>, text: string) => {
  const all = view.getAllByText(text, hidden)
  const measuring = all.filter((node) => node.props.allowFontScaling === false)
  const visible = all.filter((node) => node.props.allowFontScaling !== false)
  expect(visible).toHaveLength(1)
  expect(measuring.length).toBeLessThanOrEqual(1)

  return [visible[0], measuring[0]] as const
}

/** Jest draws no layout: these report the sizes a device would. */
const measure = (view: Awaited<ReturnType<typeof render>>, text: string, widths: Widths) => {
  const [visible, measuring] = partsOf(view, text)
  if (widths.natural !== undefined) {
    fireEvent(measuring, 'layout', {
      nativeEvent: {layout: {x: 0, y: 0, width: widths.natural, height: 20}},
    })
  }
  if (widths.drawn !== undefined) {
    fireEvent(visible, 'layout', {
      nativeEvent: {layout: {x: 0, y: 0, width: widths.drawn, height: 20}},
    })
  }
}

const label = <FittingLabel numberOfLines={1} fontSize='sm' testID='label' text='Incoming' />

describe('FittingLabel', () => {
  afterEach(async () => {
    await setFontScale(1)
  })

  it('renders only the label, unchanged, at the normal text size', async () => {
    const view = await render(label)
    const all = view.getAllByText('Incoming', hidden)

    expect(all).toHaveLength(1)
    expect(all[0].props.numberOfLines).toBe(1)
    expect(all[0].props.adjustsFontSizeToFit).toBeUndefined()
    expect(all[0].props.minimumFontScale).toBeUndefined()
    expect(all[0].props.onLayout).toBeUndefined()
  })

  it('measures the label with a hidden copy that takes no room, touch or screen reader', async () => {
    await setFontScale(2)
    const view = await render(label)
    const [visible, measuring] = partsOf(view, 'Incoming')
    // Android honours pointerEvents only on a view group, not on a Text: the copy sits in a View.
    let holder = measuring.parent!
    while (typeof holder.type !== 'string') holder = holder.parent!

    expect(view.getAllByText('Incoming')).toEqual([visible])
    expect(measuring.props.testID).toBeUndefined()
    expect(measuring.props.numberOfLines).toBeUndefined()
    expect(measuring.props.accessible).toBe(false)
    expect(StyleSheet.flatten(measuring.props.style)).toMatchObject({fontSize: 12})
    expect(holder.type).toBe('View')
    expect(holder.props.pointerEvents).toBe('none')
    expect(holder.props.collapsable).toBe(false)
    expect(holder.props.accessible).toBe(false)
    expect(holder.props.importantForAccessibility).toBe('no-hide-descendants')
    expect(holder.props.accessibilityElementsHidden).toBe(true)
    expect(StyleSheet.flatten(holder.props.style)).toMatchObject({
      position: 'absolute',
      top: 0,
      left: 0,
      width: 1500,
      opacity: 0,
      alignItems: 'flex-start',
    })
  })

  it('gives the hidden copy nothing that identifies the label', async () => {
    await setFontScale(2)
    const ref = jest.fn()
    const view = await render(
      <FittingLabel
        // A Header title or CommonItem trailingText object can carry one (React 19 passes refs as props).
        {...({ref} as object)}
        numberOfLines={1}
        text='Incoming'
        testID='label'
        nativeID='native'
        id='element'
        accessibilityLabel='Incoming money'
        accessibilityHint='Opens the list'
        aria-label='Incoming money'
      />
    )
    const [visible, measuring] = partsOf(view, 'Incoming')

    for (const key of [
      'testID',
      'nativeID',
      'id',
      'accessibilityLabel',
      'accessibilityHint',
      'aria-label',
    ]) {
      expect(measuring.props[key]).toBeUndefined()
    }
    expect(visible.props.nativeID).toBe('native')
    expect(visible.props.testID).toBe('label')
    // The app's ref reaches the label on show, and only it.
    expect(ref).toHaveBeenCalledTimes(1)
  })

  it("measures the copy with the label's own padding and none of its sizing", async () => {
    await setFontScale(2)
    const padded = {paddingHorizontal: 10, width: 80, flex: 1, maxWidth: 90}
    const view = await render(<FittingLabel numberOfLines={1} text='Incoming' style={padded} />)
    const [, measuring] = partsOf(view, 'Incoming')
    const style = StyleSheet.flatten(measuring.props.style)

    expect(style.paddingHorizontal).toBe(10)
    expect(style.width).toBeUndefined()
    expect(style.maxWidth).toBeUndefined()
    expect(style.flex).toBeUndefined()
    expect(style.position).toBe('relative')

    // Box widths, padding included on both sides of the comparison: 70 of text + 20 of padding.
    measure(view, 'Incoming', {natural: 90, drawn: 85})
    expect(partsOf(view, 'Incoming')[0].props.adjustsFontSizeToFit).toBeUndefined()
    measure(view, 'Incoming', {drawn: 95})
    expect(partsOf(view, 'Incoming')[0].props.adjustsFontSizeToFit).toBe(true)
  })

  it('keeps the plain label until both sizes are known', async () => {
    await setFontScale(2)
    const view = await render(label)
    measure(view, 'Incoming', {natural: 50})

    expect(partsOf(view, 'Incoming')[0].props.adjustsFontSizeToFit).toBeUndefined()
  })

  it('shrinks a label that fits its width at the normal text size', async () => {
    await setFontScale(2)
    const view = await render(label)
    measure(view, 'Incoming', {natural: 50, drawn: 80})
    const [visible] = partsOf(view, 'Incoming')

    expect(visible.props.numberOfLines).toBe(1)
    expect(visible.props.adjustsFontSizeToFit).toBe(true)
    expect(visible.props.minimumFontScale).toBe(0.5)
  })

  it('keeps the "..." of a label that does not fit even at the normal text size', async () => {
    await setFontScale(2)
    const view = await render(label)
    measure(view, 'Incoming', {natural: 90, drawn: 80})
    const [visible] = partsOf(view, 'Incoming')

    expect(visible.props.numberOfLines).toBe(1)
    expect(visible.props.adjustsFontSizeToFit).toBeUndefined()
    expect(visible.props.minimumFontScale).toBeUndefined()
  })

  it('stops shrinking when its width narrows below the normal-size label, and resumes when it widens', async () => {
    await setFontScale(2)
    const view = await render(label)
    measure(view, 'Incoming', {natural: 50, drawn: 80})
    // The first width drawn while shrinking is the reference for later changes.
    measure(view, 'Incoming', {drawn: 78})
    expect(partsOf(view, 'Incoming')[0].props.adjustsFontSizeToFit).toBe(true)

    measure(view, 'Incoming', {drawn: 40})
    expect(partsOf(view, 'Incoming')[0].props.adjustsFontSizeToFit).toBeUndefined()

    measure(view, 'Incoming', {drawn: 120})
    expect(partsOf(view, 'Incoming')[0].props.adjustsFontSizeToFit).toBe(true)
  })

  it('stops shrinking when the first width after switching on is narrower than the normal-size label', async () => {
    await setFontScale(2)
    const view = await render(label)
    // Switching the shrink on left the width as it was, so no layout came in between.
    measure(view, 'Incoming', {natural: 50, drawn: 80})
    expect(partsOf(view, 'Incoming')[0].props.adjustsFontSizeToFit).toBe(true)

    measure(view, 'Incoming', {drawn: 40})
    expect(partsOf(view, 'Incoming')[0].props.adjustsFontSizeToFit).toBeUndefined()

    // The room widens again: the label fits at the normal size and may shrink again.
    measure(view, 'Incoming', {drawn: 90})
    expect(partsOf(view, 'Incoming')[0].props.adjustsFontSizeToFit).toBe(true)
  })

  it('keeps shrinking through the platform rounding of a shrunk label in the same room', async () => {
    await setFontScale(2)
    const view = await render(label)
    measure(view, 'Incoming', {natural: 100, drawn: 100})
    // iOS stops shrinking within about 1% of the room; Android in whole pixels.
    measure(view, 'Incoming', {drawn: 98})
    expect(partsOf(view, 'Incoming')[0].props.adjustsFontSizeToFit).toBe(true)

    // A room clearly narrower than the normal-size label is not rounding.
    measure(view, 'Incoming', {drawn: 96})
    expect(partsOf(view, 'Incoming')[0].props.adjustsFontSizeToFit).toBeUndefined()
  })

  it('measures again when the label changes', async () => {
    await setFontScale(2)
    const view = await render(label)
    measure(view, 'Incoming', {natural: 50, drawn: 80})
    expect(partsOf(view, 'Incoming')[0].props.adjustsFontSizeToFit).toBe(true)

    await view.rerenderAsync(
      <FittingLabel numberOfLines={1} fontSize='sm' testID='label' text='Incoming payments' />
    )
    expect(partsOf(view, 'Incoming payments')[0].props.adjustsFontSizeToFit).toBeUndefined()

    measure(view, 'Incoming payments', {natural: 100})
    expect(partsOf(view, 'Incoming payments')[0].props.adjustsFontSizeToFit).toBeUndefined()
  })

  it('follows a change of the text size, and drops the copy at the normal size', async () => {
    await setFontScale(2)
    const view = await render(label)
    measure(view, 'Incoming', {natural: 50, drawn: 80})

    await setFontScale(1.5)
    expect(partsOf(view, 'Incoming')[0].props.adjustsFontSizeToFit).toBe(true)
    expect(partsOf(view, 'Incoming')[0].props.minimumFontScale).toBeCloseTo(1 / 1.5)

    await setFontScale(1)
    expect(view.getAllByText('Incoming', hidden)).toHaveLength(1)
    expect(view.getByText('Incoming').props.adjustsFontSizeToFit).toBeUndefined()
  })

  it('calls the app onLayout and leaves a label alone that the app sizes itself', async () => {
    await setFontScale(2)
    const onLayout = jest.fn()
    const view = await render(
      <>
        <FittingLabel numberOfLines={1} text='Incoming' onLayout={onLayout} />
        <FittingLabel numberOfLines={2} text='Two lines' />
        <FittingLabel numberOfLines={1} adjustsFontSizeToFit={false} text='Own choice' />
      </>
    )
    measure(view, 'Incoming', {drawn: 80})
    expect(onLayout).toHaveBeenCalledTimes(1)

    expect(view.getAllByText('Two lines', hidden)).toHaveLength(1)
    expect(view.getAllByText('Own choice', hidden)).toHaveLength(1)
    expect(view.getByText('Own choice').props.adjustsFontSizeToFit).toBe(false)
    await act(async () => {})
  })
})
