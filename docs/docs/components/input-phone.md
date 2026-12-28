---
title: Phone Input
description: "Phone Input is a React Native phone number field with a built-in Turkish mask and a contacts picker."
---

# Phone Input

Phone number input with a built-in Turkish mask and a contacts picker.

## Features

- 📱 Built-in `0(XXX) XXX XX XX` mask
- 📇 Pick a number from the contacts
- ⌨️ Numeric keyboard

## Basic Usage

```tsx
import {Input} from '@tansuk/rott-ui'

<Input
  name='phone'
  type='phone'
  value={phone}
  onChangeText={setPhone}
/>
```

## With Label

```tsx
<Input
  name='phone'
  type='phone'
  label='Phone Number'
  value={phone}
  onChangeText={setPhone}
/>
```

## Format

The mask is fixed to the Turkish format, `0(XXX) XXX XX XX`, and cannot be changed. `onChangeText` receives the number without the mask: `0` followed by the digits, such as `"05551234567"`. A number that is pasted, autofilled or picked from the contacts may start with `+90`, `0090`, `90` (in a number of twelve digits or more), `090` (of thirteen or more) or `0`; that prefix is replaced by the `0` and all ten digits stay.

The prefix is dropped once, when the number arrives: into an empty field, over a selected number, or as a whole number pasted anywhere into the field. A pasted number with another country code is [refused](#numbers-the-field-takes). From then on the field shows `0(532) 123 45 67`, and typing or deleting works digit by digit, so a number such as `0(905) 321 23 45` stays whole. Deleting a bracket or a space deletes the digit in front of it. The digits after the fixed `0` never start with another `0`: a `0` typed in front of them, or brought to the front by a deletion, is dropped, so the field never reports `00…`. A `90` typed by hand in front of the number is read as the country code once the number runs past ten digits: typing `905321234567` ends as `0(532) 123 45 67`. A complete ten-digit number that starts with `90` stays as it is. An emptied field reports `''`.

The field works with `value` and `onChangeText` (controlled; a `value` with a country code is shown without it) and with `onChangeText` alone (the field keeps its own text). A `value` that goes back to `undefined` clears the field. A parent that does not render a reported change keeps its own value on screen, and the next change starts from it.

For numbers in another format, use [`type='numeric'`](/docs/components/input-numeric) or `type='default'` and format the text yourself.

## Contacts Picker

The icon on the right opens the phone's own contact picker, on iOS and Android, without asking for
any permission. The library reads the number the user picks and nothing else, so your app needs no
`READ_CONTACTS` on Android and no contacts text in `Info.plist` on iOS for this button.

- **iOS:** a contact with one number is picked with one tap. A contact with more opens its card,
  where the user taps a number. A contact without a number is grey.
- **Android:** the list shows numbers, not people. A contact with two numbers is two rows, and a
  contact without a number is not listed.

Cancelling changes nothing. The button of a `disabled` field is disabled.

The picker is native code, so [rebuild the app](/docs/getting-started/installation#platform-specific-setup)
after you install or update the library. Until then the button shows the "could not be opened"
message, and a development build says once in the console what to do. On Android, an app with an
activity of its own may have to
[forward activity results](/docs/getting-started/installation#forward-activity-results).

On iOS with React Native older than 0.89, do not close a `Modal` by code while the picker is open
above it, for example when a session runs out: the app gets stuck. This goes for React Native's
`Modal` and for the library's. From React Native 0.89 on, closing the `Modal` closes the picker too.

Turn the button off with `selectContacts={false}`:

```tsx
<Input
  name='phone'
  type='phone'
  selectContacts={false}
  value={phone}
  onChangeText={setPhone}
/>
```

## Numbers the Field Takes {#numbers-the-field-takes}

The field holds Turkish numbers. A number picked from the contacts is taken when exactly ten digits
remain after these steps:

1. Everything from the first `,` or `;` on is dropped (a pause or an extension), and so are spaces,
   brackets, dots, hyphens and words.
2. The country code `+90` or `0090`, or `90` or `090` with at least ten digits after it, is dropped.
3. Any `0` in front is dropped.

A number that starts with `+` or `00` and another country code is refused.

| Picked | `onChangeText` receives |
|------|------|
| `+90 532 123 45 67`, `+90 (0)532 123 45 67`, `0532 123 45 67,,12` | `05321234567` |
| `905 321 23 45` | `09053212345` |
| `+49 151 12345678`, `112`, `444 0 123` | nothing, the number is refused |

A pasted or autofilled number is refused when it has another country code and at least seven digits.
Other pasted text is read as described under [Format](#format).

A refused number changes nothing: the field keeps its text, `onChangeText` is not called, and a
message says why.

## Messages {#messages}

| When | Key | `en-US` | `tr-TR` |
|------|------|------|------|
| A number is refused | `INPUT.PHONE.NOT_TURKISH` | This number is not a 10-digit Turkish number. | Bu numara 10 haneli bir Türkiye numarası değil. |
| The contacts cannot be opened or read | `INPUT.PHONE.CONTACTS_UNAVAILABLE` | Contacts could not be opened. Type the number instead. | Rehber açılamadı. Numarayı elle yazın. |

The message takes the place of the field's error row. It shows without `onBlur` and `touched`, and
goes before your `errorMessage`, which comes back when the message goes. The message goes away when
the text of the field changes (typing, or a new `value`) or when the contacts button is pressed
again. The screen reader reads it out once. `PhoneInput`, used on its own, shows it under itself.

## Limits {#limits}

- A foreign number saved without its country code, such as `(415) 555-2671`, has ten digits and
  cannot be told apart from a Turkish one. It is taken.
- A `value` or `defaultValue` with a foreign number is not refused: the field shows its first ten
  digits.

## Props

| Prop | Type | Description |
|------|------|-------------|
| `name` | `string` | **Required** - Input identifier |
| `type` | `'phone'` | **Required** - Must be 'phone' |
| `value` | `string` | Current value |
| `onChangeText` | `(text: string) => void` | Change handler; receives `0` and the digits, without the mask, or `''` for an empty field |
| `selectContacts` | `boolean` | Show the contacts picker icon. Default `true` |
| `placeholder` | `string` | Placeholder text. Default `0(XXX) XXX XX XX` |
| `label` | `string \| InputLabelProps` | Input label |

## Validation Example

```tsx
import {Formik} from 'formik'
import * as Yup from 'yup'

const PhoneSchema = Yup.object().shape({
  phone: Yup.string()
    .matches(/^0\d{10}$/, 'Invalid phone')
    .required('Required'),
})

<Formik
  initialValues={{phone: ''}}
  validationSchema={PhoneSchema}
  onSubmit={handleSubmit}>
  {({handleChange, handleBlur, values, errors, touched}) => (
    <Input
      name='phone'
      type='phone'
      label='Phone'
      value={values.phone}
      onChangeText={handleChange('phone')}
      onBlur={handleBlur('phone')}
      errorMessage={errors.phone}
      touched={touched.phone}
    />
  )}
</Formik>
```

## Accessibility

The field is named by its `label`. The contacts button is named "Choose from contacts" / "Rehberden
seç"; an `accessibilityLabel` on `rightIcon` replaces it.

## Related

- **[Input](/docs/components/input)** - Main input documentation
- **[IBAN Input](/docs/components/input-iban)** - IBAN masking
- **[Credit Card Input](/docs/components/input-credit-card)** - Card masking
