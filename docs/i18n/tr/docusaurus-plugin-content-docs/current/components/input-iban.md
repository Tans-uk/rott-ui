---
title: IBAN Input
description: "IBAN Input, Türkiye (TR) IBAN'ını yazarken boşluklarla otomatik biçimlendiren bir React Native input'udur."
---

# IBAN Input

Otomatik biçimlendirmeli Türkiye (TR) IBAN (Uluslararası Banka Hesap Numarası) input'u.

## Temel Kullanım {#basic-usage}

```tsx
<Input
  name='iban'
  type='iban'
  placeholder='TR00 0000 0000 0000 0000 0000 00'
  value={iban}
  onChangeText={setIban}
/>
```

`value` isteğe bağlıdır: verilmezse alan yazılanı kendisi tutar. Alanı kontrol etmek, örneğin
temizlemek için `value` verin.

## Label ile {#with-label}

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

## Özellikler {#features}

- Boşluklarla otomatik biçimlendirme (`TR00 0000 0000 0000 0000 0000 00`)
- Sabit `TR` ülke kodu ve ardından en fazla 24 rakam
- `onChangeText`, `TR` ile rakamları boşluksuz alır

Alan IBAN'ı doğrulamaz. Uzunluk ve checksum kontrolünü uygulamanızda yapın.

## Erişilebilirlik {#accessibility}

Alan `label`'ı ile adlandırılır. Sondaki buton "Clear" / "Temizle" ya da "Scan QR code" / "QR kodu
tara" adını taşır; `rightIcon`'a verilen `accessibilityLabel` ikisinin de yerine geçer.

## İlgili Sayfalar {#related}

- **[Phone Input](/docs/components/input-phone)**
