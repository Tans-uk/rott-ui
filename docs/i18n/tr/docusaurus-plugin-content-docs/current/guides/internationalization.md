---
sidebar_position: 4
title: Internationalization
description: "Rott UI'ın React Intl desteğiyle React Native uygulamanıza çoklu dil ekleyin: özel mesajlar, biçimlendirme, pluralization."
---

# Internationalization

Rott UI, React Intl tabanlı built-in internationalization desteğiyle gelir.

## Kurulum {#setup}

Rott UI, React Intl kurulumunu `RottProvider` üzerinden otomatik olarak yapar.

### Dili Ayarlama {#set-language}

```tsx
import { RottProvider } from '@tansuk/rott-ui';

<RottProvider
  config={{
    options: {
      language: { name: 'en-US' }, // veya 'tr-TR'
    },
  }}
>
  <YourApp />
</RottProvider>
```

## Çevirileri Kullanma {#using-translations}

### useTranslator Hook'u {#usetranslator-hook}

```tsx
import { Button, Label, useTranslator } from '@tansuk/rott-ui';

function MyComponent() {
  const { translator } = useTranslator();

  return (
    <>
      <Label text={translator('COMMON.OK')} />
      <Button>{translator('COMMON.CLEAR')}</Button>
    </>
  );
}
```

`useTranslator` key'leri en yakın `IntlProvider` üzerinden çözümler. Uygulamanız
`RottProvider`'ın içinde kendi `IntlProvider`'ını render ediyorsa, kütüphanenin key'leri
onun altında sizin mesajlarınıza karşı çözümlenir; kütüphanenin mesajlarını kendi
provider'ınıza dahil edin ya da orada `formatMessage` çağırın.

### Doğrudan useIntl {#direct-useintl}

```tsx
import { useIntl } from 'react-intl';

function MyComponent() {
  const intl = useIntl();

  return (
    <Label text={intl.formatMessage({ id: 'app.welcome' })} />
  );
}
```

## Ekran Okuyucu Key'leri {#screen-reader-keys}

Kütüphanenin ekran okuyucular için verdiği adların kendi translation key'leri vardır. İki amount
key'inde `{label}` alanın adıdır.

| Key | `en-US` | `tr-TR` |
|------|------|------|
| `A11Y.SHOW_PASSWORD` | Show password | Şifreyi göster |
| `A11Y.HIDE_PASSWORD` | Hide password | Şifreyi gizle |
| `A11Y.CHOOSE_FROM_CONTACTS` | Choose from contacts | Rehberden seç |
| `A11Y.SCAN_QR` | Scan QR code | QR kodu tara |
| `A11Y.AMOUNT_WHOLE` | \{label}, whole part | \{label}, tam kısım |
| `A11Y.AMOUNT_DECIMAL` | \{label}, decimal part | \{label}, ondalık kısım |

## Telefon Alanı Mesajları {#phone-field-messages}

