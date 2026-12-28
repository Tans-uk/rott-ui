import React from 'react'

import {AccessibilityInfo, StyleSheet, Text, TextInput} from 'react-native'

import {act, fireEvent, render} from '../../../__tests__/utils/testUtils'
import {themeConfig} from '../../../providers'
import {colorFromVariant} from '../../../utils'
import {OtpInput} from '../components'

import {createIntl} from 'react-intl'

import {withRepeat} from 'react-native-reanimated'

const FIELD = 'otp-input-test-id'
const ROW = 'otp-input-row-test-id'
const CURSOR = 'otp-input-cursor-test-id'
const cell = (i: number) => `otp-input-cell-${i}`

// Cells, row and cursor are hidden from accessibility on purpose.
const HIDDEN = {includeHiddenElements: true}

const flatten = (element: any) => StyleSheet.flatten(element.props.style)

describe('OtpInput', () => {
  beforeEach(() => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(false)
  })
  afterEach(() => jest.restoreAllMocks())

  it('matches the snapshot on first render', async () => {
    const screen = await render(<OtpInput name='otp' />)

    expect(screen).toMatchSnapshot()
  })

  it('renders 6 cells by default and the given length otherwise', async () => {
    const screen = await render(<OtpInput name='otp' />)
    expect(screen.queryByTestId(cell(5), HIDDEN)).toBeTruthy()
    expect(screen.queryByTestId(cell(6), HIDDEN)).toBeNull()

    const short = await render(<OtpInput name='otp' length={4} />)
    expect(short.queryByTestId(cell(3), HIDDEN)).toBeTruthy()
    expect(short.queryByTestId(cell(4), HIDDEN)).toBeNull()
  })

  it('shows typed characters in the first cells and leaves the rest empty', async () => {
    const screen = await render(<OtpInput name='otp' />)
    fireEvent.changeText(screen.getByTestId(FIELD), '12')

    expect(screen.getByTestId(cell(0), HIDDEN)).toHaveTextContent('1')
    expect(screen.getByTestId(cell(1), HIDDEN)).toHaveTextContent('2')
    for (let i = 2; i < 6; i++) {
      expect(screen.getByTestId(cell(i), HIDDEN)).toHaveTextContent('')
    }
  })

  it('cleans the text before passing it to onChangeText', async () => {
    const onChangeText = jest.fn()
    const screen = await render(<OtpInput name='otp' onChangeText={onChangeText} />)
    fireEvent.changeText(screen.getByTestId(FIELD), '12a3')

    expect(onChangeText).toHaveBeenCalledWith('123')
  })

  it('uppercases alphanumeric input', async () => {
    const onChangeText = jest.fn()
    const screen = await render(
      <OtpInput name='otp' characters='alphanumeric' onChangeText={onChangeText} />
    )
    const field = screen.getByTestId(FIELD)
    fireEvent.changeText(field, 'a7k2')

    expect(onChangeText).toHaveBeenCalledWith('A7K2')
    expect(field.props.autoCapitalize).toBe('characters')
    expect(field.props.keyboardType).toBe('default')
    expect(field.props.autoCorrect).toBe(false)
  })

  it('sets the one-time-code field props and ignores maxLength and secureTextEntry', async () => {
    const screen = await render(<OtpInput name='otp' secureTextEntry maxLength={2} />)
    const field = screen.getByTestId(FIELD)

    expect(field.props.textContentType).toBe('oneTimeCode')
    expect(field.props.autoComplete).toBe('sms-otp')
    expect(field.props.keyboardType).toBe('number-pad')
    expect(field.props.maxLength).toBeUndefined()
    expect(field.props.secureTextEntry).toBeFalsy()
  })

  describe('onComplete', () => {
    it('fires once when the code gets complete', async () => {
      const onComplete = jest.fn()
      const screen = await render(<OtpInput name='otp' onComplete={onComplete} />)
      const field = screen.getByTestId(FIELD)

      fireEvent.changeText(field, '12345')
      expect(onComplete).not.toHaveBeenCalled()
      fireEvent.changeText(field, '123456')
      expect(onComplete).toHaveBeenCalledTimes(1)
      expect(onComplete).toHaveBeenCalledWith('123456')
      fireEvent.changeText(field, '123456')
      expect(onComplete).toHaveBeenCalledTimes(1)
    })

    it('fires again after the code was shortened and completed again', async () => {
      const onComplete = jest.fn()
      const screen = await render(<OtpInput name='otp' onComplete={onComplete} />)
      const field = screen.getByTestId(FIELD)

      fireEvent.changeText(field, '123456')
      fireEvent.changeText(field, '12345')
      fireEvent.changeText(field, '123457')
      expect(onComplete).toHaveBeenCalledTimes(2)
      expect(onComplete).toHaveBeenLastCalledWith('123457')
    })

    it('fires once for two changes before a re-render', async () => {
      const onComplete = jest.fn()
      const screen = await render(<OtpInput name='otp' onComplete={onComplete} />)
      const field = screen.getByTestId(FIELD)
      await act(async () => {
        fireEvent.changeText(field, '123456')
        fireEvent.changeText(field, '123457')
      })

      expect(onComplete).toHaveBeenCalledTimes(1)
      expect(onComplete).toHaveBeenCalledWith('123456')
    })

    it('fires after a controlled reset', async () => {
      const onComplete = jest.fn()
      const screen = await render(<OtpInput name='otp' value='123456' onComplete={onComplete} />)
      await screen.rerenderAsync(<OtpInput name='otp' value='' onComplete={onComplete} />)
      fireEvent.changeText(screen.getByTestId(FIELD), '654321')

      expect(onComplete).toHaveBeenCalledTimes(1)
      expect(onComplete).toHaveBeenCalledWith('654321')
    })

    it('fires for a pasted code over a partial entry with the inserted code only', async () => {
      const onComplete = jest.fn()
      const onChangeText = jest.fn()
      const screen = await render(
        <OtpInput name='otp' onComplete={onComplete} onChangeText={onChangeText} />
      )
      const field = screen.getByTestId(FIELD)
      fireEvent.changeText(field, '12')
      // The caret is pinned at the end, so the native text is the old value plus the paste.
      fireEvent.changeText(field, '12123456')

      expect(onChangeText).toHaveBeenLastCalledWith('123456')
      expect(onComplete).toHaveBeenCalledTimes(1)
      expect(onComplete).toHaveBeenCalledWith('123456')
    })

    it('cuts a doubled autofill on an empty field to the first code', async () => {
      const onComplete = jest.fn()
      const screen = await render(<OtpInput name='otp' onComplete={onComplete} />)
      fireEvent.changeText(screen.getByTestId(FIELD), '123456123456')

      expect(onComplete).toHaveBeenCalledWith('123456')
    })

    it('keeps normal typing over a partial entry unchanged', async () => {
      const onChangeText = jest.fn()
      const onComplete = jest.fn()
      const screen = await render(
        <OtpInput name='otp' onChangeText={onChangeText} onComplete={onComplete} />
      )
      const field = screen.getByTestId(FIELD)
      fireEvent.changeText(field, '12')
      fireEvent.changeText(field, '1234')

      expect(onChangeText).toHaveBeenLastCalledWith('1234')
      expect(onComplete).not.toHaveBeenCalled()
    })

    it('keeps the first characters when a paste over a partial entry is too short', async () => {
      const onChangeText = jest.fn()
      const screen = await render(<OtpInput name='otp' onChangeText={onChangeText} />)
      const field = screen.getByTestId(FIELD)
      fireEvent.changeText(field, '12')
      fireEvent.changeText(field, '1234567')

      expect(onChangeText).toHaveBeenLastCalledWith('123456')
    })

    it('fires for every full input while a controlled parent rejects the change', async () => {
      const onComplete = jest.fn()
      const screen = await render(
        <OtpInput name='otp' value='' onChangeText={() => undefined} onComplete={onComplete} />
      )
      const field = screen.getByTestId(FIELD)
      fireEvent.changeText(field, '123456')
      expect(onComplete).toHaveBeenCalledTimes(1)
      // The parent never accepted, so the next full input starts from the displayed empty value.
      await act(async () => undefined)
      fireEvent.changeText(field, '123456')

      expect(onComplete).toHaveBeenCalledTimes(2)
    })

    describe('paste over a selection or a complete code', () => {
      const select = (field: any, start: number, end: number) =>
        fireEvent(field, 'selectionChange', {nativeEvent: {selection: {start, end}}})

      it('takes a doubled paste over a selected partial code as the first code', async () => {
        const onChangeText = jest.fn()
        const onComplete = jest.fn()
        const screen = await render(
          <OtpInput
            name='otp'
            defaultValue='12'
            onChangeText={onChangeText}
            onComplete={onComplete}
          />
        )
        const field = screen.getByTestId(FIELD)
        select(field, 0, 2)
        fireEvent.changeText(field, '123456123456')

        expect(onChangeText).toHaveBeenLastCalledWith('123456')
        expect(onComplete).toHaveBeenCalledWith('123456')
      })

      it('completes when a full code replaces a selected partial code', async () => {
        const onComplete = jest.fn()
        const screen = await render(
          <OtpInput name='otp' defaultValue='12' onComplete={onComplete} />
        )
        const field = screen.getByTestId(FIELD)
        select(field, 0, 2)
        fireEvent.changeText(field, '123456')

        expect(onComplete).toHaveBeenCalledTimes(1)
        expect(onComplete).toHaveBeenCalledWith('123456')
      })

      it('replaces only the selected part for a short paste', async () => {
        const onChangeText = jest.fn()
        const screen = await render(
          <OtpInput name='otp' defaultValue='1234' onChangeText={onChangeText} />
        )
        const field = screen.getByTestId(FIELD)
        select(field, 1, 3)
        fireEvent.changeText(field, '1994')

        expect(onChangeText).toHaveBeenLastCalledWith('1994')
      })

      it('fires onComplete when a different code is pasted over a complete one', async () => {
        const onComplete = jest.fn()
        const onBlurSpy = jest.spyOn(TextInput.prototype, 'blur')
        const screen = await render(
          <OtpInput name='otp' defaultValue='123456' blurOnComplete onComplete={onComplete} />
        )
        fireEvent.changeText(screen.getByTestId(FIELD), '123456654321')

        expect(onComplete).toHaveBeenCalledTimes(1)
        expect(onComplete).toHaveBeenCalledWith('654321')
        expect(onBlurSpy).toHaveBeenCalledTimes(1)
        // restoreAllMocks does not unwrap this prototype spy; the blurOnComplete test counts calls.
        onBlurSpy.mockRestore()
      })

      it('fires when one character of a complete code is replaced by a different one', async () => {
        const onComplete = jest.fn()
        const screen = await render(
          <OtpInput name='otp' defaultValue='123456' onComplete={onComplete} />
        )
        const field = screen.getByTestId(FIELD)
        select(field, 5, 6)
        fireEvent.changeText(field, '123457')

        expect(onComplete).toHaveBeenCalledTimes(1)
        expect(onComplete).toHaveBeenCalledWith('123457')
      })

      it('leaves a complete code unchanged and silent when a 7th digit is typed', async () => {
        const onChangeText = jest.fn()
        const onComplete = jest.fn()
        const screen = await render(
          <OtpInput
            name='otp'
            defaultValue='123456'
            onChangeText={onChangeText}
            onComplete={onComplete}
          />
        )
        fireEvent.changeText(screen.getByTestId(FIELD), '1234567')

        expect(onChangeText).toHaveBeenLastCalledWith('123456')
        expect(onComplete).not.toHaveBeenCalled()
      })

      it('forgets a selected range on blur and focus', async () => {
        const onChangeText = jest.fn()
        const screen = await render(
          <OtpInput name='otp' defaultValue='12' onChangeText={onChangeText} />
        )
        const field = screen.getByTestId(FIELD)
        select(field, 0, 1)
        fireEvent(field, 'blur')
        fireEvent(field, 'focus')
        fireEvent.changeText(field, '123')

        expect(onChangeText).toHaveBeenLastCalledWith('123')
      })

      it('does not fire again for an unchanged complete code', async () => {
        const onComplete = jest.fn()
        const screen = await render(
          <OtpInput name='otp' defaultValue='123456' onComplete={onComplete} />
        )
        fireEvent.changeText(screen.getByTestId(FIELD), '123456')

        expect(onComplete).not.toHaveBeenCalled()
      })
    })

    it('does not fire for a programmatic controlled value', async () => {
      const onComplete = jest.fn()
      await render(<OtpInput name='otp' value='123456' onComplete={onComplete} />)

      expect(onComplete).not.toHaveBeenCalled()
    })

    it('blurs the field when blurOnComplete is set', async () => {
      const screen = await render(<OtpInput name='otp' blurOnComplete />)
      const field = screen.getByTestId(FIELD)
      const blurSpy = jest.spyOn(TextInput.prototype, 'blur')
      fireEvent.changeText(field, '123456')

      expect(blurSpy).toHaveBeenCalledTimes(1)
    })
  })

  describe('row width', () => {
    it('is at least as wide as all cells and gaps in stretch mode', async () => {
      const screen = await render(<OtpInput name='otp' />)

      expect(flatten(screen.getByTestId(ROW, HIDDEN)).minWidth).toBe(6 * 44 + 5 * 8)
    })

    it('follows the length and the cell gap', async () => {
      const screen = await render(<OtpInput name='otp' length={4} cellGap={12} />)

      expect(flatten(screen.getByTestId(ROW, HIDDEN)).minWidth).toBe(4 * 44 + 3 * 12)
    })

    it('has no minimum width when cells have a fixed width', async () => {
      const screen = await render(<OtpInput name='otp' cellWidth={50} />)

      expect(flatten(screen.getByTestId(ROW, HIDDEN)).minWidth).toBeUndefined()
    })
  })

  it('keeps the caret at the end after typing and on focus', async () => {
    const screen = await render(<OtpInput name='otp' />)
    const field = screen.getByTestId(FIELD)
    expect(field.props.selection).toEqual({start: 0, end: 0})
    fireEvent(field, 'focus')
    expect(screen.getByTestId(FIELD).props.selection).toEqual({start: 0, end: 0})
    fireEvent.changeText(field, '123')

    expect(screen.getByTestId(FIELD).props.selection).toEqual({start: 3, end: 3})
  })

  it('pushes a moved caret back to the end of the code', async () => {
    const screen = await render(<OtpInput name='otp' defaultValue='123' />)
    const field = screen.getByTestId(FIELD)
    const setSelection = jest.fn()
    // The native ref is not available in jest, so a stand-in observes the correction.
    const prototype = TextInput.prototype as any
    prototype.setSelection = setSelection

    fireEvent(field, 'selectionChange', {nativeEvent: {selection: {start: 0, end: 0}}})
    expect(setSelection).toHaveBeenCalledWith(3, 3)

    setSelection.mockClear()
    fireEvent(field, 'selectionChange', {nativeEvent: {selection: {start: 3, end: 3}}})
    expect(setSelection).not.toHaveBeenCalled()
    delete prototype.setSelection
  })

  describe('selection correction', () => {
    const withSetSelection = async (run: (setSelection: jest.Mock) => Promise<void> | void) => {
      const setSelection = jest.fn()
      const prototype = TextInput.prototype as any
      prototype.setSelection = setSelection
      try {
        await run(setSelection)
      } finally {
        delete prototype.setSelection
      }
    }
    const select = (field: any, start: number, end: number) =>
      fireEvent(field, 'selectionChange', {nativeEvent: {selection: {start, end}}})

    it('never passes an index past the displayed value when the parent rejects a change', async () => {
      const screen = await render(<OtpInput name='otp' value='' onChangeText={() => undefined} />)
      const field = screen.getByTestId(FIELD)
      await withSetSelection(async (setSelection) => {
        fireEvent.changeText(field, '123456')
        select(field, 3, 3)

        for (const [start, end] of setSelection.mock.calls) {
          expect(start).toBeLessThanOrEqual(0)
          expect(end).toBeLessThanOrEqual(0)
        }
      })
    })

    // A parent that keeps the value somewhere slow (navigation params, a store) renders the new
    // value after the next keystroke has already arrived. The caret at the end of digits it has
    // not rendered yet is where the user is typing, and must stay there.
    it('leaves the caret behind digits a late parent has not rendered yet', async () => {
      const received: string[] = []
      const LateParent = ({value}: {value: string}) => (
        <OtpInput name='otp' value={value} onChangeText={(next) => received.push(next)} />
      )
      const screen = await render(<LateParent value='' />)
      const field = screen.getByTestId(FIELD)

      await withSetSelection(async (setSelection) => {
        for (const typed of ['1', '12', '123']) {
          fireEvent.changeText(field, typed)
          select(field, typed.length, typed.length)
        }

        expect(setSelection).not.toHaveBeenCalled()

        // The parent catches up; a caret moved into the code is still sent back to the end.
        await screen.rerenderAsync(<LateParent value='123' />)
        select(screen.getByTestId(FIELD), 1, 1)
        expect(setSelection).toHaveBeenCalledWith(3, 3)
      })
      expect(received).toEqual(['1', '12', '123'])
    })

    it('corrects a collapsed caret that is not at the end', async () => {
      const screen = await render(<OtpInput name='otp' defaultValue='123' />)
      await withSetSelection((setSelection) => {
        select(screen.getByTestId(FIELD), 1, 1)

        expect(setSelection).toHaveBeenCalledWith(3, 3)
      })
    })

    it('leaves a range selection alone', async () => {
      const screen = await render(<OtpInput name='otp' defaultValue='123' />)
      await withSetSelection((setSelection) => {
        select(screen.getByTestId(FIELD), 0, 3)

        expect(setSelection).not.toHaveBeenCalled()
      })
    })
  })

  it('masks the characters with secureTextEntry', async () => {
    const screen = await render(<OtpInput name='otp' secureTextEntry />)
    fireEvent.changeText(screen.getByTestId(FIELD), '12')

    expect(screen.getByTestId(cell(0), HIDDEN)).toHaveTextContent('●')
    expect(screen.getByTestId(cell(1), HIDDEN)).toHaveTextContent('●')
    expect(screen.queryByText('1', HIDDEN)).toBeNull()
    expect(screen.queryByText('2', HIDDEN)).toBeNull()
  })

  it('shows the placeholder in empty cells', async () => {
    const screen = await render(<OtpInput name='otp' placeholder='–' />)
    fireEvent.changeText(screen.getByTestId(FIELD), '1')

    expect(screen.getByTestId(cell(0), HIDDEN)).toHaveTextContent('1')
    expect(screen.getByTestId(cell(1), HIDDEN)).toHaveTextContent('–')
    expect(screen.getByTestId(cell(5), HIDDEN)).toHaveTextContent('–')
  })

  describe('border colours', () => {
    const border = (screen: any, i: number) =>
      flatten(screen.getByTestId(cell(i), HIDDEN)).borderColor

    it('uses the error colour with hasError', async () => {
      const screen = await render(<OtpInput name='otp' hasError />)
      for (let i = 0; i < 6; i++) expect(border(screen, i)).toBe(colorFromVariant('danger'))
    })

    it('uses the error colour with an error message', async () => {
      const screen = await render(<OtpInput name='otp' errorMessage='Wrong' />)
      for (let i = 0; i < 6; i++) expect(border(screen, i)).toBe(colorFromVariant('danger'))
    })

    it('highlights only the active cell while focused', async () => {
      const screen = await render(<OtpInput name='otp' />)
      expect(border(screen, 0)).toBe(themeConfig.colors['neutral-alpha-200'])
      fireEvent(screen.getByTestId(FIELD), 'focus')
      fireEvent.changeText(screen.getByTestId(FIELD), '12')

      expect(border(screen, 2)).toBe(themeConfig.colors.primary)
      expect(border(screen, 0)).toBe(themeConfig.colors['neutral-alpha-200'])
      expect(border(screen, 3)).toBe(themeConfig.colors['neutral-alpha-200'])
    })

    it('keeps the last cell active when the code is complete', async () => {
      const screen = await render(<OtpInput name='otp' />)
      fireEvent(screen.getByTestId(FIELD), 'focus')
      fireEvent.changeText(screen.getByTestId(FIELD), '123456')

      expect(border(screen, 5)).toBe(themeConfig.colors.primary)
      expect(border(screen, 4)).toBe(themeConfig.colors['neutral-alpha-200'])
    })
  })

  describe('layout', () => {
    it('uses a fixed width and centres the row with cellWidth', async () => {
      const screen = await render(<OtpInput name='otp' cellWidth={40} />)

      expect(flatten(screen.getByTestId(cell(0), HIDDEN)).width).toBe(40)
      expect(flatten(screen.getByTestId(ROW, HIDDEN)).justifyContent).toBe('center')
    })

    it('follows cellAlign', async () => {
      const screen = await render(<OtpInput name='otp' cellWidth={40} cellAlign='start' />)

      expect(flatten(screen.getByTestId(ROW, HIDDEN)).justifyContent).toBe('flex-start')
    })

    it('stretches the cells by default', async () => {
      const screen = await render(<OtpInput name='otp' />)
      const style = flatten(screen.getByTestId(cell(0), HIDDEN))

      expect(style.flex).toBe(1)
      expect(style.minWidth).toBe(44)
      expect(style.height).toBe(52)
    })
  })

  describe('cursor', () => {
    it('shows only while focused, in the active cell', async () => {
      const screen = await render(<OtpInput name='otp' />)
      expect(screen.queryByTestId(CURSOR, HIDDEN)).toBeNull()

      fireEvent(screen.getByTestId(FIELD), 'focus')
      fireEvent.changeText(screen.getByTestId(FIELD), '12')
      const cursor = screen.getByTestId(CURSOR, HIDDEN)
      expect(screen.getAllByTestId(CURSOR, HIDDEN)).toHaveLength(1)
      expect(screen.getByTestId(cell(2), HIDDEN)).toContainElement(cursor)

      fireEvent(screen.getByTestId(FIELD), 'blur')
      expect(screen.queryByTestId(CURSOR, HIDDEN)).toBeNull()
    })

    it('is hidden once the code is complete, while the active cell keeps its focus border', async () => {
      const screen = await render(<OtpInput name='otp' length={3} />)
      fireEvent(screen.getByTestId(FIELD), 'focus')
      fireEvent.changeText(screen.getByTestId(FIELD), '123')

      expect(screen.queryByTestId(CURSOR, HIDDEN)).toBeNull()
      expect(flatten(screen.getByTestId(cell(2), HIDDEN)).borderColor).toBe(
        colorFromVariant('primary')
      )
    })

    it('blinks unless reduce motion is on', async () => {
      const screen = await render(<OtpInput name='otp' />)
      ;(withRepeat as jest.Mock).mockClear()
      await act(async () => {
        fireEvent(screen.getByTestId(FIELD), 'focus')
      })

      expect(withRepeat).toHaveBeenCalled()
    })

    it('stays solid with reduce motion', async () => {
      jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
      const screen = await render(<OtpInput name='otp' />)
      ;(withRepeat as jest.Mock).mockClear()
      await act(async () => {
        fireEvent(screen.getByTestId(FIELD), 'focus')
      })

      expect(withRepeat).not.toHaveBeenCalled()
      expect(flatten(screen.getByTestId(CURSOR, HIDDEN)).opacity).toBe(1)
    })
  })

  it('is not editable and shows no focus when disabled', async () => {
    const screen = await render(<OtpInput name='otp' disabled />)
    const field = screen.getByTestId(FIELD)
    fireEvent(field, 'focus')

    expect(field.props.editable).toBe(false)
    expect(flatten(screen.getByTestId(cell(0), HIDDEN)).borderColor).toBe(
      themeConfig.colors['neutral-alpha-200']
    )
    expect(screen.queryByTestId(CURSOR, HIDDEN)).toBeNull()
  })

  it('starts from a sanitized defaultValue without calling onComplete', async () => {
    const onComplete = jest.fn()
    const screen = await render(
      <OtpInput name='otp' length={4} defaultValue='12-3456' onComplete={onComplete} />
    )

    expect(screen.getByTestId(FIELD).props.value).toBe('1234')
    expect(screen.getByTestId(cell(3), HIDDEN)).toHaveTextContent('4')
    expect(onComplete).not.toHaveBeenCalled()
  })

  it('lets the controlled value win over defaultValue', async () => {
    const screen = await render(<OtpInput name='otp' value='9' defaultValue='123456' />)

    expect(screen.getByTestId(FIELD).props.value).toBe('9')
  })

  it('paints the empty-cell placeholder with placeholderTextColor', async () => {
    const screen = await render(
      <OtpInput name='otp' placeholder='-' placeholderTextColor='#ff0000' />
    )
    const text = screen.getByTestId(cell(0), HIDDEN).findByType(Text)

    expect(flatten(text).color).toBe('#ff0000')
  })

  it('keeps the grey placeholder colour by default', async () => {
    const screen = await render(<OtpInput name='otp' placeholder='-' />)
    const text = screen.getByTestId(cell(0), HIDDEN).findByType(Text)

    expect(flatten(text).color).toBe(themeConfig.colors['grey-500'])
  })

  describe('accessibility', () => {
    it('reports progress without the characters', async () => {
      const screen = await render(<OtpInput name='otp' label='Code' />)
      const field = screen.getByTestId(FIELD)
      fireEvent.changeText(field, '12')

      expect(field.props.accessibilityValue.text).toBe('2 of 6 entered')
      expect(field.props.accessibilityLabel).toBe('Code')
    })

    it('falls back to a default label and hides the cells from the tree', async () => {
      const screen = await render(<OtpInput name='otp' />)

      expect(screen.getByTestId(FIELD).props.accessibilityLabel).toBe('Verification code')
      expect(screen.getByTestId(ROW, HIDDEN).props.importantForAccessibility).toBe(
        'no-hide-descendants'
      )
      expect(screen.getByTestId(cell(0), HIDDEN).props.accessibilityElementsHidden).toBe(true)
    })

    it('keeps digits out of the label and value with secureTextEntry', async () => {
      const screen = await render(<OtpInput name='otp' secureTextEntry />)
      const field = screen.getByTestId(FIELD)
      fireEvent.changeText(field, '12')

      expect(field.props.accessibilityValue.text).toBe('2 of 6 entered')
      expect(`${field.props.accessibilityLabel}`).not.toMatch(/[0-9]/)
    })

    describe('screen reader', () => {
      const mockScreenReader = (enabled: boolean) => {
        const remove = jest.fn()
        // The rest of the tree listens to other events of the same source.
        const listen = jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation(((
          event: string
        ) => ({
          remove: event === 'screenReaderChanged' ? remove : jest.fn(),
        })) as any)
        jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(enabled)

        return {remove, listen}
      }

      it('makes the field secure when masked and a screen reader runs', async () => {
        mockScreenReader(true)
        const screen = await render(<OtpInput name='otp' secureTextEntry />)

        expect(screen.getByTestId(FIELD).props.secureTextEntry).toBe(true)
      })

      it('keeps the field non-secure without a screen reader', async () => {
        mockScreenReader(false)
        const screen = await render(<OtpInput name='otp' secureTextEntry />)

        expect(screen.getByTestId(FIELD).props.secureTextEntry).toBe(false)
      })

      it('keeps the field non-secure when not masked, even with a screen reader', async () => {
        mockScreenReader(true)
        const screen = await render(<OtpInput name='otp' />)

        expect(screen.getByTestId(FIELD).props.secureTextEntry).toBe(false)
      })

      it('treats a single character after a refocus as an append in a secure field', async () => {
        mockScreenReader(true)
        const onChangeText = jest.fn()
        const screen = await render(
          <OtpInput name='otp' secureTextEntry defaultValue='123' onChangeText={onChangeText} />
        )
        const field = screen.getByTestId(FIELD)
        fireEvent(field, 'focus')
        // iOS cleared the secure field, so only the new character arrives.
        fireEvent.changeText(field, '4')
        expect(onChangeText).toHaveBeenLastCalledWith('1234')
        // Only the first change after a focus is treated that way.
        fireEvent.changeText(field, '5')
        expect(onChangeText).toHaveBeenLastCalledWith('5')
      })

      it('takes the same single character literally when the field is not secure', async () => {
        mockScreenReader(false)
        const onChangeText = jest.fn()
        const screen = await render(
          <OtpInput name='otp' secureTextEntry defaultValue='123' onChangeText={onChangeText} />
        )
        const field = screen.getByTestId(FIELD)
        fireEvent(field, 'focus')
        fireEvent.changeText(field, '4')

        expect(onChangeText).toHaveBeenLastCalledWith('4')
      })

      it('follows screenReaderChanged and removes the listener on unmount', async () => {
        const {remove, listen} = mockScreenReader(false)
        const screen = await render(<OtpInput name='otp' secureTextEntry />)
        // Other components in the tree subscribe to the same event, so notify every listener.
        const handlers = listen.mock.calls.map((c: any) => c[1])
        for (const handler of handlers) {
          try {
            await act(async () => handler(true))
          } catch {
            // A foreign listener may not accept a boolean; only ours matters here.
          }
        }

        expect(screen.getByTestId(FIELD).props.secureTextEntry).toBe(true)
        // The test wrapper's KeyboardAvoidingView throws on unmount under jest; React still
        // runs every other cleanup.
        await screen.unmountAsync().catch(() => undefined)
        expect(remove).toHaveBeenCalledTimes(1)
      })
    })

    it('localizes the default label and progress', async () => {
      const screen = await render(<OtpInput name='otp' length={4} />)
      fireEvent.changeText(screen.getByTestId(FIELD), '12')
      const field = screen.getByTestId(FIELD)

      expect(field.props.accessibilityLabel).toBe('Verification code')
      expect(field.props.accessibilityValue.text).toBe('2 of 4 entered')
    })
  })
})

