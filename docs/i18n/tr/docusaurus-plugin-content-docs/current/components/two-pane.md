---
sidebar_position: 13
title: TwoPane
description: "TwoPane, bir listeyi ve detayını geniş pencerede birlikte, dar pencerede tek tek gösteren bir React Native layout component'idir."
---

# TwoPane

TwoPane, bir liste ve detayı gibi bir ekranın ilişkili iki parçasını tutar. Geniş bir pencere ikisini
de gösterir. Dar bir pencere birini gösterir ve Back sunar. Açık bir
[iPhone Duo](../guides/iphone-duo.md)'da ikisi ekranın katlandığı yerde birleşir. Gerçek cihazda
değil, yalnız simulator'da kontrol edildi; bkz.
[neler kontrol edildi](../guides/iphone-duo.md#what-was-checked).

## Temel Kullanım {#basic-usage}

```tsx
import React, { useState } from 'react';

import { Container, Content, Header, Item, Label, Pressable, TwoPane } from '@tansuk/rott-ui';

const orders = [
  { id: 1, title: 'Coffee beans' },
  { id: 2, title: 'Paper filters' },
];

export const OrdersScreen = () => {
  const [id, setId] = useState<number>();
  const order = orders.find((item) => item.id === id);

  return (
    <Container backgroundColor="white">
      <Header title="Orders" backgroundColor="white" />
      <TwoPane
        first={
          <Content flex={1} scrollEnabled>
            {orders.map((item) => (
              <Pressable key={item.id} text={item.title} onPress={() => setId(item.id)} />
            ))}
          </Content>
        }
        second={
          <Content flex={1} scrollEnabled>
            <Item>
              <Label>{order ? order.title : 'Choose an order'}</Label>
            </Item>
          </Content>
        }
        showSecond={order !== undefined}
        onBack={() => setId(undefined)}
      />
    </Container>
  );
};
```

## Props {#props}

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `first` | `ReactNode` | **Zorunlu** | Ana parça, örneğin bir liste |
| `second` | `ReactNode` | - | Ona ait parça. Verilmezse `first` bütün alanı alır |
| `showSecond` | `boolean` | `false` | Yalnız bir parçaya yer olan yerde `first` yerine `second`'ı gösterir. İkisi de görünürken yok sayılır |
| `onBack` | `() => void` | - | Burada `showSecond`'ı yeniden `false` yapın. Verildiğinde, `second` tek başına görünürken Back sunulur |
| `testID` | `string` | `two-pane` | Component'in kendisinin. Parçalarınki her zaman `two-pane-first` ve `two-pane-second`'dır |

## Nereye konur {#where-it-goes}

- Doğrudan ekranın [Container](./container.md)'ına, [Header](./header.md)'ın yanına koyun. Etrafında
  bir `Container` yoksa içerik iPhone Duo'nun yanındaki şeridin altına girer. Parçalardan birinin
  içindeki bir `Container` şeridi boş bırakmaz; yani bunu telafi etmez.
- Bir [Content](./content.md) içine koymayın. O zaman Back, `Header`'ın bir geri butonu olsa da her
  zaman parçanın üstündeki bir satırdadır; yani ekranda iki chevron görünebilir.
- Aldığı alanı doldurur ve kaydırılmaz. Her parçaya bir `Content flex={1} scrollEnabled` ya da bir
  liste verin.
- Bütün ekranlar içindir. Bir sheet, dialog, action menu ya da modal içinde, `fullScreen` modal da
  dahil, tek parça gösterir. React Native'in kendi `Modal`'ı tanınmaz.

## Ne görünür {#what-shows}

| Cihaz | Görünen |
|--------|-------|
| iPhone Duo, açık ve yatay | İkisi yan yana |
| iPhone Duo, açık ve dik | İkisi alt alta |
| iPhone Duo, kapalı ya da Split View'da | Biri |
| Diğer cihazlar, pencerenin kısa kenarı en az 600 ve genişliği en az 700 | İkisi yan yana |
| Diğer cihazlar, daha küçük pencereler | Biri |

- Split screen ve döndürme dahil pencereyi izler.
- Parçalar pencerenin ortasında birleşir. Telefon yarı açıkken her biri fold'un yanına padding ekler,
  başka hiçbir şey kıpırdamaz. Bir parçaya absolute yerleştirdikleriniz bu padding'i yok sayar.
- `first` baş taraftadır ya da üsttedir. Right-to-left bir layout'ta sağdadır; side bar yer
  değiştirmez. Parçaların genişlik ayarı yoktur.
- Tek parça görünürken onu `showSecond` seçer. İkisi de görünürken yok sayılır; bu yüzden hiçbir şey
  seçilmemişken `second`'a gösterecek bir şey verin ya da `second`'ı hiç vermeyin: o zaman `first`
  hepsini alır. `null` ve `false` verilmemiş sayılır.

## Back {#back}

Back için `onBack` gerekir ve yalnız `second` tek başına görünürken sunulur. Bir ekranda tek Back
vardır, her seferinde bir adım. Üç yerden birindedir:

1. **`Header`'ın geri butonu.** `back` verilmiş bir `Header`, `leftIcon`'u olsa da butonunu ödünç
   verir. Buton o zaman yalnız `onBack`'i çağırır; `goBackFunction`'ı, theme'in `goBack`'ini ya da
   `leftIcon`'un `onPress`'ini çağırmaz, `preventGoBack` de fark etmez. Ekran okuyucular onu library'nin
   o dildeki "Back" metniyle okur (Türkçede "Geri"). `first` ya da iki parça birden göründüğünde buton yeniden `Header`'ın kendisinindir.
2. iPhone Duo'nun **side bar**'ı: hiçbir `Header` butonunu ödünç veremiyorsa, yani hiçbirinde `back`
   yoksa ya da `back` olanın bir de `leftElement`'i varsa.
3. **Bar'lar yatayken,** hiçbir `Header` butonunu ödünç veremiyorsa: `Header`'ın sol tarafı boşsa
   orada. Bir `leftIcon` ya da `leftElement` varsa veya `Header` yoksa Back parçanın üstündeki bir
   satırdadır.

[`sideBar='off'`](./header.md#iphone-duo) verilmiş bir `Header` butonunu hiç ödünç vermez; Back onun
sol tarafına da konmaz. O zaman Back side bar'dadır, side bar yoksa parçanın üstündeki satırdadır.

Bir ekranda iki `TwoPane` varsa Back en son açılanındır.

### Android'in geri tuşu {#android-back-button}

Android'in geri tuşu, üzerine başka bir ekran push edilmiş olsa bile, `second` tek başına görünürken
`onBack`'i çağırır. Bir navigator kullanıyorsanız `onBack`'i yalnız ekran focus'tayken verin:

```tsx
onBack={isFocused ? close : undefined}
```

### Chevron'un rengi {#chevron-colour}

[Header ikonlarının](./header.md#iphone-duo) renk kurallarını izler: bir theme renginde okunaklı, düz
bir renk değerinde beyaz. Açık renkli bir ekranda `Container`'a ve `Header`'a `"#FFFFFF"` değil
`backgroundColor="white"` yazın. `back` verilmiş bir `Header`, ödünç verdiği butonun rengini de
belirleyebilir:

```tsx
import { Header } from '@tansuk/rott-ui';

<Header back leftIcon={{ name: 'chevron-left', variant: 'grey-900' }} />
```

## State ve keyboard {#state}

- İki parça da mounted kalır; yazılan metin, sayaçlar ve scroll konumları korunur. `second`'ı vermeyi
  bıraktığınızda ya da `key`'ini değiştirdiğinizde kaybolurlar.
- `second` gizliyken de baştan mount edilir: içindeki `autoFocus` bir alan ya da bir istek, `first`
  görünürken çalışır.
- Tek parçanın görünebildiği yerde bir parçadan diğerine geçmek keyboard'u kapatır. Katlama ve
  döndürme onu açık tutar.

### Alt alta parçalar ve keyboard {#stacked-keyboard}

Açık ve dik tutulan bir iPhone Duo'da parçalar alt altadır ve keyboard alttakini kaplar. Alttaki
parçada 200 point'ten az yer kaldığında TwoPane yalnız focus'taki alanı içeren parçayı gösterir; bu
parça keyboard'un üst kenarında biter. Back sunulmaz ve keyboard açık kalır. Keyboard kapanınca iki
parça da geri gelir.

- İlk parçadaki bir dokunuşun sonucu ikinci parçada görünecekse, örneğin bir arama alanının altındaki
  bir sonuçsa, `Keyboard.dismiss()` çağırın.
- Bir parçanın JSX'i içine yazdığınız bir `Modal`'daki alan o parçada sayılır.
- Bir parça keyboard'dan kendisi kaçınıyorsa, örneğin `keyboardAvoidingView` ile, onun boşluğu bunun
  üstüne eklenebilir.

## Parça içindeki bar'lar {#bars-in-a-part}

- Bir parçanın içindeki `Header` ya da `BottomMenu` orada kalır. Side bar'a gitmez ve ondan Back
  istenmez.
- Parçalar alt altayken ekranın altına yalnız alttaki ulaşır; bu yüzden üsttekinde `hasBottomMenu` ve
  `useBottomInset` gereksiz boşluk bırakır.
