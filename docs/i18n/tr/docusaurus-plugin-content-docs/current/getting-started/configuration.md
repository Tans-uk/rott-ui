---
sidebar_position: 3
title: Configuration
description: "React Native uygulamanızda Rott UI'ı RottProvider ile ayarlayın: dil, özel theme, bildirimler ve cihaz algılama."
---

# Configuration

`RottProvider` component'ini kullanarak Rott UI'ı nasıl ayarlayacağınızı öğrenin.

## RottProvider {#rottprovider}

`RottProvider` component'i tüm uygulamanızı sarmalar ve theme config'i, cihaz algılama ve internationalization desteği sağlar.

## Temel Kurulum {#basic-setup}

```tsx title="App.tsx"
import React from 'react';
import { RottProvider } from '@tansuk/rott-ui';
import YourApp from './YourApp';

export default function App() {
  return (
    <RottProvider>
      <YourApp />
    </RottProvider>
  );
}
```

## Configuration Seçenekleri {#configuration-options}

### Dil {#language}

Uygulamanızın default dilini belirleyin:

```tsx
<RottProvider
  config={{
    options: {
      language: { name: 'en-US' }, // 'en-US' veya 'tr-TR'
    },
  }}
>
  <YourApp />
</RottProvider>
```

### Özel Theme {#custom-theme}

Özel bir theme config'i verin:

```tsx
import { RottProvider, defaultThemeConfig } from '@tansuk/rott-ui';

<RottProvider
  config={{
    ...defaultThemeConfig,
    colors: {
      ...defaultThemeConfig.colors,
      primary: '#FF0000',
      secondary: '#00FF00',
    },
  }}
>
  <YourApp />
</RottProvider>
```

`RottProvider`'a verdiğiniz `config` (`colors`, `icons`, `images`, `fontSizes`
vb.) aktif theme ile merge edilir. [`rott.config.ts`](/docs/theming/rott-config) de kullanıyorsanız
**birincil kaynak `rott.config.ts`'tir ve key çakışmalarında her zaman o kazanır** —
`RottProvider config` üzerinden gelen değerler onu tamamlar, ancak orada zaten tanımlı
olan key'leri override etmez. `colors`, `tones`, `fontFamilies`, `modal`, `layout` ve `referenceDevice` için
library default'una eşit bir `rott.config.ts` değeri tanımlı sayılmaz; bu yüzden provider'ın değeri onu
geçer; bkz. [RottProvider'dan Renkler](/docs/theming/colors#colours-from-rottprovider).

:::tip
**Stabil** bir `config` referansı verin — onu modül scope'unda tanımlayın ya da
`useMemo` ile memoize edin. Her render'da oluşturulan yeni bir inline obje (ör.
doğrudan JSX içinde yazılmış `config={{ ... }}`) theme'in her render'da yeniden
hesaplanmasına yol açar.
:::

### Bildirimler {#notifications}

`RottProvider` toast sistemini de kurar. Bir toast görünürken uygulama etkileşimli
kalır. Son toast kapanana kadar touch'ların yok sayılmasını istiyorsanız opt-in yapın:

```tsx
<RottProvider blockTouchesWhileNotificationVisible>
  <App />
</RottProvider>
```

API için [Notification](/docs/components/notification) sayfasına bakın.

## Tam Config {#complete-configuration}

```tsx
import React from 'react';
import { RottProvider, defaultThemeConfig } from '@tansuk/rott-ui';
import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './navigation/RootNavigator';

export default function App() {
  return (
    <RottProvider
      config={{
        ...defaultThemeConfig,
        options: {
          language: { name: 'en-US' },
        },
        colors: {
          ...defaultThemeConfig.colors,
          // Özel renkler ekleyin
          brandPrimary: '#123456',
          brandSecondary: '#654321',
        },
        goBack: () => {
          // Özel geri navigation handler'ı
          console.log('Go back pressed');
        },
      }}
    >
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </RottProvider>
  );
}
```

## Config Seçenekleri {#config-options}

| Seçenek | Tip | Default | Açıklama |
|--------|------|---------|-------------|
| `options.language` | `Language` | `{ name: 'en-US' }` | Uygulama dili: `'en-US'` ya da `'tr-TR'`. Başka bir ad `'en-US'`e düşer |
| `colors` | `Record<string, string>` | `defaultThemeConfig.colors` | Renk paleti |
| `images` | `Record<string, ImageSource>` | `defaultThemeConfig.images` | Görsel asset'leri; default'lar paketle gelen dört [görseldir](/docs/components/image#bundled-images) |
| `icons` | `Record<string, ImageSource>` | `defaultThemeConfig.icons` | İkon asset'leri |
| `fontSizes` | `Record<string, number>` | `defaultThemeConfig.fontSizes` | Font boyutları |
| `fontFamilies` | `Record<string, string>` | Public Sans, `display` için Bricolage Grotesque | [Kendi font'larınız](/docs/theming/typography#custom-fonts), [rol](/docs/theming/typography#font-roles) bazında (`light`, `regular`, `medium`, `semiBold`, `bold`, `extraBold`, `display`) |
| `referenceDevice` | `{ width, height }` | `390` × `844` | Değerlerinizin yazıldığı [ekran boyutu](/docs/theming/rott-config#reference-device) |
| `goBack` | `() => void` | - | Özel geri handler'ı |

## Cihaz Algılama {#device-detection}

Rott UI, `react-native-device-info` kullanarak cihaz özelliklerini otomatik olarak algılar:

- **hasNotch**: Cihazda notch olup olmadığını algılar (iPhone X ve sonrası)
- **hasDynamicIsland**: Cihazda Dynamic Island olup olmadığını algılar (iPhone 14 Pro ve sonrası)

Bu değerlere uygulamanızın her yerinden `useRottContext` hook'u ile erişebilirsiniz:

```tsx
import { useRottContext } from '@tansuk/rott-ui';

function MyComponent() {
  const { hasNotch, hasDynamicIsland, language } = useRottContext();
  
  return (
    <View>
      <Text>Has Notch: {hasNotch ? 'Yes' : 'No'}</Text>
      <Text>Has Dynamic Island: {hasDynamicIsland ? 'Yes' : 'No'}</Text>
      <Text>Language: {language.name}</Text>
    </View>
  );
}
```

## Sonraki Adımlar {#next-steps}

- **[Theming](/docs/theming/overview)** - Theming sistemini öğrenin
- **[rott.config.ts](/docs/theming/rott-config)** - Type-safe theme config'i
- **[Component'ler](/docs/components/overview)** - Tüm component'leri keşfedin
