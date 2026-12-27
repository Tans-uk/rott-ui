---
title: IBAN Input
description: "IBAN Input is a React Native field for Turkish (TR) IBANs that adds spaces automatically as you type."
---

# IBAN Input

Turkish (TR) IBAN (International Bank Account Number) input with automatic formatting.

## Basic Usage

```tsx
<Input
  name='iban'
  type='iban'
  placeholder='TR00 0000 0000 0000 0000 0000 00'
  value={iban}
  onChangeText={setIban}
/>
```

`value` is optional: without it, the field keeps what is typed. Pass it to control the field, for
example to clear it.

## With Label

```tsx
<Input
  name='iban'
  type='iban'
  label='IBAN'
  placeholder='Enter your IBAN'
  value={iban}
  onChangeText={setIban}
/>
```

## Features

- Auto-formatting with spaces (`TR00 0000 0000 0000 0000 0000 00`)
- Fixed `TR` country code, followed by up to 24 digits
- `onChangeText` receives `TR` and the digits, without spaces

The field does not validate the IBAN. Check its length and checksum in your app.

## Accessibility

The field is named by its `label`. The trailing button is named "Clear" / "Temizle" or "Scan QR
code" / "QR kodu tara"; an `accessibilityLabel` on `rightIcon` replaces both.

## Related

- **[Phone Input](/docs/components/input-phone)**
