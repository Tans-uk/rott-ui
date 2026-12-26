---
sidebar_position: 4
title: TabWidget
description: "TabWidget, underline ya da segmented bar ve opsiyonel kaydırılabilir içerik sunan bir React Native tab navigation'ıdır."
---

# TabWidget

TabWidget, kaydırılabilir tab içeriğine sahip eksiksiz bir tab navigation sistemi sunar.

## Özellikler {#features}

- 📱 Kaydırılabilir tab'lar (opsiyonel `react-native-tab-view` ve `react-native-pager-view` gerekir)
- 🎯 Birden fazla tab desteği
- 🎨 Özelleştirilebilir style
- 🔒 Devre dışı bırakma seçeneği
- 📏 Default index ve controlled index
- 🎛️ Underline ya da segmented bar
- 📦 `react-native-tab-view` olmadan çalışır (plain mode)

## Temel Kullanım {#basic-usage}

```tsx
import { TabWidget } from '@tansuk/rott-ui';

<TabWidget
  titles={['Tab 1', 'Tab 2', 'Tab 3']}
  tabs={[
    <Content><Label text="Content 1" /></Content>,
    <Content><Label text="Content 2" /></Content>,
    <Content><Label text="Content 3" /></Content>,
  ]}
/>
```

## Default Index ile {#with-default-index}

```tsx
<TabWidget
  titles={['Home', 'Search', 'Profile']}
  defaultIndex={1} // Search tab'ı ile başlar
  tabs={[
    <HomeScreen />,
    <SearchScreen />,
    <ProfileScreen />,
  ]}
/>
```

## Kaydırmayı Devre Dışı Bırakma {#disable-swipe}

```tsx
<TabWidget
  titles={['Tab 1', 'Tab 2']}
  swipeEnabled={false}
  tabs={[<Content1 />, <Content2 />]}
/>
```

## Callback ile {#with-callback}

```tsx
<TabWidget
  titles={['Overview', 'Details', 'Reviews']}
  onTabChange={(index) => console.log('Tab changed to:', index)}
  tabs={[
    <OverviewScreen />,
    <DetailsScreen />,
    <ReviewsScreen />,
  ]}
/>
```

## Kurulum {#installation}

`react-native-tab-view` opsiyonel bir peer dependency'dir. Yalnızca kaydırılabilir sayfalar istiyorsan `react-native-pager-view` ile birlikte kur:

```bash
yarn add react-native-tab-view react-native-pager-view
```

Paket olmadan da `TabWidget` **plain mode**'da çalışır: tab bar'ı, ardından seçili tab'ı render eder. `pager={false}` verdiğinde ya da `tabs` olmadan `variant="segmented"` kullandığında da plain mode devreye girer.

- Ziyaret edilen tab'lar mount'lu kalır ve aktif değilken gizlenir; bir tab'a geri dönünce scroll konumu ve input korunur. Bir tab ilk seçildiğinde mount edilir.
- `tabs` verilmiş ama paket yoksa `__DEV__` içinde uygulama oturumu başına bir kez uyarı loglanır: `TabWidget: install react-native-tab-view (and react-native-pager-view) for swipeable pages. Falling back to plain tab switching.`
- Metro: `TabWidget` paketi `try/catch` içinde yükler. Metro bunu paket olmadan yalnızca `transformer.allowOptionalDependencies` `true` ise bundle eder. `@react-native/metro-config` bunu `true` yapar; bu config'i kullanan uygulamalar sorunsuz bundle olur. Expo'nun Metro config'i kontrol edilmedi: Expo kullanıp paketi kurmayacaksan bu flag'in açık olduğundan emin ol ya da paketi kur.

## Segmented Variant {#segmented-variant}

`variant="segmented"`, seçili segment'in arkasında kayan bir indicator olan bir track render eder.

```tsx
<TabWidget
  variant="segmented"
  titles={['Today', 'All', 'Pending (3)']}
  tabs={[<TodayList />, <AllList />, <PendingList />]}
/>
```

### Appearance ve tone {#appearance-and-tone}

`appearance` (`outline`, `soft`, `solid`) ve `tone` indicator'ı belirler. Yalnızca segmented variant için geçerlidir.

```tsx
<TabWidget variant="segmented" appearance="soft" tone="primary" titles={['Today', 'All']} />
<TabWidget variant="segmented" appearance="solid" tone="primary" titles={['Today', 'All']} />
```

- `outline`: hafif gölgeli beyaz bir indicator; `neutral` dışındaki tone'larda tone renginde border. Gölge yalnızca `outline` için geçerlidir. Android'de `boxShadow` ile çizilir; React Native bunu Android 9 (API 28) ve sonrasında, New Architecture ile çizer; daha eski Android sürümlerinde ve eski mimaride indicator düz görünür.
- `soft` ve `solid`: tone'un soft ya da solid arka planı; border ve gölge yoktur.

### Fit ve çok sayıda başlık {#fit-and-many-titles}

Dört ya da daha az başlıkta bar tüm genişliği kaplar. `fit="equal"` (default) genişliği eşit böler; `fit="content"` her segment'i label'ına göre boyutlandırır ve sola yaslar. Dörtten fazla başlıkta bar yatay scroll olur ve `fit` yok sayılır; index dışarıdan değiştiğinde (controlled `index` ya da swipe) seçili segment görünür alana kaydırılır, kullanıcının kendi dokunuşundan sonra kaydırılmaz.

