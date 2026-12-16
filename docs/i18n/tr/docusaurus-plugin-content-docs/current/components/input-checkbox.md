---
title: Checkbox Input
description: Checkbox input component'i
---

# Checkbox Input

Boolean değerler için checkbox.

## Temel Kullanım {#basic-usage}

```tsx
<Input name='agree' type='checkbox' checked={agreed} onCheckChange={setAgreed} />
```

## Label ile {#with-label}

```tsx
<Input
  name='terms'
  type='checkbox'
  description='I agree to terms'
  checked={agreed}
  onCheckChange={setAgreed}
/>
```

## Props {#props}

| Prop | Tip | Açıklama |
|------|------|-------------|
| `checked` | `boolean` | İşaretli state'i; parent yönetir |
| `onCheckChange` | `(checked: boolean) => void` | Basıldığında yeni değerle çağrılır |
| `description` | `ReactNode` | Kutunun yanındaki metin ya da element; ona basmak da değeri değiştirir |
| `disabled` | `boolean` | Basışlar bir şey yapmaz |

## İlgili Sayfalar {#related}

- **[Toggle](/docs/components/toggle)**
