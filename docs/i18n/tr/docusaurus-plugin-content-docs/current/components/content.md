---
sidebar_position: 2
title: Content
description: "Content; keyboard avoidance, pull-to-refresh ve alt menü boşluğu sunan, kaydırılabilir bir React Native container'ıdır."
---

# Content

Content component'i, ana içeriğiniz için kaydırılabilir bir container'dır; otomatik keyboard avoidance ve pull-to-refresh desteği sunar.

## Özellikler {#features}

- 📜 Otomatik kaydırma
- ⌨️ Keyboard avoidance
- 🔄 Pull-to-refresh
- 📏 Esnek layout
- 📱 Alt menü boşluğu

## Temel Kullanım {#basic-usage}

```tsx
import { Content } from '@tansuk/rott-ui';

<Content flex={1} scrollEnabled>
  {/* Kaydırılabilir içeriğiniz */}
</Content>
```

## Keyboard Avoidance {#keyboard-avoidance}

```tsx
<Content 
  flex={1}
  keyboardAvoidingView
  keyboardVerticalOffset={100}
>
  <Input name="email" type="email" />
  <Input name="password" type="password" />
</Content>
```

## Pull to Refresh {#pull-to-refresh}

```tsx
import { useState } from 'react';

function MyScreen() {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  return (
    <Content
      flex={1}
      scrollEnabled
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* İçerik */}
    </Content>
  );
}
```

## Yatay Layout {#horizontal-layout}

```tsx
<Content row>
  <Item width={200} height={200} />
  <Item width={200} height={200} />
</Content>
```

## Scroll Modunda Layout {#layout-in-scroll-mode}

`scrollEnabled` veya `keyboardAvoidingView` aktifken `gap`, `alignItems*`, `justifyContent*`, `row` ve `flexWrap`, kaydırılan çocuk elemanlara uygulanır. Verdiğiniz `contentContainerStyle` bunları override eder. `row` çocukları yatay dizer, ancak kaydırma dikey kalır. `style` ile geçirilen layout anahtarları dış view üzerinde kalır; scroll modunda `alignContent` gibi ham layout stilleri için `contentContainerStyle` kullanın.

```tsx
<Content scrollEnabled alignItemsCenter justifyContentCenter gap={20}>
  <Item width={200} height={200} />
  <Item width={200} height={200} />
</Content>
```

## Klavye açıkken dokunuşlar {#taps-while-the-keyboard-is-up}

`Content` kaydırılabilir olduğunda scroll view'ına `keyboardShouldPersistTaps='handled'` verir: klavye açıkken bir button, satır ya da chip'e tek dokunuş hemen çalışır, boş bir alana dokunmak ise klavyeyi yine kapatır. Bir button'un karşıladığı dokunuş klavyeyi kapatmaz; bu yüzden bir Gönder ya da İleri button'u klavye açıkken çalışır, açtığı bir sheet, modal ya da alert de açık klavyenin üzerinde görünür: sheet açan ya da bir sonraki adıma geçen handler'larda `Keyboard.dismiss()` çağırın. İlk dokunuşun yalnızca klavyeyi kapattığı eski davranışa dönmek için `scrollViewProps={{keyboardShouldPersistTaps: 'never'}}` verin.

## Scroll event'leri ve ref {#scroll-events-and-ref}

`scrollViewProps`, içteki scroll view'a prop geçirir; `onScroll`, `ref` gibi prop'lar buradan verilir. `scrollEnabled` ya da `keyboardAvoidingView` verilmediyse yok sayılır.

Content'in varsayılanları (indicator'lar, `bounces`, `overScrollMode`, `contentInsetAdjustmentBehavior`, `keyboardShouldPersistTaps`) override edilebilir. Şu key'ler `scrollViewProps` ile verilemez: `children`, `contentContainerStyle`, `refreshControl`, `enabled` ve `extraKeyboardSpace`. Bunlar için `Content` üzerindeki `contentContainerStyle`, `refreshControl` ve `keyboardVerticalOffset` kullanılır.

`contentInsetAdjustmentBehavior` değeri `'always'`'tir; tek istisna: iPhone Duo'da, Split View'da soldaki uygulamada `'scrollableAxes'` olur. `'always'` ile sistem orada, pencerenin o tarafında inset olmadığı halde, içeriği soldan 84 point içeri iter; `'scrollableAxes'` üstteki ve alttaki inset'leri korur.

Infinite scroll, listenin sonuna yaklaşınca daha fazla item yükleme:

```tsx
const loading = useRef(false)

const loadNextPage = async () => {
  // onScroll sona yakınken sürekli tetiklenir; aynı anda tek sayfa yükleyin
  if (loading.current) return
  loading.current = true
  try {
    await loadMore()
  } finally {
    loading.current = false
  }
}

<Content
  scrollEnabled
  scrollViewProps={{
    onScroll: ({nativeEvent: {contentOffset, contentSize, layoutMeasurement}}) => {
      const distanceToEnd = contentSize.height - layoutMeasurement.height - contentOffset.y
      if (distanceToEnd < 200) loadNextPage()
    },
  }}>
  {items}
</Content>
```

Scroll event'leri yaklaşık 16 ms'de bir gelir; bu hızı içteki scroll view kendisi belirler, yani `scrollEventThrottle` etkisizdir.

Kod ile scroll etmek için ref:

```tsx
import {useRef, type ComponentRef} from 'react'
import type {KeyboardAwareScrollView} from 'react-native-keyboard-controller'

const scrollRef = useRef<ComponentRef<typeof KeyboardAwareScrollView>>(null)

<Content scrollEnabled scrollViewProps={{ref: scrollRef}}>
  {items}
</Content>

scrollRef.current?.scrollTo({y: 0, animated: true})
```

`Content` üzerindeki `ref` hâlâ dıştaki `View`'a bağlanır. Scroll view ref'ini `scrollViewProps` içinden verin.

## Props {#props}

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `children` | `ReactNode` | - | İçerik |
| `flex` | `number` | - | Flex değeri |
| `row` | `boolean` | `false` | Yatay layout |
| `noPadding` | `boolean` | `false` | Padding'i kaldırır |
| `keyboardAvoidingView` | `boolean` | `false` | Keyboard avoidance |
| `scrollEnabled` | `boolean` | `false` | Kaydırmayı etkinleştirir |
| `refreshControl` | `ReactElement` | - | Pull-to-refresh |
| `scrollViewProps` | `ContentScrollViewProps` | - | İçteki scroll view'a giden prop'lar (`onScroll`, `ref`, ...). `children`, `contentContainerStyle`, `refreshControl`, `enabled`, `extraKeyboardSpace` hariç |
| `hasBottomMenu` | `boolean` | `false` | Alt menü boşluğu |

## Örnek {#example}

```tsx
<Content 
  flex={1}
  keyboardAvoidingView
  paddingHorizontal={24}
>
  <Input name="name" type="default" label="Name" />
  <Input name="email" type="email" label="Email" />
  <Button variant="primary" marginTop={24}>Submit</Button>
</Content>
```
