import React from 'react'

import {StyleSheet} from 'react-native'

import {act, fireEvent, render, within} from '../../../__tests__/utils/testUtils'
import en from '../../../libs/i18n/en-US.json'
import {display} from '../../../utils'
import {Icon} from '../../Icon'
import {CVCInput, Input} from '../components'
import {INPUT_FIELD_PADDING} from '../utils/fieldPadding'

const layout = (width: number, x = 0) => ({nativeEvent: {layout: {x, y: 0, width, height: 20}}})

describe('CVC Input -> Custom Input', () => {
  const inputTestId = 'input-test-id'
  const cvcIconTestId = 'info-icon-test-id'

  it('matches the snapshot on first render', async () => {
    const renderedInput = await render(
      <CVCInput name='test' accessibilityLabel='Field' testID={inputTestId} />
    )

    expect(renderedInput).toMatchSnapshot()
  })

  it('shows the info icon on first render', async () => {
    const {queryByTestId} = await render(
      <CVCInput name='test' accessibilityLabel='Field' testID={inputTestId} />
    )

    const cvcInputElement = queryByTestId(cvcIconTestId)

    expect(cvcInputElement).not.toBeNull()
  })

  it('leaves the content empty on first render', async () => {
    const {getByTestId} = await render(
      <CVCInput name='test' accessibilityLabel='Field' testID={inputTestId} />
    )

    const cvcInputElement = getByTestId(inputTestId)

    expect(cvcInputElement.props.value).toBeUndefined()
  })

  it('caps the length at 3 characters', async () => {
    const onChangeTextMock = jest.fn()
    const {getByTestId} = await render(
      <CVCInput
        name='test'
        accessibilityLabel='Field'
        testID={inputTestId}
        onChangeText={onChangeTextMock}
      />
    )
    const cvcInputElement = getByTestId(inputTestId)
    fireEvent.changeText(cvcInputElement, '125552')

    expect(onChangeTextMock).toHaveBeenCalledWith('125')
  })

  it('passes the 3-character cap to the native field by default', async () => {
    const {getByTestId} = await render(
      <CVCInput name='test' accessibilityLabel='Field' testID={inputTestId} />
    )

    expect(getByTestId(inputTestId)).toHaveProp('maxLength', 3)
  })

  it('lets a 4-digit code through with maxLength 4', async () => {
    const onChangeTextMock = jest.fn()
    const {getByTestId} = await render(
      <CVCInput
        name='test'
        accessibilityLabel='Field'
        testID={inputTestId}
        maxLength={4}
        onChangeText={onChangeTextMock}
      />
    )
    const cvcInputElement = getByTestId(inputTestId)
    fireEvent.changeText(cvcInputElement, '123456')

    expect(onChangeTextMock).toHaveBeenLastCalledWith('1234')
    expect(cvcInputElement).toHaveProp('maxLength', 4)
  })

  it("lets a 4-digit code through Input type='cvc' with maxLength 4", async () => {
    const onChangeTextMock = jest.fn()
    const {getByTestId} = await render(
      <Input
        type='cvc'
        name='test'
        label='CVC'
        testID={inputTestId}
        maxLength={4}
        onChangeText={onChangeTextMock}
      />
    )
    fireEvent.changeText(getByTestId(inputTestId), '1234')

    expect(onChangeTextMock).toHaveBeenLastCalledWith('1234')
  })

  it('is numeric', async () => {
    const onChangeTextMock = jest.fn()
    const {getByTestId} = await render(
      <CVCInput
        name='test'
        accessibilityLabel='Field'
        testID={inputTestId}
        onChangeText={onChangeTextMock}
      />
    )
    let cvcInputElement = getByTestId(inputTestId)
    const testText = '1A2b!'

    fireEvent.changeText(cvcInputElement, testText)

    expect(onChangeTextMock).toHaveBeenCalledWith('12')
  })

  it('shows the number-pad keyboard when the CVC input renders', async () => {
    const {getByTestId} = await render(
      <CVCInput name='test' accessibilityLabel='Field' testID={inputTestId} />
    )
    const cvcInputElement = getByTestId(inputTestId)

    expect(cvcInputElement.props.keyboardType).toBe('number-pad')
  })

  it('opens the CVC info dialog when the info icon is tapped', async () => {
    const {getByTestId, findByText} = await render(
      <CVCInput name='test' accessibilityLabel='Field' testID={inputTestId} />
    )

    fireEvent.press(getByTestId(cvcIconTestId))

    expect(await findByText(en['CVC.INFO.TITLE'])).toBeOnTheScreen()
  })

  describe('help text and info control', () => {
    const slotId = 'cvc-info-slot'
    const measureId = 'cvc-info-measure'
    // Where the help text was drawn before: 60 from the start of the field's content.
    const start = display.normalize(INPUT_FIELD_PADDING, 'width') + display.px(60)

    const renderWithLabel = (label = 'CVC') =>
      render(<Input name='cvc' type='cvc' label={label} testID={inputTestId} />)

    /** Lays out the slot after the label and the full help text measured on its own. */
    const lay = async (
      view: Awaited<ReturnType<typeof renderWithLabel>>,
      {slotX, slotWidth, natural}: {slotX: number; slotWidth: number; natural: number}
    ) => {
      await act(async () => {
        fireEvent(view.getByTestId(slotId), 'layout', layout(slotWidth, slotX))
        // The measuring copy is hidden from accessibility, so it is looked up with hidden elements.
        fireEvent(
          view.getByTestId(measureId, {includeHiddenElements: true}),
          'layout',
          layout(natural)
        )
      })
    }

    it('sits in the label row, not over the field', async () => {
      const view = await renderWithLabel()

      const row = view.getByTestId('input-label-row-test-id')
      expect(within(row).getByTestId(cvcIconTestId)).toBeTruthy()
      expect(StyleSheet.flatten(view.getByTestId(cvcIconTestId).props.style)?.position).not.toBe(
        'absolute'
      )
    })

    it('is a button named by the CVC info title', async () => {
      const view = await renderWithLabel()

      const info = view.getByRole('button', {name: en['CVC.INFO.TITLE']})
      expect(info.props.testID).toBe(cvcIconTestId)
    })

    it('has a touch target of at least 44 points by its own frame, not a hitSlop', async () => {
      const view = await renderWithLabel()
      const info = view.getByTestId(cvcIconTestId)
      const style = StyleSheet.flatten(info.props.style)

      expect(info.props.hitSlop).toBeUndefined()
      expect(style.height).toBeGreaterThanOrEqual(44)
      expect(style.width).toBeGreaterThanOrEqual(44)
    })

    /** The height the control adds to the row it sits in: its own height plus its margins. */
    const addedHeight = (style: Record<string, number | undefined>) =>
      (style.height ?? 0) +
      (style.marginTop ?? style.marginVertical ?? 0) +
      (style.marginBottom ?? style.marginVertical ?? 0)

    it.each([
      ['the whole text', 320],
      ['only the icon', 120],
    ])(
      'adds no height to the label row when it shows %s, so the field starts where others do',
      async (_shown, slotWidth) => {
        const view = await renderWithLabel()
        await lay(view, {slotX: 40, slotWidth, natural: 200})

        const style = StyleSheet.flatten(view.getByTestId(cvcIconTestId).props.style)
        // Without a set height the control is as tall as its content, which adds to the row.
        expect(style.height).toBeGreaterThan(0)
        expect(addedHeight(style)).toBe(0)
      }
    )

    it('lines the icon up with the end of the row when only the icon shows', async () => {
      const view = await renderWithLabel()
      await lay(view, {slotX: 40, slotWidth: 120, natural: 200})

      const style = StyleSheet.flatten(view.getByTestId(cvcIconTestId).props.style)
      expect(style.marginRight).toBe(-(style.width - display.px(18)) / 2)
    })

    it('stays hidden until it is measured, so it never shows in the wrong place', async () => {
      const view = await renderWithLabel()

      expect(StyleSheet.flatten(view.getByTestId(slotId).props.style)?.opacity).toBe(0)
    })

    it('starts where it did before when the label is short and the text fits', async () => {
      const view = await renderWithLabel()
      await lay(view, {slotX: 40, slotWidth: 320, natural: 200})

      expect(StyleSheet.flatten(view.getByTestId(slotId).props.style)?.opacity).toBe(1)
      expect(view.getByText(en['CVC.LABEL.DESCRIPTION'])).toBeTruthy()
      expect(StyleSheet.flatten(view.getByTestId(cvcIconTestId).props.style)?.marginLeft).toBe(
        start - 40
      )
    })

    it('follows a long label at a small gap instead of running into it', async () => {
      const view = await renderWithLabel('A MUCH LONGER LABEL')
      await lay(view, {slotX: 180, slotWidth: 300, natural: 200})

      expect(view.getByText(en['CVC.LABEL.DESCRIPTION'])).toBeTruthy()
      expect(StyleSheet.flatten(view.getByTestId(cvcIconTestId).props.style)?.marginLeft).toBe(
        display.px(4)
      )
    })

    it('shows only the icon, at the end of the row, when the whole text does not fit', async () => {
      const view = await renderWithLabel()
      await lay(view, {slotX: 40, slotWidth: 120, natural: 200})

      const slot = view.getByTestId(slotId)
      expect(within(slot).queryByText(en['CVC.LABEL.DESCRIPTION'])).toBeNull()
      expect(StyleSheet.flatten(slot.props.style)?.justifyContent).toBe('flex-end')

      fireEvent.press(view.getByTestId(cvcIconTestId))
      expect(await view.findByText(en['CVC.INFO.TITLE'])).toBeOnTheScreen()
    })

    it('shows the text again when the row grows wide enough', async () => {
      const view = await renderWithLabel()
      await lay(view, {slotX: 40, slotWidth: 120, natural: 200})
      await lay(view, {slotX: 40, slotWidth: 320, natural: 200})

      expect(within(view.getByTestId(slotId)).getByText(en['CVC.LABEL.DESCRIPTION'])).toBeTruthy()
    })

    it('keeps the measuring copy away from screen readers and touches', async () => {
      const view = await renderWithLabel()
      const measure = view.getByTestId('cvc-info-measure-box', {includeHiddenElements: true})

      expect(measure.props.accessibilityElementsHidden).toBe(true)
      expect(measure.props.importantForAccessibility).toBe('no-hide-descendants')
      expect(measure.props.pointerEvents).toBe('none')
    })

    it('without a label, shows only the icon beside the digits, not over them', async () => {
      const view = await render(
        <Input name='cvc' accessibilityLabel='Field' type='cvc' testID={inputTestId} />
      )

      const info = view.getByTestId(cvcIconTestId)
      expect(view.queryByText(en['CVC.LABEL.DESCRIPTION'])).toBeNull()
      expect(StyleSheet.flatten(info.props.style)?.position).not.toBe('absolute')
      expect(info.props.accessibilityRole).toBe('button')
    })

    it('used on its own with a label, still shows the icon control', async () => {
      const view = await render(<CVCInput name='cvc' label='CVC' testID={inputTestId} />)

      const info = view.getByRole('button', {name: en['CVC.INFO.TITLE']})
      expect(info.props.testID).toBe(cvcIconTestId)
    })

    it('through Input with a label, shows one help control, in the label row', async () => {
      const view = await renderWithLabel()

      expect(view.getAllByTestId(cvcIconTestId)).toHaveLength(1)
      expect(
        within(view.getByTestId('input-label-row-test-id')).getByTestId(cvcIconTestId)
      ).toBeTruthy()
    })

    it('keeps room for the icon after a label wider than the row: the label shrinks and wraps', async () => {
      const view = await renderWithLabel('A LABEL FAR TOO LONG TO FIT IN ONE ROW BESIDE THE HELP')

      const label = StyleSheet.flatten(view.getByTestId('input-label-test-id').props.style)
      expect(label?.flexShrink).toBe(1)
      const slot = StyleSheet.flatten(view.getByTestId(slotId).props.style)
      expect(slot?.minWidth).toBeGreaterThanOrEqual(display.px(18) + display.px(4))
    })

    it('leaves the label of other input types as it was', async () => {
      const view = await render(<Input name='name' type='default' label='Name' />)

      const label = StyleSheet.flatten(view.getByTestId('input-label-test-id').props.style)
      expect(label?.flexShrink).toBeUndefined()
    })

    it('draws the help icon, not a tick, everywhere it shows', async () => {
      const view = await renderWithLabel()
      await lay(view, {slotX: 40, slotWidth: 320, natural: 200})
      const names = (root: {findAllByType: (type: unknown) => {props: {name?: string}}[]}) =>
        root.findAllByType(Icon).map(({props}) => props.name)

      // The control and the hidden measuring copy.
      const slot = names(view.getByTestId(slotId))
      expect(slot).toHaveLength(2)
      expect(new Set(slot)).toEqual(new Set(['circle-help']))

      const labelless = await render(
        <CVCInput name='cvc' accessibilityLabel='Field' testID='other' />
      )
      expect(names(labelless.getByTestId(cvcIconTestId))).toEqual(['circle-help'])
    })

    describe('touches around the label row', () => {
      const controlStyle = (view: Awaited<ReturnType<typeof render>>) =>
        StyleSheet.flatten(view.getByTestId(cvcIconTestId).props.style)

      // The box reaches up from the centre of the label row. Above the row is only the input's
      // own top spacing (label.marginTop, 16 by default); past it lies whatever is above the input.
      it("reaches up no further than the input's own top spacing", async () => {
        const view = await renderWithLabel()
        const style = controlStyle(view)

        expect(-style.marginTop).toBeLessThanOrEqual(display.normalize(16, 'width'))
        expect(style.height).toBe(44)
      })

      it('with no top spacing, reaches up only as far as the icon itself', async () => {
        const view = await render(
          <Input name='cvc' type='cvc' label={{text: 'CVC', marginTop: 0}} testID={inputTestId} />
        )
        const style = controlStyle(view)

        expect(-style.marginTop).toBe(display.px(18) / 2)
      })

      it('keeps the icon on the centre of the row whatever the reach', async () => {
        for (const label of ['CVC', {text: 'CVC', marginTop: 0}] as const) {
          const view = await render(
            <Input name='cvc' type='cvc' label={label} testID={inputTestId} />
          )
          const style = controlStyle(view)
          // Content is centred in the box less its bottom padding; that centre sits on the row's.
          const contentCentre = (style.height - (style.paddingBottom ?? 0)) / 2

          expect(style.marginTop + contentCentre).toBe(0)
          expect(addedHeight(style)).toBe(0)
        }
      })

      it('comes before the field in the tree, so the field takes touches where they overlap', async () => {
        const view = await renderWithLabel()
        type Node = {type: unknown; props: {testID?: unknown}}
        // Host views only, in tree order: the composite Input carries the same testID.
        const ids = view.UNSAFE_root.findAll(
          (node: Node) => typeof node.type === 'string' && typeof node.props.testID === 'string'
        ).map((node: Node) => node.props.testID as string)

        expect(ids.indexOf(cvcIconTestId)).toBeLessThan(ids.indexOf(inputTestId))
      })
    })
  })
})
