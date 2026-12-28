---
title: Expire Date Input
description: "Expire Date Input is a React Native field for a card expiry date, with MM/YY auto-formatting and a numeric keyboard."
---

# Expire Date Input

Credit card expiration date input with MM/YY formatting.

## Basic Usage

```tsx
<Input
  name='expiry'
  type='expireDate'
  placeholder='MM/YY'
  value={expiry}
  onChangeText={setExpiry}
/>
```

`value` is optional: without it, the field keeps what is typed. Pass it to control the field, for
example to clear it. `onChangeText` receives the digits as `MMYY`, without the slash.

## With Label

```tsx
<Input
  name='expiry'
  type='expireDate'
  label='Expiry Date'
  placeholder='12/25'
  value={expiry}
  onChangeText={setExpiry}
/>
```

## Props

- MM/YY format
- Auto-formatting
- Numeric keyboard
- Deleting the slash deletes the digit in front of it. A month above 12 becomes 12, so deleting the
  slash of `12/3` gives `13` and then `12`
- The caret stays where you type or delete

## Related

- **[Credit Card Input](/docs/components/input-credit-card)**
- **[CVC Input](/docs/components/input-cvc)**
