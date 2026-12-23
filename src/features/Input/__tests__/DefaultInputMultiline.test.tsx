import React from 'react'

import {Dimensions, Platform, StyleSheet} from 'react-native'

import {render, userEvent} from '../../../__tests__/utils/testUtils'
import {display} from '../../../utils'
import {DefaultInput, Input} from '../components'

// An icon without onPress is decoration, hidden from screen readers.
const HIDDEN = {includeHiddenElements: true}

jest.mock('../../Icon', () => ({
  Icon: (props: any) => {
    const {View} = require('react-native')

    return require('react').createElement(View, props)
  },
}))

const CONSUMER_STYLE = {color: 'red'}
const INPUT_ID = 'default-input-test-id'
const PADDING = display.normalize(16)

const styleOf = (element: any) => StyleSheet.flatten(element.props.style) ?? {}
// The closest ancestor that lays its children out in a row.
const rowOf = (element: any) => {
  let node = element.parent

  while (node && styleOf(node).flexDirection !== 'row') node = node.parent

  return styleOf(node)
}
const lineHeightOf = (style: any) => Math.round(style.fontSize * 1.4)

describe('DefaultInput -> multiline', () => {
  const originalWindow = Dimensions.get('window')

  const setFontScale = (fontScale: number) =>
    Dimensions.set({window: {...originalWindow, fontScale}, screen: Dimensions.get('screen')})

  beforeEach(() => {
    // The jest mock reports a font scale of 2; start every test from 1.
    setFontScale(1)
  })
  afterAll(() => setFontScale(originalWindow.fontScale))

  it('does not set a fixed height', async () => {
    const {getByTestId} = await render(
      <DefaultInput name='t' accessibilityLabel='Field' multiline numberOfLines={4} height={200} />
    )
    const style = styleOf(getByTestId(INPUT_ID))

    expect(style.height).toBeUndefined()
    expect(style.maxHeight).toBeUndefined()
  })

  it('uses numberOfLines as the minimum number of rows', async () => {
    const {getByTestId} = await render(
      <DefaultInput name='t' accessibilityLabel='Field' multiline numberOfLines={4} />
    )
    const style = styleOf(getByTestId(INPUT_ID))

    expect(style.minHeight).toBe(4 * lineHeightOf(style) + 2 * PADDING)
    expect(style.lineHeight).toBe(lineHeightOf(style))
    expect(style.paddingVertical).toBe(PADDING)
  })

  it('prefers rows over numberOfLines', async () => {
    const {getByTestId} = await render(
      <DefaultInput name='t' accessibilityLabel='Field' multiline rows={6} numberOfLines={2} />
    )
    const style = styleOf(getByTestId(INPUT_ID))

    expect(style.minHeight).toBe(6 * lineHeightOf(style) + 2 * PADDING)
  })

  it('falls back to the single-line height when the rows are fewer than that', async () => {
    const single = await render(<DefaultInput name='t' accessibilityLabel='Field' />)
    const {getByTestId} = await render(
      <DefaultInput name='t' accessibilityLabel='Field' multiline />
    )

    expect(styleOf(getByTestId(INPUT_ID)).minHeight).toBe(
      styleOf(single.getByTestId(INPUT_ID)).height
    )
  })

  it('does not forward numberOfLines or rows to the native input when multiline', async () => {
    const {getByTestId} = await render(
      <DefaultInput name='t' accessibilityLabel='Field' multiline rows={3} numberOfLines={4} />
    )
    const props = getByTestId(INPUT_ID).props

    expect(props.numberOfLines).toBeUndefined()
    expect(props.rows).toBeUndefined()
    expect(props.multiline).toBe(true)
  })

  it('still forwards numberOfLines and rows when single-line', async () => {
    const {getByTestId} = await render(
      <DefaultInput name='t' accessibilityLabel='Field' rows={3} numberOfLines={4} />
    )
    const props = getByTestId(INPUT_ID).props

    expect(props.numberOfLines).toBe(4)
    expect(props.rows).toBe(3)
  })

  it('keeps the single-line style unchanged', async () => {
    const {getByTestId} = await render(
      <DefaultInput name='t' accessibilityLabel='Field' numberOfLines={4} />
    )
    const style = styleOf(getByTestId(INPUT_ID))

    expect(style.height).toBe(display.normalize(56, 'height'))
    expect(style.minHeight).toBeUndefined()
    expect(style.lineHeight).toBeUndefined()
    expect(style.paddingVertical).toBeUndefined()
    expect(style.textAlignVertical).toBeUndefined()
  })

  it('applies the normalized maxHeight to the style and not as a prop', async () => {
    const {getByTestId} = await render(
      <DefaultInput
        name='t'
        accessibilityLabel='Field'
        multiline
        numberOfLines={10}
        maxHeight={120}
      />
    )
    const element = getByTestId(INPUT_ID)

    expect(styleOf(element).maxHeight).toBe(display.normalize(120))
    expect(element.props.maxHeight).toBeUndefined()
  })

  it('lets a smaller maxHeight win over minHeight', async () => {
    const {getByTestId} = await render(
      <DefaultInput
        name='t'
        accessibilityLabel='Field'
        multiline
        numberOfLines={10}
        maxHeight={120}
      />
    )
    const style = styleOf(getByTestId(INPUT_ID))

    expect(style.minHeight).toBeLessThanOrEqual(style.maxHeight)
  })

  it('aligns text to the top by default and lets the consumer override it', async () => {
    const top = await render(<DefaultInput name='t' accessibilityLabel='Field' multiline />)
    const centre = await render(
      <DefaultInput name='t' accessibilityLabel='Field' multiline textAlignVertical='center' />
    )

    expect(styleOf(top.getByTestId(INPUT_ID)).textAlignVertical).toBe('top')
    expect(styleOf(centre.getByTestId(INPUT_ID)).textAlignVertical).toBe('center')
  })

  it('raises minHeight with the system font scale', async () => {
    setFontScale(2)
    const {getByTestId} = await render(
      <DefaultInput name='t' accessibilityLabel='Field' multiline numberOfLines={4} />
    )
    const style = styleOf(getByTestId(INPUT_ID))

    expect(style.minHeight).toBe(4 * lineHeightOf(style) * 2 + 2 * PADDING)
  })

  it('ignores the font scale when allowFontScaling is false', async () => {
    setFontScale(2)
    const {getByTestId} = await render(
      <DefaultInput
        name='t'
        accessibilityLabel='Field'
        multiline
        numberOfLines={4}
        allowFontScaling={false}
      />
    )
    const style = styleOf(getByTestId(INPUT_ID))

    expect(style.minHeight).toBe(4 * lineHeightOf(style) + 2 * PADDING)
  })

  it('caps the font scale at maxFontSizeMultiplier', async () => {
    setFontScale(2)
    const {getByTestId} = await render(
      <DefaultInput
        name='t'
        accessibilityLabel='Field'
        multiline
        numberOfLines={4}
        maxFontSizeMultiplier={1.5}
      />
    )
    const style = styleOf(getByTestId(INPUT_ID))

    expect(style.minHeight).toBe(4 * lineHeightOf(style) * 1.5 + 2 * PADDING)
  })

  it('lets a consumer style replace the whole text style', async () => {
    const {getByTestId} = await render(
      <DefaultInput
        name='t'
        accessibilityLabel='Field'
        multiline
        numberOfLines={4}
        style={CONSUMER_STYLE}
      />
    )

    expect(styleOf(getByTestId(INPUT_ID))).toEqual(CONSUMER_STYLE)
  })

  it('treats an undefined style as no style, single-line and multiline', async () => {
    const single = await render(
      <DefaultInput name='t' accessibilityLabel='Field' style={undefined} />
    )
    const plain = await render(<DefaultInput name='t' accessibilityLabel='Field' />)
    const multi = await render(
      <DefaultInput
        name='t'
        accessibilityLabel='Field'
        multiline
        numberOfLines={4}
        style={undefined}
      />
    )
    const multiPlain = await render(
      <DefaultInput name='t' accessibilityLabel='Field' multiline numberOfLines={4} />
    )

    expect(styleOf(single.getByTestId(INPUT_ID))).toEqual(styleOf(plain.getByTestId(INPUT_ID)))
    expect(styleOf(single.getByTestId(INPUT_ID)).height).toBeDefined()
    expect(styleOf(multi.getByTestId(INPUT_ID))).toEqual(styleOf(multiPlain.getByTestId(INPUT_ID)))
    expect(styleOf(multi.getByTestId(INPUT_ID)).minHeight).toBeDefined()
  })

  it('passes a consumer style through unchanged', async () => {
    const {getByTestId} = await render(
      <DefaultInput name='t' accessibilityLabel='Field' multiline style={CONSUMER_STYLE} />
    )

    expect(getByTestId(INPUT_ID).props.style).toBe(CONSUMER_STYLE)
  })

  it('forwards numberOfLines, rows and maxHeight when a consumer style is given', async () => {
    const {getByTestId} = await render(
      <DefaultInput
        name='t'
        accessibilityLabel='Field'
        multiline
        rows={3}
        numberOfLines={4}
        maxHeight={120}
        style={CONSUMER_STYLE}
      />
    )
    const props = getByTestId(INPUT_ID).props

    expect(props.numberOfLines).toBe(4)
    expect(props.rows).toBe(3)
    expect(props.maxHeight).toBe(120)
    expect(props.multiline).toBe(true)
  })

  it('does not export multilineMetrics from the Input feature', () => {
    expect(require('..').multilineMetrics).toBeUndefined()
    expect(require('../styles').multilineMetrics).toBeUndefined()
    expect(require('../utils').multilineMetrics).toBeUndefined()
    expect(require('..').InputStyles).toBeDefined()
  })

  it('uses the same vertical padding as the field wrapper uses horizontally', async () => {
    const {getByTestId} = await render(
      <Input name='t' accessibilityLabel='Field' type='default' multiline />
    )
    let node = getByTestId(INPUT_ID).parent
    let horizontal

    while (node && horizontal === undefined) {
      horizontal = StyleSheet.flatten(node.props?.style)?.paddingHorizontal
      node = node.parent
    }

    expect(styleOf(getByTestId(INPUT_ID)).paddingVertical).toBe(horizontal)
  })

  describe('icons', () => {
    const icon = {name: 'lock'} as any

    it('centres icons vertically in a single-line field', async () => {
      const {getByTestId} = await render(
        <DefaultInput name='t' accessibilityLabel='Field' leftIcon={icon} rightIcon={icon} />
      )
      const left = getByTestId('input-field-left-icon', HIDDEN)

      expect(rowOf(left).alignItems).toBe('center')
      expect(styleOf(left).marginTop).toBeUndefined()
    })

    it('sits icons on the first line in a multiline field', async () => {
      const {getByTestId} = await render(
        <DefaultInput
          name='t'
          accessibilityLabel='Field'
          multiline
          leftIcon={icon}
          rightIcon={icon}
        />
      )
      const style = styleOf(getByTestId(INPUT_ID))
      const left = getByTestId('input-field-left-icon', HIDDEN)
      const right = getByTestId('input-field-right-icon', HIDDEN)
      const iconHeight = display.px(24)
      const expectedTop = PADDING + lineHeightOf(style) / 2 - iconHeight / 2

      expect(rowOf(left).alignItems).toBe('flex-start')
      expect(styleOf(left).marginTop).toBe(expectedTop)
      expect(styleOf(right).marginTop).toBe(expectedTop)
    })
  })

  describe('icons with a consumer style or textAlignVertical', () => {
    const icon = {name: 'lock'} as any
    const originalOS = Platform.OS

    afterEach(() => {
      Platform.OS = originalOS
    })

    it('centres icons when a consumer style is given', async () => {
      const {getByTestId} = await render(
        <DefaultInput
          name='t'
          accessibilityLabel='Field'
          multiline
          style={CONSUMER_STYLE}
          leftIcon={icon}
          rightIcon={icon}
        />
      )
      const left = getByTestId('input-field-left-icon', HIDDEN)
      const right = getByTestId('input-field-right-icon', HIDDEN)

      expect(rowOf(left).alignItems).toBe('center')
      expect(styleOf(left).marginTop).toBeUndefined()
      expect(styleOf(right).marginTop).toBeUndefined()
    })

    it('keeps icons centred on Android when textAlignVertical is center', async () => {
      Platform.OS = 'android'
      const {getByTestId} = await render(
        <DefaultInput
          name='t'
          accessibilityLabel='Field'
          multiline
          textAlignVertical='center'
          leftIcon={icon}
        />
      )
      const left = getByTestId('input-field-left-icon', HIDDEN)

      expect(rowOf(left).alignItems).toBe('center')
      expect(styleOf(left).marginTop).toBeUndefined()
    })

    it('keeps the first-line position on iOS when textAlignVertical is center', async () => {
      Platform.OS = 'ios'
      const {getByTestId} = await render(
        <DefaultInput
          name='t'
          accessibilityLabel='Field'
          multiline
          textAlignVertical='center'
          leftIcon={icon}
        />
      )
      const left = getByTestId('input-field-left-icon', HIDDEN)

      expect(rowOf(left).alignItems).toBe('flex-start')
      expect(styleOf(left).marginTop).toBeGreaterThan(0)
    })

    it('keeps the first-line position on Android with the default top alignment', async () => {
      Platform.OS = 'android'
      const {getByTestId} = await render(
        <DefaultInput name='t' accessibilityLabel='Field' multiline leftIcon={icon} />
      )

      expect(rowOf(getByTestId('input-field-left-icon', HIDDEN)).alignItems).toBe('flex-start')
    })
  })

  describe('alphanumeric keyboard', () => {
    it('strips line breaks when single-line', async () => {
      const onChangeText = jest.fn()
      const {getByTestId} = await render(
        <DefaultInput
          name='t'
          accessibilityLabel='Field'
          keyboard='alphanumeric'
          onChangeText={onChangeText}
        />
      )

      getByTestId(INPUT_ID).props.onChangeText('ab\ncd')
      expect(onChangeText).toHaveBeenCalledWith('abcd')
    })

    it('keeps line breaks when multiline with a consumer style', async () => {
      const onChangeText = jest.fn()
      const {getByTestId} = await render(
        <DefaultInput
          name='t'
          accessibilityLabel='Field'
          multiline
          keyboard='alphanumeric'
          style={CONSUMER_STYLE}
          onChangeText={onChangeText}
        />
      )

      getByTestId(INPUT_ID).props.onChangeText('ab\ncd!')
      expect(onChangeText).toHaveBeenCalledWith('ab\ncd')
    })

    it('keeps line breaks when multiline', async () => {
      const onChangeText = jest.fn()
      const {getByTestId} = await render(
        <DefaultInput
          name='t'
          accessibilityLabel='Field'
          multiline
          keyboard='alphanumeric'
          onChangeText={onChangeText}
        />
      )

      getByTestId(INPUT_ID).props.onChangeText('ab\ncd!')
      expect(onChangeText).toHaveBeenCalledWith('ab\ncd')
    })
  })

  it('still types into a multiline field', async () => {
    const user = userEvent.setup()
    const onChangeText = jest.fn()
    const {getByTestId} = await render(
      <DefaultInput name='t' accessibilityLabel='Field' multiline onChangeText={onChangeText} />
    )

    await user.type(getByTestId(INPUT_ID), 'a')
    expect(onChangeText).toHaveBeenCalledWith('a')
  })
})
