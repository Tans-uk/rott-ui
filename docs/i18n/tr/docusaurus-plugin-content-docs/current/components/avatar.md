---
sidebar_position: 2
title: Avatar
description: "React Native Avatar: yuvarlak fotoğraf; fotoğraf yoksa baş harfler ya da ikon gösterir, renkleri tema tone'undan gelir."
---

# Avatar

Avatar, bir kişiyi gösteren yuvarlak ve yalnızca görüntüleme amaçlı bir görseldir. Fotoğraf varsa fotoğrafı, yalnızca isim varsa isminin baş harflerini, ikisi de yoksa bir ikon gösterir. Soft renkleri bir tema **tone**'undan gelir; böylece uygulamanızdaki tüm avatar'lar aynı renk çiftlerini kullanır, bkz. [`rott.config`](/docs/theming/rott-config#tones).

## Import {#import}

```tsx
import { Avatar } from '@tansuk/rott-ui';
```

## Temel Kullanım {#basic-usage}

```tsx
<Avatar source={{ uri: 'https://example.com/photo.jpg' }} name="Ayşe Demir" />
<Avatar name="Ayşe Nur Demir" />
<Avatar />
```

Hiçbir config olmadan avatar `md` boyutunu ve `primary` tone'unu kullanır.

## Fallback Sırası {#fallback-order}

Avatar neyi göstereceğini şu sırayla seçer:

1. `source`: fotoğraf.
2. `name`: isminin baş harfleri.
3. `icon`: placeholder ikon, varsayılan olarak `user`.

Fotoğraf yüklenemezse avatar baş harflere, isim yoksa ikona geri düşer. Başarısız olan fotoğraf, `uri` (veya `source`) gerçekten değişene kadar fallback'te kalır; bu yüzden her render'da yeniden oluşturulan satır içi bir `{ uri }` nesnesi aynı bozuk adresi tekrar denemez. Boş ya da yalnızca boşluktan oluşan bir `name` isim yok sayılır.

```tsx
<Avatar source={{ uri: 'https://example.com/photo.jpg' }} name="Ayşe Demir" />
<Avatar name="Ayşe Demir" />
<Avatar icon="user" />
```

## Baş Harfler {#initials}

Baş harfler, `name` içinde harf taşıyan ilk ve son kelimenin ilk harfleridir; emoji, rakam ve noktalama atlanır. Böyle tek kelimesi olan isim tek harf verir, harfsiz bir isim ikonu gösterir. Harfler, RottProvider dili kullanılarak büyük harfe çevrilir; bu yüzden Türkçe locale `i` ve `ı` harflerini doğru işler. Dil, `RottProvider`'a verilen `config.options.language`'dır (uygulamalar dili runtime'da bu şekilde değiştirir) ya da [`rott.config`](/docs/theming/rott-config) içindeki `options.language`'dır; ikisi de verilmişse `config` önceliklidir.

| `name` | Baş harfler |
|---|---|
| `Ayşe Nur Demir` | `AD` |
| `Ayşe Demir` | `AD` |
| `Ayşe` | `A` |

## Boyutlar {#sizes}

`size` bir preset ya da sayı alır. Sayı, design pixel cinsinden çaptır ve olduğu gibi kullanılır. Çap, kütüphanedeki diğer boyutlar gibi cihaza göre ölçeklenir.

| `size` | Çap |
|---|---|
| `xs` | 24 |
| `sm` | 32 |
| `md` (varsayılan) | 44 |
| `lg` | 64 |
| `xl` | 88 |
| `xxl` | 120 |
| `full` | 120 |

Baş harfler ve ikon, çapın %40'ı kadardır.

```tsx
<Avatar name="Ayşe Demir" size="xs" />
<Avatar name="Ayşe Demir" size="lg" />
<Avatar name="Ayşe Demir" size={72} />
```

## Tone'lar ve Renkler {#tones-and-colors}

`tone`, soft arka planı ve baş harflerin ya da ikonun rengini belirler. Her built-in tone ya da `rott.config` içindeki özel bir tone geçerlidir, örneğin `primary` veya `success`. Bilinmeyen bir tone `neutral` olarak render edilir ve geliştirme sırasında bir kez warning loglanır.

```tsx
<Avatar name="Ayşe Demir" tone="primary" />
<Avatar name="Ayşe Demir" tone="success" />
<Avatar icon="user" tone="danger" />
```

Ortak `backgroundColor` ve `color` prop'ları tone'a göre önceliklidir. İkisi de bir theme renk adı ya da renk değeri kabul eder.

```tsx
<Avatar name="Ayşe Demir" backgroundColor="grey-900" color="white" />
```

## Kenarlık {#border}

Avatar'da ring prop'u yoktur. Ortak `borderWidth` ve `borderColor` prop'larını kullanın; `borderColor` bir theme renk adı kabul eder. Beyaz ring, avatar'lar üst üste bindiğinde ya da renkli bir yüzeyde durduğunda işe yarar.

```tsx
<Avatar
  source={{ uri: 'https://example.com/photo.jpg' }}
  size="lg"
  borderWidth={2}
  borderColor="white"
/>
<Avatar name="Ayşe Demir" borderWidth={1} borderColor="grey-200" />
```

## Props {#props}

| Prop | Tip | Varsayılan | Açıklama |
|------|-----|------------|----------|
| `source` | `ImageSourcePropType` | - | Fotoğraf. Başarısız olursa baş harfler ya da ikon gösterilir; yeni bir source tekrar denenir |
| `name` | `string` | - | Kişinin adı; fotoğraf yoksa baş harfleri gösterilir |
| `size` | `Size \| number` | `'md'` | Preset veya design pixel cinsinden çap |
| `tone` | `TThemeTone` | `'primary'` | Built-in tone ya da `rott.config` içindeki özel tone |
| `icon` | `IconKeys` | `'user'` | Fotoğraf ve isim yokken placeholder ikon |
| `testID` | `string` | - | Test tanımlayıcısı |
| `accessibilityLabel` | `string` | `name` | Erişilebilir ad; `name` varsayılanı yalnızca name boş değilse uygulanır |

Spacing, border, `backgroundColor`, `color` ve diğer layout [ortak prop'ları](/docs/components/item) avatar'a uygulanır; `backgroundColor` ve `color` tone'a göre önceliklidir. Boyut yalnızca `size` ile verilir: `width`, `height` ve `borderRadius` değerlerini avatar kendisi belirler. Typography prop'ları (`fontSize`, `fontFamily`, `variant`) etkisizdir, baş harfler çapa göre boyutlandırılır. Avatar yalnızca görüntüleme amaçlıdır, `onPress` yoktur.

## Erişilebilirlik {#accessibility}

Avatar'da `accessible` ve `accessibilityRole="image"` vardır. Erişilebilir adı, ayarlıysa `accessibilityLabel`, değilse `name`'dir; ikisi de yoksa avatar'ın erişilebilir adı olmaz. İçindeki placeholder ikon screen reader'lardan gizlenir. Baş harfler sistem yazı boyutunu dikkate almaz, çapa göre boyutlanır.
