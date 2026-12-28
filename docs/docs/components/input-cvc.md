---
title: CVC Input
description: "CVC Input is a React Native field for the card security code (CVV/CVC), with a help dialog that explains the code."
---

# CVC Input

Card security code (CVV/CVC) input.

## Basic Usage

```tsx
<Input name='cvc' type='cvc' placeholder='123' maxLength={3} />
```

## With Label

```tsx
<Input name='cvc' type='cvc' label='CVC' placeholder='123' />
```

## Help Text

A CVC input shows the help text "(PASSWORD ON THE BACK OF THE CARD)" with a question-mark help icon
(`circle-help`); tapping either opens a dialog that explains the code. With a `label`, they sit in
the label row after the label. When the whole text does not fit there, for example in a narrow field
beside an expiry date or after a long label, only the icon shows, at the end of the row. A label too
long for the row wraps, so the icon always keeps its place. Without a `label`, only the icon shows,
beside the digits; the same goes for `CVCInput` used on its own. The text never covers the field.

The info control is a button for screen readers, named by the CVC info title ("CVC - Card
Verification Code"), and its touch target is 44 points tall; it reaches no higher than the input's
top spacing (`label.marginTop`), and where it overlaps the field the field takes the touch. It adds
no height to the label row, so a CVC field lines up with a field beside it.

## Props

- Up to 3 digits by default; pass `maxLength={4}` for 4-digit codes such as American Express.
  `onChangeText` receives digits only
- Numeric keyboard
- Digits are shown as typed; pass `secureTextEntry` to mask them

## Related

- **[Credit Card Input](/docs/components/input-credit-card)**
- **[Expire Date Input](/docs/components/input-expire-date)**
