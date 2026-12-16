---
title: Checkbox Input
description: Checkbox input component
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

## Related

- **[Toggle](/docs/components/toggle)**
