---
sidebar_position: 1
title: Input
description: "Input is one React Native component with 14+ types, including email, password, date, phone, IBAN, credit card and select."
---

# Input

The Input component supports 14+ different input types including text, email, password, date, phone, IBAN, credit card, and more.

## Features

- 📝 14+ input types
- ✅ Validation support
- 🎭 Input masking
- 📅 Date/DateTime pickers
- 🔍 Select lists with search
- 💰 Amount input
- ☑️ Checkbox variant
- 🎨 Light/dark themes
- 🖼️ Leading/trailing icon slots (`leftIcon` / `rightIcon`)

## Basic Usage

```tsx
import {Input} from '@tansuk/rott-ui'

<Input
  name='email'
  type='email'
  placeholder='Enter your email'
  value={email}
  onChangeText={setEmail}
/>
```

## Input Types

Each input type has its own dedicated page with specific props, examples, and best practices:

- **[Amount](/docs/components/input-amount)** - Currency and numeric input with formatting
- **[Checkbox](/docs/components/input-checkbox)** - Checkbox input
- **[Credit Card](/docs/components/input-credit-card)** - Credit card number with masking
- **[CVC](/docs/components/input-cvc)** - Card security code
- **[Date](/docs/components/input-date)** - Date and datetime picker
- **[Email](/docs/components/input-email)** - Email input with the email keyboard
- **[Expire Date](/docs/components/input-expire-date)** - Card expiration date
- **[IBAN](/docs/components/input-iban)** - IBAN with formatting
- **[Numeric](/docs/components/input-numeric)** - Numbers only
- **[Password](/docs/components/input-password)** - Password with show/hide
- **[Phone](/docs/components/input-phone)** - Phone number with masking
- **[PIN](/docs/components/input-pin)** - PIN/OTP input
- **[Search](/docs/components/input-search)** - Search field built from the default input
- **[Select](/docs/components/input-select)** - Dropdown select

## With Labels

```tsx
<Input
  name="email"
  type="email"
  label="Email Address"
  placeholder="Enter your email"
/>
```

A string label is shown in upper case, with 16 above it and nothing between it and the
field. Pass an object to change that:

```tsx
<Input
  name="email"
  type="email"
  label={{text: 'Email address', uppercase: false, gap: 8, marginTop: 24}}
/>
```

| Label option | Type | Default | Description |
|--------------|------|---------|-------------|
| `text` | `string` | - | Label text |
| `uppercase` | `boolean` | `true` | Shows the text and `description` in upper case |
| `gap` | `number` | `0` | Space between the label and its field |
| `marginTop` | `number` | `16` | Space above the label |
| `inset` | `'field' \| 'border' \| number` | `'field'` | Horizontal inset of the label row. `'field'` lines the label up with the text inside the field, `'border'` puts it flush with the field's outer edge, and a number sets it explicitly (scaled like other spacing props) |
| `description` | `string` | - | Shown next to the label in parentheses |

In a stacked form, a `gap` smaller than `marginTop` keeps each label with its own field.

For `type="otp"` there is no field padding, so the default inset is `0`. Pass a number to inset it.

On Android the native text field adds 4dp of its own side padding, so the text starts 4dp to the right
of a `'field'` label there.

## Multiline

Add `multiline` to a `type="default"` input to get a text area. The field has no fixed height: it
starts at `rows` lines and grows as the user types.

```tsx
<Input
  name="notes"
  type="default"
  multiline
  rows={4}
  maxHeight={160}
  label="Notes"
  placeholder="Write a note"
  border={{width: 1, variant: 'grey-200', radius: 8}}
  leftIcon={{name: 'information-circle'}}
/>
```

- `rows` (or `numberOfLines`) is the minimum number of visible lines, not a cap. When both are
  given, `rows` wins. Without either, the field is one line, or the single-line height if that is
  taller. Neither prop is passed to the native input in multiline mode.
- The field grows with its text. `maxHeight` limits the growth; past it, the text scrolls inside the
  field. A `maxHeight` smaller than the minimum height wins.
- The minimum height follows the system font size. It does not when `allowFontScaling={false}`, and
  `maxFontSizeMultiplier` caps it.
