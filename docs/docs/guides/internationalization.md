---
sidebar_position: 4
title: Internationalization
description: "Add multiple languages to a React Native app with React Intl in Rott UI: custom messages, formatting and pluralization."
---

# Internationalization

Rott UI includes built-in support for internationalization using React Intl.

## Setup

Rott UI automatically sets up React Intl through `RottProvider`.

### Set Language

```tsx
import { RottProvider } from '@tansuk/rott-ui';

<RottProvider
  config={{
    options: {
      language: { name: 'en-US' }, // or 'tr-TR'
    },
  }}
>
  <YourApp />
</RottProvider>
```

## Using Translations

### useTranslator Hook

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

`useTranslator` resolves keys through the nearest `IntlProvider`. If your app renders its
own `IntlProvider` inside `RottProvider`, the library's keys resolve against your messages
below it; include the library's messages in your provider, or call `formatMessage` there.

### Direct useIntl

```tsx
import { useIntl } from 'react-intl';

function MyComponent() {
  const intl = useIntl();

  return (
    <Label text={intl.formatMessage({ id: 'app.welcome' })} />
  );
}
```

## Screen Reader Keys

The library's names for screen readers are translation keys of their own. In the two amount keys,
`{label}` is the field's name.

| Key | `en-US` | `tr-TR` |
|------|------|------|
| `A11Y.SHOW_PASSWORD` | Show password | Şifreyi göster |
| `A11Y.HIDE_PASSWORD` | Hide password | Şifreyi gizle |
| `A11Y.CHOOSE_FROM_CONTACTS` | Choose from contacts | Rehberden seç |
| `A11Y.SCAN_QR` | Scan QR code | QR kodu tara |
| `A11Y.AMOUNT_WHOLE` | \{label}, whole part | \{label}, tam kısım |
| `A11Y.AMOUNT_DECIMAL` | \{label}, decimal part | \{label}, ondalık kısım |

## Phone Field Messages

The [phone field](/docs/components/input-phone#messages) shows these when it takes no number. They
are read from the library's own messages, like most of its texts.

| Key | `en-US` | `tr-TR` |
|------|------|------|
| `INPUT.PHONE.NOT_TURKISH` | This number is not a 10-digit Turkish number. | Bu numara 10 haneli bir Türkiye numarası değil. |
| `INPUT.PHONE.CONTACTS_UNAVAILABLE` | Contacts could not be opened. Type the number instead. | Rehber açılamadı. Numarayı elle yazın. |

## Adding Custom Messages

### Create Message Files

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

### Load Messages

Put your `IntlProvider` inside `RottProvider`. `RottProvider` renders an `IntlProvider` of its own, which hides any provider above it:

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

Content shown through `Modal`, `AlertDialog` and the other overlays renders above your `IntlProvider`. Translate the texts before you pass them, or wrap the content in your provider.

## Formatting

### Dates

```tsx
const intl = useIntl();

const formattedDate = intl.formatDate(new Date(), {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});
```

### Numbers

```tsx
const formattedNumber = intl.formatNumber(1234.56, {
  style: 'currency',
  currency: 'USD',
});
```

### Pluralization

```tsx
const message = intl.formatMessage(
  { id: 'items.count' },
  { count: items.length }
);
```

## Language Switcher

The language comes from the `RottProvider` config, so keep it in state above the provider:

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

## Best Practices

### Do's ✅

- Use message keys instead of hardcoded strings
- Organize messages by feature/screen
- Test all supported languages
- Handle pluralization properly
- Format dates and numbers correctly

### Don'ts ❌

- Don't concatenate translated strings
- Don't assume text length (design for expansion)
- Don't forget RTL support if needed
- Don't hardcode date/number formats

## Related

- [Configuration](/docs/getting-started/configuration)
- [useTranslator Hook](#usetranslator-hook)
