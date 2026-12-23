import React from 'react'

import {Text} from 'react-native'

import {fireEvent, render} from '../../../__tests__/utils/testUtils'
import {setActiveLanguage} from '../../../libs/i18n/utils/activeLanguage'
import {RottProvider} from '../../../providers'
import {resetWarnUnnamed} from '../../../utils/warnUnnamed'
import {CheckBoxInput, Input, PasswordInput} from '../components'
import type {InputProps, InputType} from '../models'

const FIELD = 'field'
const LEFT_ICON = 'input-field-left-icon'
const RIGHT_ICON = 'input-field-right-icon'
const LABEL_ICON = 'input-label-description-icon-test-id'
const HIDDEN = {includeHiddenElements: true}

const textTypes: InputType[] = [
  'default',
  'numeric',
  'statement',
  'email',
  'password',
  'pinPassword',
  'cvc',
  'creditCard',
  'iban',
  'phone',
  'plateNumber',
  'expireDate',
]

// InputProps is a discriminated union, so a dynamic `type` cannot narrow it.
const inputOf = (type: InputType, props: Record<string, unknown> = {}) => (
  <Input {...({name: 'field', type, testID: FIELD, ...props} as unknown as InputProps)} />
)

const inLanguage = (name: string, ui: React.ReactElement) => (
  <RottProvider config={{options: {language: {name}}}}>{ui}</RottProvider>
)

let warn: jest.SpyInstance

// React Native itself warns once about a deprecated export, so only the library's lines count.
const libraryWarnings = () =>
  warn.mock.calls.map(([text]) => text).filter((text) => `${text}`.startsWith('[rott-ui]'))

beforeEach(() => {
  resetWarnUnnamed()
  warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  warn.mockRestore()
  setActiveLanguage('en-US')
})

describe('Input -> a text field is named by its label', () => {
  it.each(textTypes)('takes a string label as written, type %s', async (type) => {
    const {getByTestId} = await render(inputOf(type, {label: 'Home field'}))

    expect(getByTestId(FIELD).props.accessibilityLabel).toBe('Home field')
    expect(libraryWarnings()).toEqual([])
  })

  it.each(textTypes)('takes the text of an object label, type %s', async (type) => {
    const {getByTestId} = await render(
      inputOf(type, {label: {text: 'Home field', description: 'optional'}})
    )

    expect(getByTestId(FIELD).props.accessibilityLabel).toBe('Home field')
  })

  it.each(textTypes)("keeps the app's accessibilityLabel, type %s", async (type) => {
    const {getByTestId, rerenderAsync} = await render(
      inputOf(type, {label: 'Home field', accessibilityLabel: 'From the app'})
    )
    expect(getByTestId(FIELD).props.accessibilityLabel).toBe('From the app')

    await rerenderAsync(inputOf(type, {label: 'Home field', accessibilityLabel: ''}))
    expect(getByTestId(FIELD).props.accessibilityLabel).toBe('')
  })

  it.each(textTypes)('follows a label that changes, type %s', async (type) => {
    const {getByTestId, rerenderAsync} = await render(inputOf(type, {label: 'Name'}))

    await rerenderAsync(inputOf(type, {label: 'Ad'}))

    expect(getByTestId(FIELD).props.accessibilityLabel).toBe('Ad')
  })
})

describe('Input -> the two fields of an amount', () => {
  const namesOf = ({getByTestId}: Awaited<ReturnType<typeof render>>) => [
    getByTestId('amount-test-id').props.accessibilityLabel,
    getByTestId('currency-test-id').props.accessibilityLabel,
  ]

  it('are named by the label and their part', async () => {
    expect(namesOf(await render(inputOf('amount', {label: 'Price'})))).toEqual([
      'Price, whole part',
      'Price, decimal part',
    ])
    expect(namesOf(await render(inputOf('amount', {label: {text: 'Fee'}})))).toEqual([
      'Fee, whole part',
      'Fee, decimal part',
    ])
    expect(libraryWarnings()).toEqual([])
  })

  it("take the app's accessibilityLabel instead of the wrapper", async () => {
    const view = await render(
      inputOf('amount', {label: 'Price', accessibilityLabel: 'Price in lira'})
    )

    expect(namesOf(view)).toEqual(['Price in lira, whole part', 'Price in lira, decimal part'])
    expect(view.getByTestId(FIELD).props.accessibilityLabel).toBeUndefined()
  })

  it('keep an empty accessibilityLabel empty', async () => {
    const view = await render(inputOf('amount', {label: 'Price', accessibilityLabel: ''}))

    expect(namesOf(view)).toEqual(['', ''])
    expect(libraryWarnings()).toEqual([])
  })

  it('follow the label and the language', async () => {
    const ui = inputOf('amount', {label: 'Tutar'})
    const view = await render(inLanguage('en-US', ui), {wrapper: undefined})

    await view.rerenderAsync(inLanguage('tr-TR', ui))
    expect(namesOf(view)).toEqual(['Tutar, tam kısım', 'Tutar, ondalık kısım'])

    await view.rerenderAsync(inLanguage('tr-TR', inputOf('amount', {label: 'Fiyat'})))
    expect(namesOf(view)).toEqual(['Fiyat, tam kısım', 'Fiyat, ondalık kısım'])
  })
})

