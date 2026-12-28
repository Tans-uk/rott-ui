---
title: Expire Date Input
description: "Expire Date Input, MM/YY biçimlendirmesi ve sayısal klavye sunan React Native kart son kullanma tarihi input'udur."
---

# Expire Date Input

MM/YY biçimlendirmeli kredi kartı son kullanma tarihi input'u.

## Temel Kullanım {#basic-usage}

```tsx
<Input
  name='expiry'
  type='expireDate'
  placeholder='MM/YY'
  value={expiry}
  onChangeText={setExpiry}
/>
```

`value` isteğe bağlıdır: verilmezse alan yazılanı kendisi tutar. Alanı kontrol etmek, örneğin
temizlemek için `value` verin.
`onChangeText` rakamları slash olmadan, `MMYY` olarak alır.

## Label ile {#with-label}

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

## Props {#props}

- MM/YY formatı
- Otomatik biçimlendirme
- Sayısal klavye
- Slash'i silmek önündeki rakamı siler. 12'den büyük bir ay 12 olur; bu yüzden `12/3` içindeki
  slash'i silmek önce `13`, sonra `12` verir
- İmleç yazdığınız ya da sildiğiniz yerde kalır

## İlgili Sayfalar {#related}

- **[Credit Card Input](/docs/components/input-credit-card)**
- **[CVC Input](/docs/components/input-cvc)**
