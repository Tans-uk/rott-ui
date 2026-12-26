---
sidebar_position: 1
title: Separator
description: "Separator, React Native'de içerik bölümleri arasına rengi, boyutu ve opaklığı ayarlanabilen yatay ya da dikey çizgi çizer."
---

# Separator

Separator, içerik bölümleri arasında görsel ayırıcılar oluşturur.

## Özellikler {#features}

- 📏 Yatay ve dikey
- 🎨 Özelleştirilebilir renk
- 📐 Ayarlanabilir boyutlar
- 🎯 Opaklık kontrolü

## Temel Kullanım {#basic-usage}

```tsx
import { Separator } from '@tansuk/rott-ui';

<Separator size="full" />
```

Yatay separator'a `size="full"` verin: verilmezse genişliği 1 olur.

## Yatay {#horizontal}

```tsx
<Separator orientation="horizontal" size="full" height={1} />
```

## Dikey {#vertical}

```tsx
<Separator orientation="vertical" width={1} height={50} />
```

## Özel Renk {#custom-color}

```tsx
<Separator size="full" variant="primary" />
<Separator size="full" variant="danger" />
<Separator size="full" variant="grey-200" />
```

## Özel Opaklık {#custom-opacity}

```tsx
<Separator size="full" opacity={0.5} />
<Separator size="full" opacity={0.2} />
```

## Props {#props}

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Yön |
| `size` | `Size` | - | Parent'a oranla uzunluk; `'full'` bir column'u doldurur |
| `width` | `number \| string` | `1` | Genişlik |
| `height` | `number \| string` | `1` | Yükseklik |
| `variant` | `Variant` | `'primary'` | Renk variant'ı |
| `opacity` | `number` | `1` | Opaklık (0-1) |

## Örnekler {#examples}

### Liste Öğeleri Arasında {#between-list-items}

```tsx
<Item paddingVertical={12}>
  <Label text="Item 1" />
</Item>
<Separator size="full" />
<Item paddingVertical={12}>
  <Label text="Item 2" />
</Item>
<Separator size="full" />
<Item paddingVertical={12}>
  <Label text="Item 3" />
</Item>
```

### Formlarda {#in-forms}

```tsx
<Input name="email" type="email" />
<Separator size="full" marginVertical={16} />
<Input name="password" type="password" />
```

### Dikey Ayırıcı {#vertical-divider}

```tsx
<Item row alignItemsCenter>
  <Label text="Option 1" />
  <Separator orientation="vertical" height={20} marginHorizontal={12} />
  <Label text="Option 2" />
  <Separator orientation="vertical" height={20} marginHorizontal={12} />
  <Label text="Option 3" />
</Item>
```
