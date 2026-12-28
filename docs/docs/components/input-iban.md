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
- Deleting a space deletes the digit in front of it; the `TR` cannot be deleted
- The caret stays where you type or delete, also in the middle of the number

The field does not validate the IBAN. Check its length and checksum in your app.

## Accessibility

The field is named by its `label`. While the field has digits, the trailing button clears it and is
named "Clear" / "Temizle". An empty field shows a QR icon. It is a button, named "Scan QR code" /
"QR kodu tara", only when you pass `rightIcon.onPress`; without it the icon is decoration. An
`accessibilityLabel` on `rightIcon` replaces both names.

## Related

- **[Phone Input](/docs/components/input-phone)**
