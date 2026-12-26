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

The mask is fixed to the Turkish format, `0(XXX) XXX XX XX`, and cannot be changed. `onChangeText` receives the number without the mask: `0` followed by the digits, such as `"05551234567"`. A number that is pasted, autofilled or picked from the contacts may start with `+90`, `0090`, `90` (when twelve digits follow) or `0`; that prefix is replaced by the `0` and all ten digits stay.

The prefix is dropped once, when the number arrives: into an empty field, over a selected number, or as a whole number pasted into the field. From then on the field shows `0(532) 123 45 67`, and typing or deleting works digit by digit, so a number such as `0(905) 321 23 45` stays whole. Deleting a bracket or a space deletes the digit in front of it. The digits after the fixed `0` never start with another `0`: a `0` typed in front of them, or brought to the front by a deletion, is dropped, so the field never reports `00…`. A `90` typed by hand in front of the number is read as the country code once the number runs past ten digits: typing `905321234567` ends as `0(532) 123 45 67`. A complete ten-digit number that starts with `90` stays as it is. An emptied field reports `''`.

The field works with `value` and `onChangeText` (controlled; a `value` with a country code is shown without it) and with `onChangeText` alone (the field keeps its own text). A `value` that goes back to `undefined` clears the field. A parent that does not render a reported change keeps its own value on screen, and the next change starts from it.

For numbers in another format, use [`type='numeric'`](/docs/components/input-numeric) or `type='default'` and format the text yourself.

## Contacts Picker

The icon on the right opens the contacts picker. On Android it asks for the `READ_CONTACTS` permission first. When the user cancels, the picker cannot open, or the contact has no number, the field keeps its text and `onChangeText` is not called. Turn it off with `selectContacts={false}`:

```tsx
<Input
  name='phone'
  type='phone'
  selectContacts={false}
  value={phone}
  onChangeText={setPhone}
/>
```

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