- Text starts at the top. Pass `textAlignVertical` to change that.
- `leftIcon` and `rightIcon` sit on the first line of text instead of the vertical centre.
- With `keyboard="alphanumeric"`, line breaks are kept.
- A `style` you pass replaces the whole text style, as in single-line mode. The text area handling
  above is then off: the props go to the native input as they are, and icons stay vertically centred.

## Validation

```tsx
<Input
  name="email"
  type="email"
  placeholder="Email"
  value={email}
  onChangeText={setEmail}
  errorMessage={errors.email}
  touched={touched.email}
  onBlur={() => setTouched({...touched, email: true})}
/>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `name` | `string` | **Required** | Input identifier |
| `type` | `InputType` | **Required** | Input type |
| `value` | `string` | - | Input value |
| `onChangeText` | `(text: string) => void` | - | Change handler |
| `placeholder` | `string` | - | Placeholder text |
| `label` | `string \| InputLabelProps` | - | Input label |
| `errorMessage` | `string` | - | Error message, shown when `touched` is true and `onBlur` is set. `type="otp"` shows it at once |
| `touched` | `boolean` | `false` | Touched state |
| `theme` | `'light' \| 'dark'` | `'light'` | Theme |
| `disabled` | `boolean` | `false` | Disabled state |
| `leftIcon` | `InputIconProps` | - | Leading icon slot (rendered only when provided) |
| `rightIcon` | `InputIconProps` | - | Trailing icon slot (rendered only when provided) |

### `InputIconProps`

`leftIcon` and `rightIcon` extend `IconProps` (so `name`, `variant`, `color`,
`width`, `height`, `mode`, … all apply) plus an optional `onPress` handler:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `name` | `IconKeys` | **Required** | Icon to render |
| `variant` | `Variant` | The input's text colour | Tint via theme variant |
| `color` | `string` | - | Tint via raw color (takes precedence over `variant`) |
| `onPress` | `(event) => void` | - | Makes the icon pressable |
| `disabled` | `boolean` | `false` | Disables the button of an icon with `onPress`: a press does nothing and screen readers call it disabled |
| `accessibilityLabel` | `string` | - | Name read by screen readers; needed for a pressable icon |

## Quick Example

```tsx
import {Input} from '@tansuk/rott-ui'

// Basic text input
<Input name='username' type='default' placeholder='Username' />

// Email with the email keyboard
<Input name='email' type='email' label='Email' />

// Password with show/hide
<Input name='password' type='password' label='Password' />

// Phone with masking
<Input name='phone' type='phone' />
```

### Bordered inputs

Passing a `border` draws a boxed border and automatically hides the bottom
underline `Separator` (a box and an underline are mutually exclusive). To keep
the underline as well, pass `renderSeparator` explicitly:

```tsx
<Input name='boxed' type='default' border={{width: 1, radius: 8, variant: 'grey-200'}} />
<Input name='boxed-with-line' type='default' border={{width: 1}} renderSeparator />
```

### Leading & trailing icons

Every input type accepts `leftIcon` and `rightIcon`. A slot is rendered **only
when the corresponding prop is provided**, and the field flexes to fill the
space between the icons — so the text area automatically grows or shrinks based
on which icons are present:

```tsx
// Leading icon only — text fills the remaining width
<Input name='email' type='email' leftIcon={{name: 'mail'}} />

// Both slots — text sits between the two icons
<Input
  name='search'
  type='default'
  leftIcon={{name: 'search'}}
  rightIcon={{name: 'remove-big', onPress: clear, accessibilityLabel: 'Clear'}}
/>

// No icons — text spans the full width
<Input name='plain' type='default' />
```

The gap between an icon and the text is spacing-aware (a multiple of 4, scaled
by `size`).

#### Tinting

Icons accept `variant` and `color` to tint them via props (no need to bake the
color into the SVG). `color` takes precedence over `variant`:

```tsx
<Input name='email' type='email' leftIcon={{name: 'mail', variant: 'primary'}} />
<Input name='locked' type='default' leftIcon={{name: 'lock', color: '#FF6B6B'}} />
```

An icon without `variant` or `color` takes the input's text colour: `grey-900` on the `light`
theme, `white` on `dark`. The built-in trailing icons below keep their own colour.

#### Pressable icons

Pass `onPress` to make a slot interactive (rendered as an accessible button):

```tsx
<Input
  name='iban'
  type='default'
  label='IBAN'
  rightIcon={{name: 'information-circle', onPress: showHelp, accessibilityLabel: 'Help'}}
