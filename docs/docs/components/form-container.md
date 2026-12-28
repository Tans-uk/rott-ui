---
sidebar_position: 2
title: FormContainer
description: "FormContainer wraps React Native form sections in a styled container with light or dark themes and error state styling."
---

# FormContainer

FormContainer provides a styled wrapper for form sections with theme support and error states.

## Features

- 🎨 Light/dark themes
- ❌ Error state styling
- 📏 Customizable spacing
- 🎯 No padding option

## Basic Usage

```tsx
import { FormContainer } from '@tansuk/rott-ui';

<FormContainer>
  <Input name="email" type="email" />
  <Input name="password" type="password" />
</FormContainer>
```

## With Theme

```tsx
<FormContainer theme="dark">
  <Input name="email" type="email" theme="dark" />
  <Input name="password" type="password" theme="dark" />
</FormContainer>
```

## Error State

```tsx
<FormContainer hasError>
  <Input name="email" type="email" errorMessage="Invalid email" touched onBlur={validateEmail} />
</FormContainer>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `ReactNode` | - | Form content |
| `hasError` | `boolean` | `false` | Error state |
| `theme` | `'light' \| 'dark'` | `'light'` | Theme |
| `marginBottom` | `number` | - | Bottom margin |
| `marginTop` | `number` | - | Top margin |
| `noPadding` | `boolean` | `false` | Remove padding |

## Examples

### Login Form

```tsx
<FormContainer theme="light">
  <Input 
    name="email" 
    type="email" 
    label="Email"
    marginBottom={16}
  />
  <Input 
    name="password" 
    type="password" 
    label="Password"
    marginBottom={24}
  />
  <Button variant="primary" size="full">
    Sign In
  </Button>
</FormContainer>
```

### Payment Form

```tsx
<FormContainer hasError={hasErrors}>
  <Input
    name="cardNumber"
    type="creditCard"
    label="Card Number"
    value={cardNumber}
    onChangeText={setCardNumber}
  />
  <Item row gap={16}>
    <Item flex={1}>
      <Input
        name="expiry"
        type="expireDate"
        label="Expiry"
        value={expiry}
        onChangeText={setExpiry}
      />
    </Item>
    <Item flex={1}>
      <Input name="cvc" type="cvc" label="CVC" value={cvc} onChangeText={setCvc} />
    </Item>
  </Item>
  <Button variant="primary" size="full" marginTop={24}>
    Pay Now
  </Button>
</FormContainer>
```