```tsx
<TabWidget fit="content" variant="segmented" titles={['Today', 'All', 'Pending (3)']} />
<TabWidget variant="segmented" titles={['Today', 'All', 'Pending', 'Done', 'Archived']} />
```

### Animasyon {#animation}

`animationDuration` (default `200`, ms) indicator'ın kayma süresini belirler; `0` animasyonu kapatır. İşletim sisteminin reduce motion ayarı açıksa indicator süreden bağımsız olarak anında hareket eder.

```tsx
<TabWidget variant="segmented" animationDuration={400} titles={['Today', 'All']} />
```

## Controlled Index {#controlled-index}

Seçimi kendin yönetmek için `index` ver ve `onTabChange` içinden güncelle. `index` verilmezse `defaultIndex` eskisi gibi çalışır (uncontrolled).

```tsx
const [index, setIndex] = useState(0);

<TabWidget
  variant="segmented"
  titles={['Today', 'All', 'Pending (3)']}
  index={index}
  onTabChange={setIndex}
/>
<Button onPress={() => setIndex(2)}>Jump to Pending</Button>
```

Controlled `index` ile, parent'ın yok saydığı bir swipe controlled değere geri döner. Bar'ı tek başına kullanmak için (örneğin tek bir liste için filtre) `tabs`'ı vermeyebilirsin.

`titles` seçili index'in altına küçülürse seçim son tab'a sabitlenir (clamp). `index` verilmediğinde (uncontrolled) clamp edilen değer korunur ve `onTabChange` bu değerle bir kez çağrılır; controlled `index` ile clamp yalnızca görüntü içindir, karar parent'ındır.

## Tekrar dokunma davranışı {#re-tap-behaviour}

Pager mode'da underline bar'ın zaten seçili tab'ına dokunmak `onTabChange`'i yine tetikler (değişmedi). Segmented bar ve plain underline bar tekrar dokunmada tetiklemez.

## Büyük sistem yazısı {#large-system-text}

Sistem yazı boyutu büyütüldüğünde tab başlıkları, segmented bar'da ve pager'ın bar'larında,
boyutlarının en çok 1,3 katına kadar büyür; bar'lar yüksekliğini korur. Sınır yalnız
[`layout.barMaxFontSizeMultiplier`](/docs/theming/rott-config#layout) ayarından gelir: tek bir
`TabWidget` için prop yoktur.

## Props {#props}

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `titles` | `string[]` | **Zorunlu** | Tab başlıkları |
| `tabs` | `JSX.Element[]` | - | Tab içeriği. Yalnızca bar için verme |
| `defaultIndex` | `number` | `0` | Başlangıç tab'ı |
| `index` | `number` | - | Controlled seçim. Parent yönetir, `onTabChange` içinden günceller |
| `onTabChange` | `(index: number) => void` | - | Tab değişim callback'i |
| `swipeEnabled` | `boolean` | `true` | Kaydırmayı etkinleştirir |
| `disabled` | `boolean` | `false` | Tab'ları devre dışı bırakır |
| `backgroundColor` | `string` | - | Bar arka planı (`segmented` için track rengi) |
| `variant` | `'underline' \| 'segmented'` | `'underline'` | Tab bar stili |
| `pager` | `boolean` | `true` | Paket kuruluysa `react-native-tab-view` ile kaydırılabilir sayfalar. `underline`, `pager` `false` olmadıkça `tabs` olsa da olmasa da pager'ı kullanır; `segmented` yalnızca `tabs` ile kullanır. `false` plain mode verir |
| `appearance` | `'outline' \| 'soft' \| 'solid'` | `'outline'` | Yalnızca segmented |
| `tone` | `TThemeTone` | `'neutral'` | Yalnızca segmented |
| `fit` | `'equal' \| 'content'` | `'equal'` | Yalnızca segmented. Dörtten fazla başlıkta yok sayılır |
| `animationDuration` | `number` (ms) | `200` | Indicator kayma süresi. `0` animasyon yok demektir |

## Örnekler {#examples}

### Ürün Detayları {#product-details}

```tsx
<TabWidget
  titles={['Overview', 'Specifications', 'Reviews']}
  tabs={[
    <Content paddingHorizontal={16}>
      <Label text="Product Overview" fontSize="lg" fontWeight="bold" />
      <Label text="Description..." marginTop={8} />
    </Content>,
    
    <Content paddingHorizontal={16}>
      <Label text="Specifications" fontSize="lg" fontWeight="bold" />
      <Label text="Size: Large" marginTop={8} />
      <Label text="Color: Blue" marginTop={4} />
    </Content>,
    
    <Content paddingHorizontal={16}>
      <Label text="Customer Reviews" fontSize="lg" fontWeight="bold" />
      {/* Yorum listesi */}
    </Content>,
  ]}
/>
```

### Ayar Tab'ları {#settings-tabs}

```tsx
<TabWidget
  titles={['Account', 'Privacy', 'Notifications']}
  onTabChange={(index) => trackTabView(index)}
  tabs={[
    <AccountSettings />,
    <PrivacySettings />,
    <NotificationSettings />,
  ]}
/>
```