/>
```

#### Built-in trailing icons

Functional types keep their built-in trailing behavior while letting you
override the **appearance** via `rightIcon`. The function stays locked:

- `password` → show/hide eye (toggle is always the eye's job)
- `phone` → contacts picker
- `iban` → clear / QR
- `amount` → currency indicator
- `date` → calendar (opens the picker)
- `select` / `multiSelect` → chevron (or the read-only `id-card`)

```tsx
// Swap the eye's look, keep the show/hide function
<Input name='password' type='password' rightIcon={{name: 'eye', variant: 'primary'}} />
```

#### Toggle input

`type='toggle'` renders a row with a switch (built on [ToggleRow](/docs/components/toggle-row)) and reveals an input
below it when it is on.

```tsx
<Input
  type='toggle'
  name='limit'
  label='Spending limit'
  description='Applies to card payments'
  locked
  lockedLabel='Required'
  checked={enabled}
  onToggle={setEnabled}
  inputLabel='Limit'
  value={limit}
  onChangeText={setLimit}
/>
```

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `description` | `string \| LabelProps \| ReactNode` | - | Shown under the label. When omitted and `label` is an object with `description`, that text is used |
| `locked` | `boolean` | `false` | Disables the switch and shows a lock icon. The input still shows |
| `lockedLabel` | `string` | - | Badge text next to the label; shown only when `locked` |
| `pressableRow` | `boolean` | `true` | The whole top row toggles. `false`: only the switch does |
| `accessibilityLabel` | `string` | label text | Needed when `label` is an element |

Behaviour changes for existing users:

- **The whole top row toggles.** Before, only a string label did; now the row does, including an element label.
  Icons with their own `onPress` still do not toggle. Set `pressableRow={false}` to keep switch-only presses.
- **Pressable icons are exposed as accessibility actions.** With `pressableRow` the row is one `switch` element; a
  `leftIcon`/`rightIcon` with an `onPress` and an `accessibilityLabel` is offered to VoiceOver and TalkBack as an action
  of the row, named by that label. A pressable element inside the `label` is not reachable by VoiceOver then; use
  `pressableRow={false}` for that.
- **A disabled switch is dimmed**, like [Toggle](/docs/components/toggle).
- **Bug fix:** a `label` passed as an `InputLabelProps` object used to render nothing. It now renders its `text`
  (and `variant`).

#### Control types

`checkbox` and `toggle` place `leftIcon`/`rightIcon` around their content (box or
switch). Their icon slots use press isolation, so tapping a pressable icon does
**not** toggle the control. On `toggle`, an icon without `variant` or `color` defaults to `grey-800`.

:::note Migration from `icon`
The former `icon` prop has been removed. Replace `icon={{…}}` with
`leftIcon={{…}}` (same shape). Margin/padding you pass to `Input` is applied to
the field's outer container — it no longer leaks into the inner `TextInput`.
:::

## Accessibility

- A text field is named by its visible `label`, as you wrote it. Your `accessibilityLabel` always
  wins, also an empty string. The date and select fields are buttons that read their own text.
- The icons the library draws itself (password eye, calendar, contacts, IBAN clear and QR) have
  translated names; `accessibilityLabel` on that icon replaces the name. The IBAN QR icon is a button
  only when you pass `rightIcon.onPress`.
- A pressable icon of your own needs `accessibilityLabel`. So does a pressable `label.icon`, which
  now takes that field: `label={{text: 'Limit', icon: {name: 'information-circle', onPress: showHelp, accessibilityLabel: 'Help'}}}`.
- An icon or a label icon without `onPress` and without `accessibilityLabel` is hidden from screen
  readers; with an `accessibilityLabel` it is read by that name and is not a button. The lock of a
  disabled field is always hidden.
- In development, a `[rott-ui] Input:` warning tells you about a pressable icon without a name, a
  `checkbox` with neither `description` nor `accessibilityLabel`, a `toggle` that shows its input
  without `inputLabel`, and a text field with no `label`, `accessibilityLabel` or `placeholder` of
  your own.

See the [Accessibility Guide](/docs/guides/accessibility#names-for-screen-readers) for the rest.

## Related

- **[Forms Guide](/docs/guides/forms)** - Complete form examples with validation
- **[Toggle](/docs/components/toggle)** - Toggle switch component
