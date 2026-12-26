---
title: Checkbox Input
description: "Checkbox Input is a React Native checkbox for boolean values, with an optional description that also toggles it."
---

# Checkbox Input

Checkbox for boolean values.

## Basic Usage

```tsx
<Input name='agree' type='checkbox' checked={agreed} onCheckChange={setAgreed} />
```

## With Label

```tsx
<Input
  name='terms'
  type='checkbox'
  description='I agree to terms'
  checked={agreed}
  onCheckChange={setAgreed}
/>
```

## Props

| Prop | Type | Description |
|------|------|-------------|
| `checked` | `boolean` | Checked state; the parent owns it |
| `onCheckChange` | `(checked: boolean) => void` | Called with the new value on press |
| `description` | `ReactNode` | Text or element next to the box; pressing it toggles too |
| `disabled` | `boolean` | Presses do nothing |

## Accessibility

The field is one element for screen readers, so give it a `description` or an `accessibilityLabel`;
without either, a `[rott-ui] Input:` warning is logged in development. A pressable icon with an
`accessibilityLabel` is offered as an accessibility action of the field, unless it is disabled.

## Related

- **[Toggle](/docs/components/toggle)**
