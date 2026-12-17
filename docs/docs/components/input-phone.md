---
title: Phone Input
description: Phone number input with masking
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

For numbers in another format, use [`type='numeric'`](/docs/components/input-numeric) or `type='default'` and format the text yourself.

## Contacts Picker

The icon on the right opens the contacts picker. On Android it asks for the `READ_CONTACTS` permission first. Turn it off with `selectContacts={false}`:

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
| `onChangeText` | `(text: string) => void` | Change handler; receives `0` and the digits, without the mask |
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

## Related

- **[Input](/docs/components/input)** - Main input documentation
- **[IBAN Input](/docs/components/input-iban)** - IBAN masking
- **[Credit Card Input](/docs/components/input-credit-card)** - Card masking