describe('OtpInput localization without app translations', () => {
  // jest.setup mocks useIntl globally, so each test swaps in an intl with the messages under test.
  const mockedIntl = jest.requireMock('react-intl')
  const originalUseIntl = mockedIntl.useIntl
  afterAll(() => {
    mockedIntl.useIntl = originalUseIntl
  })
  const renderWith = (messages: Record<string, string>) => {
    const intl = createIntl({locale: 'en-US', messages})
    mockedIntl.useIntl = () => intl

    return render(<OtpInput name='otp' defaultValue='12' length={4} />)
  }

  beforeEach(() => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(false)
  })
  afterEach(() => jest.restoreAllMocks())

  it('falls back to English and logs nothing when the keys are missing', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => undefined)
    const screen = await renderWith({'APP.OTHER': 'x'})
    const field = screen.getByTestId(FIELD)

    expect(field.props.accessibilityLabel).toBe('Verification code')
    expect(field.props.accessibilityValue.text).toBe('2 of 4 entered')
    expect(error).not.toHaveBeenCalled()
  })

  it('uses the app translations when they are present', async () => {
    const screen = await renderWith({
      'INPUT.OTP_LABEL': 'Doğrulama kodu',
      'INPUT.OTP_PROGRESS': '{length} haneden {entered} hane girildi',
    })
    const field = screen.getByTestId(FIELD)

    expect(field.props.accessibilityLabel).toBe('Doğrulama kodu')
    expect(field.props.accessibilityValue.text).toBe('4 haneden 2 hane girildi')
  })
})
