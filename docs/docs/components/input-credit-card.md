---
title: Credit Card Input
description: "Credit Card Input is a React Native field for card numbers with automatic formatting and a numeric keyboard."
---

# Credit Card Input

Credit card number input with automatic formatting and a numeric keyboard.

## Features

- 💳 Auto-formatting (XXXX-XXXX-XXXX-XXXX)
- ⌨️ Numeric keyboard

## Basic Usage

```tsx
import {Input} from '@tansuk/rott-ui'

<Input
  name='cardNumber'
  type='creditCard'
  placeholder='0000-0000-0000-0000'
  value={cardNumber}
  onChangeText={setCardNumber}
/>
```

## With Label

```tsx
<Input
  name='cardNumber'
  type='creditCard'
  label='Card Number'
  placeholder='1234-5678-9012-3456'
  value={cardNumber}
  onChangeText={setCardNumber}
/>
```

## Complete Card Form

```tsx
import {Input, Item} from '@tansuk/rott-ui'

<>
  <Input
    name='cardNumber'
    type='creditCard'
    label='Card Number'
    placeholder='0000-0000-0000-0000'
    value={cardNumber}
    onChangeText={setCardNumber}
  />

  <Item row gap={16}>
    <Item flex={1}>
      <Input
        name='expireDate'
        type='expireDate'
        label='Expiry'
        placeholder='MM/YY'
        value={expireDate}
        onChangeText={setExpireDate}
      />
    </Item>
    <Item flex={1}>
      <Input
        name='cvc'
        type='cvc'
        label='CVC'
        placeholder='123'
        value={cvc}
        onChangeText={setCvc}
      />
    </Item>
  </Item>
</>
```

## Props

| Prop | Type | Description |
|------|------|-------------|
| `name` | `string` | **Required** - Input identifier |
| `type` | `'creditCard'` | **Required** - Must be 'creditCard' |
| `value` | `string` | The digits, without hyphens. Optional: without it the field keeps what is typed |
| `onChangeText` | `(text: string) => void` | Called with the digits only |
| `placeholder` | `string` | Placeholder text |
| `label` | `string \| InputLabelProps` | Input label |
| `errorMessage` | `string` | Error message |

## Formatting

- Adds a hyphen after every 4 digits
- Limits to 16 digits (19 characters with the hyphens)
- Removes non-numeric characters; `onChangeText` receives the digits without hyphens
- Deleting a hyphen deletes the digit in front of it
- The caret stays where you type or delete, also in the middle of the number

## Validation Example

The component does not validate the number. Validate it in your app, for example with a Luhn check:

```tsx
import {Formik} from 'formik'
import * as Yup from 'yup'

const validateCardNumber = (value) => {
  // Luhn algorithm
  const digits = value.replace(/\s/g, '')
  if (!/^\d{13,19}$/.test(digits)) return false
  
  let sum = 0
  let isEven = false
  
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i])
    if (isEven) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    isEven = !isEven
  }
  
  return sum % 10 === 0
}

const CardSchema = Yup.object().shape({
  cardNumber: Yup.string()
    .test('valid-card', 'Invalid card number', validateCardNumber)
    .required('Required'),
})
```

## Related

- **[Input](/docs/components/input)** - Main input documentation
- **[CVC Input](/docs/components/input-cvc)** - Card security code
- **[Expire Date Input](/docs/components/input-expire-date)** - Card expiry