describe('Input -> the icons the library draws are named', () => {
  // The QR case has a handler, as an app that shows the QR icon gives one.
  const cases = [
    {what: 'password eye', type: 'password', props: {}, en: 'Show password', tr: 'Şifreyi göster'},
    {what: 'calendar', type: 'date', props: {}, en: 'Select Date', tr: 'Tarih Seç'},
    {what: 'contacts', type: 'phone', props: {}, en: 'Choose from contacts', tr: 'Rehberden seç'},
    {what: 'IBAN clear', type: 'iban', props: {value: 'TR12'}, en: 'Clear', tr: 'Temizle'},
    {
      what: 'IBAN QR',
      type: 'iban',
      props: {value: '', rightIcon: {name: 'qr-iban', onPress: () => {}}},
      en: 'Scan QR code',
      tr: 'QR kodu tara',
    },
  ] as const

  it.each(cases)('$what, in the language of the app', async ({type, props, en, tr}) => {
    const ui = inputOf(type, {label: 'Field', ...props})
    const {getByTestId, rerenderAsync} = await render(inLanguage('en-US', ui), {wrapper: undefined})

    expect(getByTestId(RIGHT_ICON).props.accessibilityRole).toBe('button')
    expect(getByTestId(RIGHT_ICON).props.accessibilityLabel).toBe(en)

    await rerenderAsync(inLanguage('tr-TR', ui))
    expect(getByTestId(RIGHT_ICON).props.accessibilityLabel).toBe(tr)
    expect(libraryWarnings()).toEqual([])
  })

  it.each(cases)("$what, by the app's own label", async ({type, props}) => {
    const rightIcon = {name: 'search', ...('rightIcon' in props ? props.rightIcon : undefined)}
    const withLabel = (accessibilityLabel?: string) =>
      inputOf(type, {label: 'Field', ...props, rightIcon: {...rightIcon, accessibilityLabel}})
    const {getByTestId, rerenderAsync} = await render(withLabel('From the app'))
    expect(getByTestId(RIGHT_ICON).props.accessibilityLabel).toBe('From the app')

    await rerenderAsync(withLabel(''))
    expect(getByTestId(RIGHT_ICON).props.accessibilityLabel).toBe('')

    // A label that is given but undefined is no label.
    await rerenderAsync(withLabel(undefined))
    expect(getByTestId(RIGHT_ICON).props.accessibilityLabel).toMatch(/\w/)
  })

  it('names the eye by what a press on it does', async () => {
    const {getByRole} = await render(<PasswordInput name='p' label='Password' />)

    fireEvent.press(getByRole('button', {name: 'Show password'}))
    fireEvent.press(getByRole('button', {name: 'Hide password'}))

    expect(getByRole('button', {name: 'Show password'})).toBeOnTheScreen()
  })
})

