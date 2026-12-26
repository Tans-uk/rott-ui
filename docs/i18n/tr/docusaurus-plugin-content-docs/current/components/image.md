---
sidebar_position: 3
title: Image
description: "React Native Image: theme entegrasyonu, paketle gelen dört Rottweiler illüstrasyonu ve kendi görsellerinizle çalışır."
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

## Paketle Gelen Görseller {#bundled-images}

Rott UI, Rottweiler'ının dört illüstrasyonuyla gelir. [Boş config](/docs/theming/rott-config#empty-config) kullanmıyorsanız kayıtlıdırlar.

| Ad | Default olarak kullanıldığı yer |
|------|-------------|
| `rott-happy` | Hiçbiri; kendi ekranlarınız için, örneğin bir `ResultScreen` `state`'i |
| `rott-sad` | Hiçbiri; kendi ekranlarınız için |
| `rott-curious` | `SelectInput` ve `AlertDialog` default empty state'i |
| `rott-asleep` | `List` default empty state'i |

```tsx
<Image name="rott-happy" width={160} height={160} />
```

Pakette başka görsel yoktur. Kaldırılan bir görseli kullanan bir uygulamanız varsa [0.18.0 release notes](/docs/release-notes#0180) sayfasına bakın.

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
| `name` | `ImageTypes` | Theme'deki görsel adı; büyük/küçük harf ayırt edilmez. Development'ta kayıtlı görseli olmayan bir ad, ad başına bir kez `no image is registered under "<name>"` uyarısı loglar |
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
// src/assets/images/my-logo.png → name="my-logo"
<Image name="my-logo" width={100} height={100} />
```

Ayrıntılar için [rott.config.ts - Asset Auto-Discovery](/docs/theming/rott-config#asset-auto-discovery) bölümüne bakın.
