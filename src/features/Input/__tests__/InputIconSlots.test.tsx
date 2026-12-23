import React from 'react'

import {render, within} from '../../../__tests__/utils/testUtils'
import {themeConfig} from '../../../providers'
import {Input} from '../components'
import type {InputProps, InputType} from '../models'

// An icon without onPress is decoration, hidden from screen readers.
const HIDDEN = {includeHiddenElements: true}

/**
 * Guarantees that EVERY input type renders its `leftIcon`/`rightIcon` slots
 * correctly through the `<Input>` orchestrator. Adding a new type, or breaking
 * a type's InputField wrapping, breaks this test.
 */
type IconSlotCase = {type: InputType; extraProps?: Record<string, unknown>}

const cases: IconSlotCase[] = [
  {type: 'default'},
  {type: 'email'},
  {type: 'numeric'},
  {type: 'statement'},
  {type: 'creditCard'},
  {type: 'cvc'},
  {type: 'expireDate'},
  {type: 'plateNumber'},
  {type: 'pinPassword'},
  {type: 'password'},
  {type: 'phone'},
  {type: 'iban'},
  {type: 'amount', extraProps: {onChangeText: jest.fn()}},
  {type: 'date', extraProps: {onDateChange: jest.fn()}},
  {type: 'select', extraProps: {list: [], onSelectChange: jest.fn()}},
  {type: 'multiSelect', extraProps: {list: [], onSelectChange: jest.fn()}},
  {type: 'checkbox'},
  {type: 'toggle', extraProps: {onToggle: jest.fn()}},
]

describe('Input -> leftIcon/rightIcon slots (all types)', () => {
  it.each(cases)(
    'renders both the leftIcon and rightIcon slots for type $type',
    async ({type, extraProps}) => {
      // InputProps is a discriminated union, so a dynamic `type` cannot narrow it;
      // testte prop nesnesini cast ediyoruz.
      const inputProps = {
        name: `${type}-icon-slot-test`,
        type,
        accessibilityLabel: 'Field',
        leftIcon: {name: 'mail', variant: 'grey-900'},
        rightIcon: {name: 'search', variant: 'grey-900'},
        ...extraProps,
      } as unknown as InputProps

      const {getByTestId} = await render(<Input {...inputProps} />)

      expect(getByTestId('input-field-left-icon', HIDDEN)).toBeTruthy()
      expect(getByTestId('input-field-right-icon', HIDDEN)).toBeTruthy()
    }
  )

  it.each(cases)(
    'does not render the left slot for type $type when no icon is given',
    async ({type, extraProps}) => {
      const inputProps = {
        name: `${type}-no-icon-test`,
        type,
        accessibilityLabel: 'Field',
        ...extraProps,
      } as unknown as InputProps

      const {queryByTestId} = await render(<Input {...inputProps} />)

      expect(queryByTestId('input-field-left-icon', HIDDEN)).toBeNull()
    }
  )
})

describe('Input -> icons without a colour follow the theme (all InputField types)', () => {
  const fieldCases: IconSlotCase[] = [
    ...cases.filter(({type}) => type !== 'toggle'),
    {type: 'default', extraProps: {multiline: true}},
  ]
  // These draw their own right icon in a colour of their own, which an app's rightIcon keeps.
  const ownRightIcon: InputType[] = [
    'password',
    'iban',
    'phone',
    'amount',
    'date',
    'select',
    'multiSelect',
  ]

  const iconColour = (view: Awaited<ReturnType<typeof render>>, slot: string) =>
    within(view.getByTestId(slot, HIDDEN)).getByTestId('mock-icon', HIDDEN).props.fill

  it.each(
    fieldCases.flatMap((c) => [
      {...c, theme: 'light' as const, colour: themeConfig.colors['grey-900']},
      {...c, theme: 'dark' as const, colour: themeConfig.colors.white},
    ])
  )(
    'draws a bare icon of type $type in the $theme theme in the text colour',
    async ({type, extraProps, theme, colour}) => {
      const inputProps = {
        name: `${type}-icon-colour-test`,
        type,
        accessibilityLabel: 'Field',
        theme,
        leftIcon: {name: 'mail'},
        rightIcon: {name: 'search'},
        ...extraProps,
      } as unknown as InputProps

      const view = await render(<Input {...inputProps} />)

      expect(iconColour(view, 'input-field-left-icon')).toBe(colour)
      if (!ownRightIcon.includes(type)) {
        expect(iconColour(view, 'input-field-right-icon')).toBe(colour)
      }
    }
  )

  it("keeps an icon's own variant and colour", async () => {
    const view = await render(
      <Input
        name='own-colour'
        accessibilityLabel='Field'
        type='default'
        leftIcon={{name: 'mail', variant: 'primary'}}
        rightIcon={{name: 'search', color: '#123456'}}
      />
    )

    expect(iconColour(view, 'input-field-left-icon')).toBe(themeConfig.colors.primary)
    expect(iconColour(view, 'input-field-right-icon')).toBe('#123456')
  })

  it('keeps the colour an input sets for its own icon', async () => {
    const view = await render(
      <Input name='iban' accessibilityLabel='Field' type='iban' rightIcon={{name: 'search'}} />
    )

    expect(iconColour(view, 'input-field-right-icon')).toBe(themeConfig.colors['grey-200'])
  })
})
