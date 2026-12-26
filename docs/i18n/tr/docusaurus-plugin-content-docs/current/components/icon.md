---
sidebar_position: 2
title: Icon
description: "Icon, React Native'de 100+ built-in SVG ikonu özel boyut, theme renk variant'ları ve stroke/fill modlarıyla render eder."
---

# Icon

Icon component'i; özel renk, boyut ve stroke/fill modu desteğiyle 100+ built-in SVG ikona erişim sağlar.

:::info Ön Koşullar
Icon component'i SVG dosyalarını React component'leri olarak render eder. Bunun için `react-native-svg` ve `react-native-svg-transformer` kurulu olmalı, Metro config'iniz de SVG kurulumunu içermelidir. İkonlar render edilmiyorsa [Kurulum - SVG İkon Desteği](/docs/getting-started/installation#configure-svg-icon-support) bölümüne bakın.
:::

## Özellikler {#features}

- 🎨 100+ built-in ikon
- 📏 Özelleştirilebilir boyut
- 🖌️ Stroke ve fill modları
- 🎯 Theme renk variant'ları
- 🔧 Stroke kalınlığı kontrolü

## Temel Kullanım {#basic-usage}

```tsx
import {Icon} from '@tansuk/rott-ui'

;<Icon name='burgermenu' width={24} height={24} />
```

## İkon Boyutları {#icon-sizes}

```tsx
<Icon name="star" width={16} height={16} />
<Icon name="star" width={24} height={24} />
<Icon name="star" width={32} height={32} />
<Icon name="star" width={48} height={48} />
```

## Renk Variant'ları {#color-variants}

```tsx
<Icon name="star" width={24} height={24} variant="primary" />
<Icon name="star" width={24} height={24} variant="danger" />
<Icon name="star" width={24} height={24} variant="success" />
```

## Stroke ve Fill {#stroke-vs-fill}

```tsx
{
  /* Stroke modu (dış çizgi) */
}
;<Icon name='star' width={24} height={24} mode='stroke' />

{
  /* Fill modu (dolu) */
}
;<Icon name='star' width={24} height={24} mode='fill' />
```

## Mevcut İkonlar {#available-icons}

İkon adları küçük harfli ve tirelidir, büyük/küçük harfe duyarlıdır: bilinmeyen bir ad hiçbir şey render etmez.

### Arayüz İkonları {#interface-icons}

- `burgermenu`, `menu-dot`, `remove`, `remove-big`, `plus`, `minus`
- `arrow-left`, `arrow-right`, `chevron-left`, `chevron-right`
- `tick`, `check-circle`, `remove-circle`, `warning-circle`, `information-circle`
- `search`, `filter`, `settings`
- `user`, `notification`, `mail`
- `star`, `star-fill`, `eye`, `eye-disable`
- `lock`, `location`, `calendar`
- `camera`, `gallery`, `qr`
- Ve daha fazlası; `name` TypeScript'te otomatik tamamlanır

Önceki bir uygulamanın logolarına ait ikonlar kaldırıldı. Genel olanların yerine mevcut ikonları kullanın: `near-map` yerine `location-map`, `near-bulleted-list` yerine `bulleted-list`. Bkz. [0.18.0 release notes](/docs/release-notes#0180).

### Para Birimi İkonları {#currency-icons}

- `money-add`, `money-remove`, `money-transfer`
- `credit-card`, `menu-wallet`
- `tl`, `usd`, `euro`, `gbp`

## Props {#props}

| Prop          | Tip                  | Default      | Açıklama          |
| ------------- | -------------------- | ------------ | ----------------- |
| `name`        | `IconKeys`           | **Zorunlu**  | İkon adı          |
| `width`       | `number`             | `16`         | İkon genişliği    |
| `height`      | `number`             | `16`         | İkon yüksekliği   |
| `variant`     | `Variant`            | `'white'`    | Renk variant'ı    |
| `mode`        | `'stroke' \| 'fill'` | `'fill'`     | Render modu       |
| `strokeWidth` | `number`             | `'fill'` için `0`, `'stroke'` için `1` | Stroke kalınlığı  |

## Örnekler {#examples}

### Navigation {#navigation}

```tsx
<Icon name="arrow-left" width={24} height={24} />
<Icon name="burgermenu" width={24} height={24} />
<Icon name="remove-big" width={24} height={24} />
```

### Aksiyonlar {#actions}

```tsx
<Icon name="plus" width={20} height={20} variant="primary" />
<Icon name="remove" width={20} height={20} variant="danger" />
<Icon name="tick" width={20} height={20} variant="success" />
```

### Butonlarda {#in-buttons}

```tsx
<Button variant='primary' leftIcon={{name: 'plus', width: 20, height: 20}}>
  Add Item
</Button>
```

### Header'larda {#in-headers}

```tsx
<Header
  title='Settings'
  leftIcon={{name: 'arrow-left', onPress: () => navigation.goBack(), accessibilityLabel: 'Back'}}
  rightIcon={{name: 'search', onPress: () => {}, accessibilityLabel: 'Search'}}
/>
```

### Özel İkonlar (Auto-Discovery) {#custom-icons-auto-discovery}

Metro config'inizde `withRottAssets` kullanıldığında, `src/assets/icons/svg/` içindeki SVG dosyaları dosya adlarıyla (uzantı olmadan) otomatik olarak kullanılabilir hâle gelir:

```tsx
// src/assets/icons/svg/my-logo.svg → name="my-logo"
<Icon name="my-logo" width={48} height={48} />
```

Ayrıntılar için [rott.config.ts - Asset Auto-Discovery](/docs/theming/rott-config#asset-auto-discovery) bölümüne bakın.
