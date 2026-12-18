---
sidebar_position: 1
title: Container
description: Safe area'yı yöneten root wrapper component'i
---

# Container

Container component'i, ekranlarınızın root wrapper'ıdır. Safe area'ları yönetir, tutarlı padding sağlar ve status bar config'ini yönetir.

## Özellikler {#features}

- 📱 Otomatik safe area yönetimi
- 🎨 Özelleştirilebilir arka planlar
- 📏 İsteğe bağlı padding kontrolü
- 🔒 Modal ekran desteği
- 👆 Backdrop'a basma yönetimi

## Temel Kullanım {#basic-usage}

```tsx
import { Container } from '@tansuk/rott-ui';

<Container>
  {/* Ekran içeriğiniz */}
</Container>
```

## Padding'siz {#without-padding}

```tsx
<Container noPadding>
  {/* Tam genişlikte içerik */}
</Container>
```

## Ortalanmış İçerik {#centered-content}

`center` children'ı iki yönde de ortalar. Onunla birlikte verilen bir `alignItems*` ya da
`justifyContent*` prop'u kendi ekseninde kazanır.

```tsx
<Container center>
  <Label text="Centered Content" />
</Container>
```

## Modal Ekran {#modal-screen}

```tsx
<Container isModalScreen>
  {/* Modal içeriği */}
</Container>
```

## Status Bar {#status-bar}

Status bar, `showStatusBar` set edilmedikçe gizlidir. Gösterildiğinde ikonları arka plana uyar:
beyaz metin alan renklerde (default `grey-800`, `grey-900`, `primary`) açık, açık renklerde (`white`,
`grey-100`, `secondary`), `transparent`'ta ve düz bir renk değerinde koyu.
İç içe Container'larda status bar ikonlarına ve bar'ın gösterilip gösterilmeyeceğine en son mount
edilen karar verir; yani başka bir Container'ın içindeki ya da sonradan açılan bir ekrandaki Container,
dıştakine göre kazanır.

```tsx
<Container showStatusBar backgroundColor="grey-900">
  {/* Açık status bar ikonları */}
</Container>
```

## Props {#props}

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `children` | `ReactNode` | - | Ekran içeriği |
| `noPadding` | `boolean` | `false` | Padding'i kaldırır |
| `center` | `boolean` | `false` | İçeriği ortalar |
| `isModalScreen` | `boolean` | `false` | Modal config'i |
| `disableSafeAreaView` | `boolean` | `false` | Üst safe area boşluğunu kaldırır |
| `backgroundColor` | `string` | `grey-800` | `grey-900` gibi bir tema renk adı ya da bir renk. Verilmezse (ya da `null` verilirse) Container `grey-800` boyar; paletinizde yoksa kütüphanenin kendi `grey-800`'ünü |
| `closeOnClick` | `boolean` | `false` | Backdrop'a basmayı etkinleştirir |
| `showStatusBar` | `boolean` | `false` | Status bar'ı gösterir; set edilmediği sürece gizlidir |

## Örnek {#example}

```tsx
<Container noPadding>
  <Header title="My Screen" />
  <Content flex={1}>
    {/* İçerik */}
  </Content>
</Container>
```
