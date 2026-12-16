---
sidebar_position: 3
title: Image
description: Görsel gösterme component'i
---

# Image

Görselleri theme entegrasyonuyla göstermek için kullanılan Image component'i.

## Temel Kullanım {#basic-usage}

```tsx
import { Image } from '@tansuk/rott-ui';

<Image 
  name="company-logo"
  width={100}
  height={100}
/>
```

`company-logo` size ait bir görseldir, bkz. [Özel Görseller](#custom-images-auto-discovery).

## Source ile {#with-source}

```tsx
<Image 
  source={require('./assets/photo.png')}
  width={200}
  height={200}
  resizeMode="cover"
/>
```

## Props {#props}

| Prop | Tip | Açıklama |
|------|------|-------------|
| `name` | `ImageTypes` | Theme'deki görsel adı |
| `source` | `ImageSourcePropType` | Bir `require()` sonucu, bir `{ uri }` objesi ya da source dizisi; `name`'i override eder. Kendi `cache` değeri olmayan bir http(s) `{ uri }` source'u `cache: 'reload'` ile yüklenir |
| `width` | `number` | Görsel genişliği |
| `height` | `number` | Görsel yüksekliği |
| `resizeMode` | `'cover' \| 'contain' \| 'stretch'` | Yeniden boyutlandırma modu |

Bunlara ek olarak tüm React Native Image prop'ları desteklenir.

## Örnekler {#examples}

### Logo {#logo}

```tsx
<Image name="company-logo" width={120} height={40} />
```

### Avatar {#avatar}

```tsx
<Image 
  source={{ uri: user.avatarUrl }}
  width={64}
  height={64}
  borderRadius={32}
/>
```

### Ürün Görseli {#product-image}

```tsx
<Image 
  source={{ uri: product.imageUrl }}
  style={{ width: '100%' }}
  height={200}
  resizeMode="cover"
  borderRadius={12}
/>
```

### Özel Görseller (Auto-Discovery) {#custom-images-auto-discovery}

Metro config'inizde `withRottAssets` kullanıldığında, `src/assets/images/` içindeki görseller dosya adlarıyla (uzantı olmadan) otomatik olarak kullanılabilir hâle gelir:

```tsx
// src/assets/images/cindoruk.png → name="cindoruk"
<Image name="cindoruk" width={100} height={100} />
```

Ayrıntılar için [rott.config.ts - Asset Auto-Discovery](/docs/theming/rott-config#asset-auto-discovery) bölümüne bakın.
