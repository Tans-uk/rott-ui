---
title: Email Input
description: "Email Input is a React Native email field with the email keyboard and no auto-capitalization, controlled or uncontrolled."
---

# Email Input

Email input with the email keyboard and no auto-capitalization.

## Features

- ⌨️ Email keyboard type
- 🔤 No auto-capitalization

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

## With Label

```tsx
<Input
  name='email'
  type='email'
  label='Email Address'
  placeholder='you@example.com'
  value={email}
  onChangeText={setEmail}
/>
```

## With Validation

The component does not validate the address. Validate it in your app and pass the message as
`errorMessage`; it shows when `touched` is true and `onBlur` is set.

```tsx
<Input
  name='email'
  type='email'
  label='Email'
  value={email}
  onChangeText={setEmail}
  errorMessage={errors.email}
  touched={touched.email}
  onBlur={() => setTouched({...touched, email: true})}
/>
```

## Controlled and Uncontrolled

Pass `value` to control the input: it always shows `value`, so clearing or resetting
your form state clears the field too. Feed the typed text back into `value` from
`onChangeText`. If you do not, typing is reverted and the field is effectively
read-only. To start with a text, use it as the initial state of the value you pass.

Leave `value` unset for an uncontrolled field: the input keeps its own text and still
reports every change through `onChangeText`.

## Props

| Prop | Type | Description |
|------|------|-------------|
| `name` | `string` | **Required** - Input identifier |
| `type` | `'email'` | **Required** - Must be 'email' |
| `value` | `string` | Current value; when given, the input is controlled and typing is reverted unless `onChangeText` feeds it back |
| `onChangeText` | `(text: string) => void` | Change handler |
| `placeholder` | `string` | Placeholder text |
| `label` | `string \| InputLabelProps` | Input label |
| `errorMessage` | `string` | Error message |
| `touched` | `boolean` | Validation touched state |

## Keyboard Type

Automatically sets:
- `keyboardType`: 'email-address'
- `autoCapitalize`: 'none'

`autoComplete` and `autoCorrect` are not set. Pass them like any other `TextInput` prop if you want
them, for example `autoComplete='email'` and `autoCorrect={false}`.

## Validation Example

```tsx
import {Formik} from 'formik'
import * as Yup from 'yup'

const EmailSchema = Yup.object().shape({
  email: Yup.string().email('Invalid email').required('Required'),
})

<Formik
  initialValues={{email: ''}}
  validationSchema={EmailSchema}
  onSubmit={handleSubmit}>
  {({handleChange, handleBlur, values, errors, touched}) => (
    <Input
      name='email'
      type='email'
      label='Email'
      value={values.email}
      onChangeText={handleChange('email')}
      onBlur={handleBlur('email')}
      errorMessage={touched.email ? errors.email : ''}
      touched={touched.email}
    />
  )}
</Formik>
```

## Related

- **[Input](/docs/components/input)** - Main input documentation
- **[Password Input](/docs/components/input-password)** - Password input
- **[Forms Guide](/docs/guides/forms)** - Complete form examples
