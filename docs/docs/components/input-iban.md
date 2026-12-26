---
title: IBAN Input
description: "IBAN Input is a React Native field for Turkish (TR) IBANs that adds spaces automatically as you type."
---

# IBAN Input

IBAN (International Bank Account Number) input with automatic formatting.

## Basic Usage

```tsx
<Input name='iban' type='iban' placeholder='TR00 0000 0000 0000 0000 0000 00' />
```

## With Label

```tsx
<Input name='iban' type='iban' label='IBAN' placeholder='Enter your IBAN' />
```

## Features

- Auto-formatting with spaces
- Country code validation
- Uppercase conversion

## Accessibility

The field is named by its `label`. The trailing button is named "Clear" / "Temizle" or "Scan QR
code" / "QR kodu tara"; an `accessibilityLabel` on `rightIcon` replaces both.

## Related

- **[Phone Input](/docs/components/input-phone)**
