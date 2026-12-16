---
sidebar_position: 4
title: EmptyState
description: Görsel ya da tone renkli icon dairesi ve opsiyonel aksiyonlarla empty state ekranları
---

# EmptyState

EmptyState; bir görsel ya da tone renkli bir icon dairesi, başlık, açıklama ve opsiyonel aksiyonlardan oluşan boş ya da sonuç ekranı gösterir. Tam ekranlar için `full` layout'u, card ve liste içi kullanım için `size="inline"` kullanın.

## Temel Kullanım {#basic-usage}

```tsx
import { EmptyState } from '@tansuk/rott-ui';

<EmptyState
  name="rott-curious"
  title="No Results Found"
  description="Try adjusting your search criteria"
/>
```

`name`, kayıtlı bir görseldir: paketle gelen dört görselden (`rott-happy`, `rott-sad`, `rott-curious`, `rott-asleep`) biri ya da kendi görselleriniz ([Image](./image.md) sayfasına bakın). `EmptyState`'in default görseli yoktur; `List`, `SelectInput` ve `AlertDialog` kendi görsellerini verir. `width` ve `height` vermezseniz görsel 220 x 220 çizilir.

## Icon Dairesi {#icon-circle}

Görsel yerine bir tema tone'u ile renklendirilmiş daire göstermek için `icon` verin. Bir key, Rott-UI [Icon](./icon.md) bileşeniyle çizilir ve tone'un foreground rengiyle boyanır.

```tsx
<EmptyState
  icon="search"
  title="No Results"
  description="We couldn't find any matches for your search"
/>
```

`icon` bir fonksiyon da olabilir. Fonksiyon, tone'un foreground rengini ve glyph boyutunu alır; böylece herhangi bir icon seti aynı renge boyanabilir:

```tsx
import { MyIcon } from 'my-icon-library';

<EmptyState
  icon={({ color, size }) => <MyIcon name="inbox" color={color} size={size} />}
  title="Inbox is empty"
  description="New messages will show up here"
/>
```

Render fonksiyonu bir element döndüren sade bir fonksiyon olmalıdır; hook kullanan bir component olamaz.

Glyph boyutu `Math.round(iconSize * 0.4)` değeridir; yani varsayılan 72'lik daire 29'luk bir glyph alır.

`icon` ve `name` birlikte verilirse `icon` kazanır ve development'ta bir uyarı loglanır. `icon` verilmezse görsel eskisi gibi davranır.

## Tone'lar {#tones}

`tone` herhangi bir tema tone'unu kabul eder ve varsayılanı `primary`'dir. Daire tone'un soft arka planını, icon ise foreground rengini kullanır. Built-in tone'lar ve kendi tone'unuzu eklemek için [Badge](./badge.md#tones) ve [rott.config Tone'lar](/docs/theming/rott-config#tones) bölümüne bakın.

```tsx
<EmptyState icon="search" tone="neutral" title="Nothing here" />
<EmptyState icon="warning-circle" tone="danger" title="No Connection" />
<EmptyState icon="check-circle" tone="success" title="All caught up" />
```

Daire çapını `iconSize` ile değiştirin (varsayılan 72, `size="inline"` iken 56):

```tsx
<EmptyState icon="search" iconSize={96} title="No Results" />
```

## Aksiyonlar {#actions}

`action`, medium genişlikte ve ortalanmış label'lı bir Rott-UI [Button](./button.md) çizer; uzun label'lar kısaltılır. `secondaryAction`, hemen altında `button` rolüyle bir metin linki çizer. Aksiyonlar hem icon dairesiyle hem de görselle çalışır.

Empty state beyaz bir title ya da description gösteriyorsa (default olarak ya da `variant: 'white'` verdiğiniz için) link `secondary` (tan) olur, çünkü beyaz metin koyu bir yüzey demektir; aksi halde, örneğin `AlertDialog` gibi beyaz bir yüzeyde, `primary` (rust) olur. Rust, default koyu `Container` üzerinde yaklaşık 2.2:1 kontrasta sahiptir; tan 4.5:1'in üzerindedir. Rengi kendiniz seçmek için `secondaryAction` içinde `variant` verin; her zaman o kazanır.

```tsx
<EmptyState
  icon="bulleted-list"
  title="No Items Yet"
  description="Start by adding your first item"
  action={{
    text: 'Add Item',
    variant: 'primary',
    onPress: () => navigation.navigate('AddItem'),
  }}
  secondaryAction={{ text: 'Import from file', onPress: importItems }}
/>
```

```tsx
<EmptyState
  name="rott-sad"
  title="No Connection"
  description="Please check your internet connection"
  action={{ text: 'Retry', onPress: retry, testID: 'retry-button' }}
/>
```

## Boyutlar {#sizes}

`size` ortak anlamını korur: bir genişlik preset'i (`xs` ile `xxl` arası; `full` %100 genişlik). Ek değer `'inline'`, card ve listeler için kompakt layout'a geçer: daha küçük daire, daha küçük boşluklar ve dikey ortalama yok. Yazı boyutları aynı kalır, görsel ise kendi `width`/`height` değerini korur.

```tsx
<EmptyState
  size="inline"
  icon="bulleted-list"
  tone="neutral"
  title="No documents"
  description="Documents you add will be listed here"
  action={{ text: 'Add document', onPress: addDocument }}
/>
```

## Başlık ve Açıklama Renkleri {#title-and-description-colours}

Başlık ve açıklama varsayılan olarak beyazdır; bu, koyu ekranlara uygundur. Açık arka planlarda renklerini çağrı başına object formuyla değiştirin:

```tsx
<EmptyState
  icon="search"
  title={{ text: 'No Results', variant: 'grey-800' }}
  description={{ text: 'Try another search', variant: 'grey-200' }}
/>
```

`title` ya da `description` olarak verilen bir React element'i olduğu gibi render edilir.

## Props {#props}

| Prop | Tip | Varsayılan | Açıklama |
|------|------|---------|-------------|
| `name` | `ImageTypes` | - | Gösterilecek görsel. `icon` verilirse yok sayılır |
| `title` | `string \| { text, variant, fontSize, fontFamily, fontWeight, testID } \| ReactNode` | - | Başlık. Object formu label stilini belirler |
| `description` | `string \| { text, variant, fontSize, fontFamily, fontWeight, testID } \| ReactNode` | - | Açıklama. `title` ile aynı formlar |
| `imageProps` | `ImageProps` | - | Görsel için ek props |
| `width` | `number` | `220` | Görsel genişliği |
| `height` | `number` | `220` | Görsel yüksekliği |
| `backgroundColor` | `string` | - | Container arka plan rengi |
| `testID` | `string` | - | Container test tanımlayıcısı |
| `icon` | `IconKeys \| ({ color, size }) => ReactNode` | - | Icon key'i ya da render fonksiyonu. Görselin yerine tone renkli daire koyar |
| `tone` | `TThemeTone` | `'primary'` | Icon dairesinin tema tone'u |
| `iconSize` | `number` | `72` (`size="inline"` iken `56`) | Daire çapı |
| `size` | `Size \| 'inline'` | - | Genişlik preset'i ya da kompakt layout için `'inline'` |
| `action` | `{ text, onPress, variant?, testID? }` | - | Birincil buton |
| `secondaryAction` | `{ text, onPress, variant?, testID? }` | - | Birincil aksiyonun altında metin linki. `variant` rengini belirler; verilmezse link, beyaz title ya da description altında `secondary`, aksi halde `primary` olur |
