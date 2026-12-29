---
sidebar_position: 1
title: Container
description: "Container, React Native ekranlarının root wrapper'ıdır: üst safe area boşluğunu korur, arka planı boyar ve system bar'ları ayarlar."
---

# Container

Container component'i, ekranlarınızın root wrapper'ıdır. Üstteki safe area için boşluğu korur, ekranın arka planını boyar ve system bar'ları ayarlar. Kendi
başına padding eklemez.

## Özellikler {#features}

- 📱 Otomatik safe area yönetimi
- 🎨 Özelleştirilebilir arka planlar
- 📏 Padding prop'ları, default olarak padding yok
- 👆 Backdrop'a basma yönetimi

## Temel Kullanım {#basic-usage}

```tsx
import { Container } from '@tansuk/rott-ui';

<Container>
  {/* Ekran içeriğiniz */}
</Container>
```

## Padding {#padding}

Container'a siz vermedikçe padding'i yoktur; `paddingHorizontal` ya da başka bir padding prop'u ile
verirsiniz. `noPadding`, `paddingHorizontal`'ı 0 yapar, verdiğiniz bir `paddingHorizontal`'ın da
üzerine; diğer padding prop'larını değiştirmez ve `paddingHorizontal` yoksa hiçbir şey değiştirmez.

```tsx
<Container paddingHorizontal={16}>
  {/* İki kenardan 16 point içeride içerik */}
</Container>
```

Padding ve `borderWidth` Container'ın içine, içeriğinin çevresine uygulanır. Margin'ler, genişlik
(`minWidth` ve `maxWidth` ile), `minHeight`, `maxHeight`, position ve `opacity` Container'ın kendisine
uygulanır. `maxHeight` olmadan verilen `height` yalnız boyanan içeriği
sınırlar; Container'ın kendi yüksekliği değişmez.

`style`'ınız içeriğe gider. İçindeki bir padding, aynı padding prop'una üstün gelir; bir margin, width,
position ya da opacity ise prop'unkine eklenir; bu yüzden ikisinden birini kullanın.

## Ortalanmış İçerik {#centered-content}

`center` children'ı iki yönde de ortalar. Onunla birlikte verilen bir `alignItems*` ya da
`justifyContent*` prop'u kendi ekseninde kazanır.

```tsx
<Container center>
  <Label text="Centered Content" />
</Container>
```

## Modal Ekran {#modal-screen}

`isModalScreen`'in hiçbir etkisi yoktur. Deprecated'dır ve ileride bir release'te kaldırılacaktır.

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

iOS 27'de, React Native 0.81 kullanan ve Xcode 27 ile build alınan bir uygulamanın status bar üzerinde
söz hakkı yoktur: ne ikon rengi ne de `showStatusBar` orada etki eder. Bkz. [iOS](../guides/system-bars.md#ios).

Container bunu bir [SystemBars](../guides/system-bars.md) ile yapar; o da Android navigation bar'ının
butonlarına status bar ikonlarıyla aynı rengi verir. Tab gibi mount edilmiş kalan bir ekran için bkz.
[Tab'ler ve stack'ler](../guides/system-bars.md#tabs-and-stacks).

## iPhone Duo {#iphone-duo}

iPhone Duo kapalıyken ya da açık ve yatay tutulurken sistem, pencerenin bir yanında kendi kontrolleri
için bir şerit ayırır. Container bu şeridi boş bırakır ve içine dikey bir bar çizer: üstte
[Header](./header.md#iphone-duo)'ının butonları, altta [BottomMenu](./bottom-menu.md#iphone-duo)'sünün
öğeleri bulunur. Bir [TwoPane](./two-pane.md) orada bir Back butonuna ihtiyaç duymadıkça, ikisi de
yoksa bar da yoktur. Açık ve dik tutulurken ve diğer bütün cihazlarda hiçbir şey değişmez. Bunun için
uygulamanın neye ihtiyacı olduğu [iPhone Duo rehberinde](../guides/iphone-duo.md) yazar.

- Bar yalnız ekranın en dıştaki Container'ındadır; şeridi de o boş bırakır. Onun içindeki bir
  Container'daki bar'lar yatay kalır; Container dışındakiler ve library'nin [Modal](./modal.md)'ı
  içindekiler de öyle.
- [Content](./content.md) içindeki bar'lar içeriktir: oldukları yerde kalırlar. Content içindeki bir
  Container'ın bar'ı yoktur ve şeridi boş bırakmaz. Bir `Header`'ın `children`'ı, bir `Footer` ve bir
  `ButtonGroup` bir Content içindedir; bu yüzden içlerindeki bar'lar da oldukları yerde kalır.
- Container içindeki, React Native'in kendi `Modal`'ı yine o Container'a aittir; içindeki bir `Header`
  butonlarını modal'ın arkasındaki bar'a gönderir. O [Header](./header.md#iphone-duo)'a ya da
  [BottomMenu](./bottom-menu.md#iphone-duo)'ye `sideBar='off'` verin ya da modal'ın içeriğine kendi
  Container'ını verin; oradaki bar'lar yatay kalır.
- Bar, `BottomMenu`'nün ya da `Header`'ın arka planını alır. İkisinde de yoksa ya da Header'ınki
  saydamsa Container'ınkini alır.
- Split View'da soldaki uygulama için sistem şerit ayırmaz. Orada yeri Container kendisi açar, yalnız
  bar'da gösterilecek bir şey varsa.
- Bütün bar'ları yatay tutmak için [`layout.sideBar`](/docs/theming/rott-config#layout) değerini
  `'off'` yapın. Bu, sistemin dikey bar'ını da kapatır; boş bırakılacak bir şerit kalmaz. Tek bir
  `Header`'ı ya da `BottomMenu`'yü yatay tutmak için onun `sideBar` prop'unu kullanın.

## Props {#props}

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `children` | `ReactNode` | - | Ekran içeriği |
| `noPadding` | `boolean` | `false` | `paddingHorizontal`'ı 0 yapar, verdiğinizin de üzerine. Default olarak padding yoktur |
| `center` | `boolean` | `false` | İçeriği ortalar |
| `isModalScreen` | `boolean` | `false` | Deprecated: hiçbir etkisi yoktur |
| `disableSafeAreaView` | `boolean` | `false` | Üst safe area boşluğunu kaldırır |
| `backgroundColor` | `string` | `grey-800` | `grey-900` gibi bir tema renk adı ya da bir renk. Verilmezse (ya da `null` verilirse) Container `grey-800` boyar; paletinizde yoksa kütüphanenin kendi `grey-800`'ünü |
| `closeOnClick` | `boolean` | `false` | Backdrop'a basmayı etkinleştirir |
| `showStatusBar` | `boolean` | `false` | Status bar'ı gösterir; set edilmediği sürece gizlidir |

## Erişilebilirlik {#accessibility}

`closeOnClick` verildiğinde backdrop, ekran okuyucular için "Close" / "Kapat" adlı bir butondur.

## Örnek {#example}

```tsx
<Container noPadding>
  <Header title="My Screen" />
  <Content flex={1}>
    {/* İçerik */}
  </Content>
</Container>
```
