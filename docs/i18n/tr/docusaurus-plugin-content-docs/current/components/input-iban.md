---
title: IBAN Input
description: "IBAN Input, Türkiye (TR) IBAN'ını yazarken boşluklarla otomatik biçimlendiren bir React Native input'udur."
---

# IBAN Input

Otomatik biçimlendirmeli IBAN (Uluslararası Banka Hesap Numarası) input'u.

## Temel Kullanım {#basic-usage}

```tsx
<Input name='iban' type='iban' placeholder='TR00 0000 0000 0000 0000 0000 00' />
```

## Label ile {#with-label}

```tsx
<Input name='iban' type='iban' label='IBAN' placeholder='Enter your IBAN' />
```

## Özellikler {#features}

- Boşluklarla otomatik biçimlendirme
- Ülke kodu validation'ı
- Büyük harfe dönüştürme

## Erişilebilirlik {#accessibility}

Alan `label`'ı ile adlandırılır. Sondaki buton "Clear" / "Temizle" ya da "Scan QR code" / "QR kodu
tara" adını taşır; `rightIcon`'a verilen `accessibilityLabel` ikisinin de yerine geçer.

## İlgili Sayfalar {#related}

- **[Phone Input](/docs/components/input-phone)**
