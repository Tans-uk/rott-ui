---
title: PIN Input
description: PIN input component'i
---

# PIN Input

Güvenli girişli PIN input'u. Tek kullanımlık doğrulama kodları için [OTP Input](/docs/components/input-otp) sayfasına bakın.

## Temel Kullanım {#basic-usage}

```tsx
<Input name='pin' type='pinPassword' maxLength={6} placeholder='Enter PIN' />
```

## OTP kodları {#otp-codes}

SMS doğrulama kodları için her karakter başına bir hücre gösteren ve autofill destekleyen `type='otp'` kullanın. Bkz. [OTP Input](/docs/components/input-otp) sayfası.

## Özellikler {#features}

- Güvenli metin girişi
- Sayısal klavye
- Sabit uzunluk

## İlgili Sayfalar {#related}

- **[OTP Input](/docs/components/input-otp)**
- **[Password Input](/docs/components/input-password)**