describe('Input -> icons that cannot be pressed are hidden from screen readers', () => {
  const expectHidden = (props: Record<string, unknown>) => {
    expect(props.accessibilityElementsHidden).toBe(true)
    expect(props.importantForAccessibility).toBe('no-hide-descendants')
    expect(props.accessible).not.toBe(true)
  }

  it('hides an icon of a field without onPress', async () => {
    const {getByTestId} = await render(
      inputOf('default', {label: 'Field', leftIcon: {name: 'mail'}, rightIcon: {name: 'search'}})
    )

    expectHidden(getByTestId(LEFT_ICON, HIDDEN).props)
    expectHidden(getByTestId(RIGHT_ICON, HIDDEN).props)
    expect(libraryWarnings()).toEqual([])
  })

  it('hides the calendar of a disabled date field, whose name says what a press would do', async () => {
    const {getByTestId, rerenderAsync} = await render(
      inputOf('date', {label: 'Field', disabled: true})
    )
    expectHidden(getByTestId(RIGHT_ICON, HIDDEN).props)

    await rerenderAsync(
      inputOf('date', {
        label: 'Field',
        disabled: true,
        rightIcon: {name: 'calendar', accessibilityLabel: 'Fixed date'},
      })
    )
    expect(getByTestId(RIGHT_ICON).props.accessibilityLabel).toBe('Fixed date')
  })

  it('hides an icon that is unnamed on purpose', async () => {
    const icon = {name: 'mail', accessibilityLabel: ''}
    const {getByTestId} = await render(
      inputOf('default', {label: {text: 'Field', icon}, leftIcon: icon, rightIcon: icon})
    )

    expectHidden(getByTestId(LEFT_ICON, HIDDEN).props)
    expectHidden(getByTestId(RIGHT_ICON, HIDDEN).props)
    expectHidden(getByTestId(LABEL_ICON, HIDDEN).props)
    expect(libraryWarnings()).toEqual([])
  })

  it('hides the lock of a disabled field', async () => {
    const {getByTestId} = await render(inputOf('default', {label: 'Field', disabled: true}))

    expectHidden(getByTestId(LABEL_ICON, HIDDEN).props)
  })

  it('hides a label icon that does nothing: without onPress, or on a disabled field', async () => {
    const icon = {name: 'information', width: 16, height: 16}
    const {getByTestId, rerenderAsync} = await render(
      inputOf('default', {label: {text: 'Field', icon}})
    )
    expectHidden(getByTestId(LABEL_ICON, HIDDEN).props)

    await rerenderAsync(
      inputOf('default', {
        label: {text: 'Field', icon: {...icon, onPress: () => {}}},
        disabled: true,
      })
    )
    expectHidden(getByTestId(LABEL_ICON, HIDDEN).props)
    expect(libraryWarnings()).toEqual([])
  })
})

describe('Input -> icons that cannot be pressed but have a name are read by it', () => {
  const expectReadable = (props: Record<string, unknown>) => {
    expect(props.accessible).toBe(true)
    expect(props.accessibilityElementsHidden).toBeUndefined()
    expect(props.importantForAccessibility).toBeUndefined()
  }

  it('the icons of a field', async () => {
    const {getByLabelText, queryByRole} = await render(
      inputOf('default', {
        label: 'Field',
        leftIcon: {name: 'lock', accessibilityLabel: 'Encrypted'},
        rightIcon: {name: 'search', accessibilityLabel: 'Verified'},
      })
    )

    expect(getByLabelText('Encrypted').props.testID).toBe(LEFT_ICON)
    expect(getByLabelText('Verified').props.testID).toBe(RIGHT_ICON)
    expectReadable(getByLabelText('Encrypted').props)
    expectReadable(getByLabelText('Verified').props)
    expect(queryByRole('button')).toBeNull()
    expect(libraryWarnings()).toEqual([])
  })

  it('the icon of the label, also when a disabled field does not let it be pressed', async () => {
    const icon = {name: 'information', accessibilityLabel: 'Required'}
    const {getByLabelText, queryByRole, rerenderAsync} = await render(
      inputOf('default', {label: {text: 'Field', icon}})
    )
    expect(getByLabelText('Required').props.testID).toBe(LABEL_ICON)
    expectReadable(getByLabelText('Required').props)
    expect(queryByRole('button')).toBeNull()

    const onPress = jest.fn()
    await rerenderAsync(
      inputOf('default', {label: {text: 'Field', icon: {...icon, onPress}}, disabled: true})
    )
    expectReadable(getByLabelText('Required').props)
    expect(queryByRole('button')).toBeNull()
    fireEvent.press(getByLabelText('Required'))
    expect(onPress).not.toHaveBeenCalled()
    expect(libraryWarnings()).toEqual([])
  })

  it('with the role the app gives', async () => {
    const icon = {name: 'information', accessibilityRole: 'image'}
    const {getByRole} = await render(
      inputOf('default', {
        label: {text: 'Field', icon: {...icon, accessibilityLabel: 'Required'}},
        leftIcon: {...icon, accessibilityLabel: 'Encrypted'},
      })
    )

    expect(getByRole('image', {name: 'Required'}).props.testID).toBe(LABEL_ICON)
    expect(getByRole('image', {name: 'Encrypted'}).props.testID).toBe(LEFT_ICON)
  })
})