[Telefon alanı](/docs/components/input-phone#messages) bir numarayı almadığında bunları gösterir.
Metinlerin çoğu gibi bunlar da kütüphanenin kendi mesajlarından okunur.

| Key | `en-US` | `tr-TR` |
|------|------|------|
| `INPUT.PHONE.NOT_TURKISH` | This number is not a 10-digit Turkish number. | Bu numara 10 haneli bir Türkiye numarası değil. |
| `INPUT.PHONE.CONTACTS_UNAVAILABLE` | Contacts could not be opened. Type the number instead. | Rehber açılamadı. Numarayı elle yazın. |

## Özel Mesajlar Ekleme {#adding-custom-messages}

### Mesaj Dosyalarını Oluşturma {#create-message-files}

```json title="i18n/en-US.json"
{
  "app.welcome": "Welcome",
  "app.login": "Sign In",
  "app.logout": "Sign Out",
  "form.email": "Email Address",
  "form.password": "Password",
  "error.required": "This field is required",
  "error.invalid_email": "Invalid email address"
}
```

```json title="i18n/tr-TR.json"
{
  "app.welcome": "Hoş Geldiniz",
  "app.login": "Giriş Yap",
  "app.logout": "Çıkış Yap",
  "form.email": "E-posta Adresi",
  "form.password": "Şifre",
  "error.required": "Bu alan zorunludur",
  "error.invalid_email": "Geçersiz e-posta adresi"
}
```

### Mesajları Yükleme {#load-messages}

`IntlProvider`'ınızı `RottProvider`'ın içine koyun. `RottProvider` kendi `IntlProvider`'ını render eder; bu da üstündeki provider'ları gizler:

```tsx
import { useState } from 'react';
import { IntlProvider } from 'react-intl';
import { RottProvider, languageMessages } from '@tansuk/rott-ui';
import enMessages from './i18n/en-US.json';
import trMessages from './i18n/tr-TR.json';

const messages = {
  'en-US': { ...languageMessages['en-US'], ...enMessages },
  'tr-TR': { ...languageMessages['tr-TR'], ...trMessages },
};

function App() {
  const [locale, setLocale] = useState<keyof typeof messages>('en-US');

  return (
    <RottProvider config={{ options: { language: { name: locale } } }}>
      <IntlProvider locale={locale} messages={messages[locale]}>
        <YourApp />
      </IntlProvider>
    </RottProvider>
  );
}
```

`Modal`, `AlertDialog` ve diğer overlay'lerle gösterilen içerik, sizin `IntlProvider`'ınızın üstünde render edilir. Metinleri vermeden önce çevirin ya da içeriği kendi provider'ınızla sarın.

## Biçimlendirme {#formatting}

### Tarihler {#dates}

```tsx
const intl = useIntl();

const formattedDate = intl.formatDate(new Date(), {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});
```

### Sayılar {#numbers}

```tsx
const formattedNumber = intl.formatNumber(1234.56, {
  style: 'currency',
  currency: 'USD',
});
```

### Pluralization {#pluralization}

```tsx
const message = intl.formatMessage(
  { id: 'items.count' },
  { count: items.length }
);
```

## Dil Değiştirici {#language-switcher}

Dil, `RottProvider` config'inden gelir; bu yüzden onu provider'ın üstünde state'te tutun:

```tsx
import { useMemo, useState } from 'react';
import { Button, Item, RottProvider, useRottContext } from '@tansuk/rott-ui';

function App() {
  const [languageName, setLanguageName] = useState('en-US');
  const config = useMemo(
    () => ({ options: { language: { name: languageName } } }),
    [languageName]
  );

  return (
    <RottProvider config={config}>
      <LanguageSwitcher onChange={setLanguageName} />
    </RottProvider>
  );
}

function LanguageSwitcher({ onChange }) {
  const { language } = useRottContext();

  return (
    <Item row>
      <Button
        variant={language.name === 'en-US' ? 'primary' : 'secondary-outline'}
        onPress={() => onChange('en-US')}
      >
        English
      </Button>
      <Button
        variant={language.name === 'tr-TR' ? 'primary' : 'secondary-outline'}
        marginLeft={8}
        onPress={() => onChange('tr-TR')}
      >
        Türkçe
      </Button>
    </Item>
  );
}
```

## En İyi Uygulamalar {#best-practices}

### Yapılması Gerekenler ✅ {#dos-}

- Hardcoded string'ler yerine mesaj key'leri kullanın
- Mesajları özelliğe/ekrana göre düzenleyin
- Desteklenen tüm dilleri test edin
- Pluralization'ı doğru şekilde ele alın
- Tarihleri ve sayıları doğru biçimlendirin

### Yapılmaması Gerekenler ❌ {#donts-}

- Çevrilmiş string'leri birleştirmeyin
- Metin uzunluğu hakkında varsayımda bulunmayın (metnin uzayabileceğini hesaba katarak tasarlayın)
- Gerekiyorsa RTL desteğini unutmayın
- Tarih/sayı formatlarını hardcode etmeyin

## İlgili Sayfalar {#related}

- [Configuration](/docs/getting-started/configuration)
- [useTranslator Hook'u](#usetranslator-hook)
