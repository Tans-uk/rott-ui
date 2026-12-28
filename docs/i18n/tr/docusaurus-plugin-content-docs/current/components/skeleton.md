---
sidebar_position: 5
title: Skeleton
description: "Skeleton, içerik yüklenirken shimmer animasyonlu React Native placeholder'ları gösterir; boyut ve radius ayarlanabilir."
---

# Skeleton

Skeleton, içerik getirilirken animasyonlu yükleme placeholder'ları gösterir.

## Özellikler {#features}

- ✨ Shimmer animasyonu
- 📏 Özelleştirilebilir boyutlar
- 🎯 Border radius kontrolü
- 🔒 İsteğe bağlı olarak animasyonu kapatma

## Temel Kullanım {#basic-usage}

```tsx
import { Skeleton } from '@tansuk/rott-ui';

<Skeleton show={isLoading} width={200} height={20} />
```

## Özel Boyutlar {#custom-dimensions}

```tsx
<Skeleton show={true} width={300} height={100} radius={12} />
```

## Animasyonsuz {#no-animation}

```tsx
<Skeleton show={true} width={200} height={20} noAnimation />
```

Telefon daha az hareket istediğinde de (iOS'ta Hareketi Azalt, Android'de Animasyonları kaldır)
skeleton durağandır; gösterilirken bu ayar açılırsa durur.

## Test {#testing}

Parıltı `react-native-svg` ile çizilir. Jest setup'ınız bu paketi elle mock'luyorsa mock'ta `Svg`'nin
yanında `Defs`, `LinearGradient`, `Rect` ve `Stop` da olmalıdır.

## Props {#props}

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `show` | `boolean` | **Zorunlu** | Skeleton'ı gösterir |
| `width` | `number` | **Zorunlu** | Genişlik |
| `height` | `number` | **Zorunlu** | Yükseklik |
| `radius` | `number` | `4` | Border radius |
| `noAnimation` | `boolean` | `false` | Animasyonu kapatır |

`width` ve `height` sayıdır; yüzde değerleri desteklenmez. Skeleton margin prop'u almaz; aralık için parent `Item`'da `gap` kullanın.

## Örnekler {#examples}

### Yükleme Kartı {#loading-card}

```tsx
function LoadingCard() {
  return (
    <Item paddingHorizontal={16} paddingVertical={16} gap={8} backgroundColor="white" borderRadius={12}>
      <Skeleton show={true} width={326} height={200} radius={8} />
      <Skeleton show={true} width={260} height={20} />
      <Skeleton show={true} width={196} height={16} />
    </Item>
  );
}
```

### Yükleme Listesi {#loading-list}

```tsx
function LoadingList() {
  return (
    <>
      {[1, 2, 3, 4, 5].map((i) => (
        <Item key={i} row gap={12} paddingVertical={12} paddingHorizontal={16}>
          <Skeleton show={true} width={48} height={48} radius={24} />
          <Item flex={1} gap={8}>
            <Skeleton show={true} width={210} height={16} />
            <Skeleton show={true} width={150} height={14} />
          </Item>
        </Item>
      ))}
    </>
  );
}
```

### Item Component'i ile {#with-item-component}

```tsx
<Item skeletonShow={isLoading} skeletonStyle={{ width: 200, height: 100 }}>
  <Label text="Actual Content" />
</Item>
```