describe('Input -> the icon of the label', () => {
  it('is a button with the name the app gives', async () => {
    const onPress = jest.fn()
    const {getByRole} = await render(
      inputOf('default', {
        label: {text: 'Field', icon: {name: 'information', onPress, accessibilityLabel: 'Why?'}},
      })
    )

    fireEvent.press(getByRole('button', {name: 'Why?'}))

    expect(onPress).toHaveBeenCalledTimes(1)
    expect(libraryWarnings()).toEqual([])
  })
})

describe('Input -> warnings in development', () => {
  const onPress = () => {}

  const expectOneWarning = async (ui: React.ReactElement, text: string) => {
    const {rerenderAsync} = await render(
      <>
        {ui}
        {React.cloneElement(ui, {key: 'second'})}
      </>
    )
    await rerenderAsync(React.cloneElement(ui, {key: 'third'}))

    expect(libraryWarnings()).toEqual([text])
  }

  it.each(['leftIcon', 'rightIcon'])('a pressable %s without a name', async (side) => {
    await expectOneWarning(
      inputOf('default', {label: 'Field', [side]: {name: 'search', onPress}}),
      `[rott-ui] Input: ${side} has onPress but no accessibilityLabel, so a screen reader cannot name it; pass ${side}.accessibilityLabel.`
    )
  })

  it.each(['Search', ''])('no warning for an icon named %j', async (accessibilityLabel) => {
    await render(
      inputOf('default', {label: 'Field', rightIcon: {name: 'search', onPress, accessibilityLabel}})
    )

    expect(libraryWarnings()).toEqual([])
  })

  it('gives an unnamed icon no name', async () => {
    const {getByTestId} = await render(
      inputOf('default', {
        label: 'Field',
        leftIcon: {name: 'mail', onPress},
        rightIcon: {name: 'search', onPress},
      })
    )

    expect(getByTestId(LEFT_ICON).props.accessibilityLabel).toBeUndefined()
    expect(getByTestId(RIGHT_ICON).props.accessibilityLabel).toBeUndefined()
    expect(libraryWarnings()).toHaveLength(2)
  })

  it('a pressable label icon without a name', async () => {
    await expectOneWarning(
      inputOf('default', {label: {text: 'Field', icon: {name: 'information', onPress}}}),
      '[rott-ui] Input: label.icon has onPress but no accessibilityLabel, so a screen reader cannot name it; pass label.icon.accessibilityLabel.'
    )
  })

  it.each([...textTypes, 'amount' as const])('a field without a name, type %s', async (type) => {
    await expectOneWarning(
      inputOf(type),
      `[rott-ui] Input: a field of type "${type}" has no name for screen readers; pass label or accessibilityLabel.`
    )
  })

  it('an empty label or placeholder is no name', async () => {
    await render(inputOf('email', {label: '', placeholder: ''}))

    expect(libraryWarnings()).toHaveLength(1)
  })

  it.each(textTypes)("no warning with the app's placeholder, type %s", async (type) => {
    const {getByTestId} = await render(inputOf(type, {placeholder: 'Type here'}))

    expect(getByTestId(FIELD).props.placeholder).toBe('Type here')
    expect(getByTestId(FIELD).props.accessibilityLabel).toBeUndefined()
    expect(libraryWarnings()).toEqual([])
  })

  it('an amount does not show a placeholder of the app, so it is no name', async () => {
    await render(inputOf('amount', {placeholder: 'Type here'}))

    expect(libraryWarnings()).toHaveLength(1)
  })

  it('a check box with neither description nor accessibilityLabel', async () => {
    await expectOneWarning(
      <CheckBoxInput name='c' label='Only drawn above' />,
      '[rott-ui] Input: a field of type "checkbox" has no name for screen readers; pass description or accessibilityLabel.'
    )
  })

  it.each([
    {description: 'I agree'},
    {description: <Text>I agree</Text>},
    {accessibilityLabel: 'I agree'},
    {accessibilityLabel: ''},
  ])('no warning for a named check box, case %#', async (props) => {
    await render(<CheckBoxInput name='c' {...props} />)

    expect(libraryWarnings()).toEqual([])
  })
})
