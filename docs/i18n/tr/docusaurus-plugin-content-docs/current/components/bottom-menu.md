---
sidebar_position: 5
title: BottomMenu
description: "BottomMenu; ikonlu ya da görselli öğeler, safe area yönetimi ve telefon/URL bağlantısı sunan React Native alt navigation bar'ı."
---

# BottomMenu

BottomMenu; öğeleri, ikonları ve görselleri özelleştirilebilen bir alt navigation bar'ı sunar.

## Özellikler {#features}

- 📱 Alt navigation
- 🖼️ İkon ve görsel desteği
- 🎨 Özelleştirilebilir style
- 📏 Safe area yönetimi
- 🔗 Telefon/URL bağlantısı

## Temel Kullanım {#basic-usage}

```tsx
import { BottomMenu, BottomMenuItemModel } from '@tansuk/rott-ui';

const menuItems: BottomMenuItemModel[] = [
  {
    icon: { name: 'banking', noStroke: true },
    title: 'Home',
    onPress: () => navigation.navigate('Home'),
  },
  {
    icon: { name: 'search', noStroke: true },
    title: 'Search',
    onPress: () => navigation.navigate('Search'),
  },
  {
    icon: { name: 'user', noStroke: true },
    title: 'Profile',
    onPress: () => navigation.navigate('Profile'),
  },
];

<BottomMenu menuItems={menuItems} />
```

## Görsellerle {#with-images}

`scan-button` size ait bir görseldir, bkz. [Özel Görseller](./image.md#custom-images-auto-discovery).

```tsx
const menuItems: BottomMenuItemModel[] = [
  {
    icon: { name: 'banking' },
    title: 'Home',
    onPress: () => {},
  },
  {
    image: { name: 'scan-button', width: 56, height: 56 },
    accessibilityLabel: 'Scan',
    containerStyle: { top: -24 }, // Yükseltilmiş buton
    onPress: () => {},
  },
  {
    icon: { name: 'user' },
    title: 'Profile',
    onPress: () => {},
  },
];

<BottomMenu menuItems={menuItems} />
```

## Props {#props}

| Prop | Tip | Açıklama |
|------|------|-------------|
| `menuItems` | `BottomMenuItemModel[]` | Menü öğeleri |
| `sideBar` | `'auto' \| 'off'` | Default `'auto'`. iPhone Duo'da `'off'` öğeleri bu menüde tutar; bkz. [iPhone Duo](#iphone-duo) |

### BottomMenuItemModel {#bottommenuitemmodel}

| Prop | Tip | Açıklama |
|------|------|-------------|
| `icon` | `IconProps` | Öğe ikonu |
| `image` | `ImageProps` | Öğe görseli |
| `title` | `string` | Öğe başlığı |
| `onPress` | `() => void` | Basma handler'ı |
| `containerStyle` | `ViewStyle` | Container style'ı |
| `phone` | `string` | Aranacak telefon numarası |
| `url` | `string` | Açılacak URL |
| `accessibilityLabel` | `string` | Ekran okuyucuların okuduğu ad; default'u `title` |
| `accessibilityState` | `AccessibilityState` | Örneğin bulunulan yerin öğesinde `{selected: true}` |

## Erişilebilirlik {#accessibility}

Her öğe ekran okuyucular için `title`'ıyla adlandırılmış bir butondur. Yalnız ikonu ya da görseli
olan bir öğenin okunacak başlığı yoktur; ona bir `accessibilityLabel` verin; development'ta ikisi de olmayan bir öğe `[rott-ui] BottomMenu:`
uyarısı yazar. Bulunulan yerin öğesini
`accessibilityState={{selected: true}}` ile işaretleyin:

```tsx
const menuItems: BottomMenuItemModel[] = [
  {
    icon: { name: 'banking' },
    title: 'Home',
    accessibilityState: { selected: activeTab === 'home' },
    onPress: () => setActiveTab('home'),
  },
  {
    image: { name: 'scan-button', width: 56, height: 56 },
    accessibilityLabel: 'Scan',
    onPress: () => openQRScanner(),
  },
];
```

## Büyük sistem yazısı {#large-system-text}

Sistem yazı boyutu büyütüldüğünde öğe başlıkları boyutlarının en çok 1,3 katına kadar büyür; menü
yüksekliğini korur. Sınır yalnız
[`layout.barMaxFontSizeMultiplier`](/docs/theming/rott-config#layout) ayarından gelir: tek bir öğe
için prop yoktur. iPhone Duo'daki side bar'da sınır hiçbir zaman 2'yi geçmez, çünkü orada bir
öğenin yüksekliği sabittir.

## iPhone Duo {#iphone-duo}

Kapalı ya da açık ve yatay tutulan bir iPhone Duo'da öğeler, saran
[Container](./container.md#iphone-duo)'ın yanındaki bar'ın altına, alt alta taşınır. Menü o zaman
ekranın altında yer kaplamaz ve `Content`, `hasBottomMenu`'nün ek boşluğunu yok sayar.

- `containerStyle` ile yükseltilmiş bir öğe (`top: -24`) diğerleriyle aynı hizada durur.
- Sığmayan öğeler, en sondaki "Diğer" öğesine taşınır. Bu öğe, başlıklarını, başlığı olmayanların
  `accessibilityLabel`'ını gösteren bir [ActionMenu](./action-menu.md) açar. Orada seçilen bir öğeye,
  satırının press event'i ile basılır.
- "Diğer" menüsü yalnız metin gösterir. Bu yüzden `title`'ı da `accessibilityLabel`'ı da olmayan
  öğeler bar'da kalır ve "Diğer"in arkasına en son geçer.
- Bar yalnız ekranın en dıştaki Container'ındadır. Onun içindeki bir Container'da, bir
  [Content](./content.md) içinde ya da Container dışında, örneğin bir navigator'ın tab bar'ında olan
  BottomMenu yatay kalır.
- Bir Container içinde, React Native'in kendi `Modal`'ında ya da bir portal'da olan bir BottomMenu
  öğelerini modal'ın arkasındaki bar'a koyar. Ona `sideBar='off'` verin: olduğu yerde yatay bir menü
  olarak kalır.
- Bütün bar'ları yatay tutmak ve sistemin dikey bar'ını kapatmak için
  [`layout.sideBar`](/docs/theming/rott-config#layout) değerini `'off'` yapın.

## Örnekler {#examples}

### Tab Navigation {#tab-navigation}

```tsx
const [activeTab, setActiveTab] = useState('home');

const menuItems: BottomMenuItemModel[] = [
  {
    icon: { 
      name: 'banking', 
      variant: activeTab === 'home' ? 'primary' : 'grey-800' 
    },
    title: 'Home',
    onPress: () => setActiveTab('home'),
  },
  {
    icon: { 
      name: 'search', 
      variant: activeTab === 'search' ? 'primary' : 'grey-800' 
    },
    title: 'Search',
    onPress: () => setActiveTab('search'),
  },
  {
    icon: { 
      name: 'user', 
      variant: activeTab === 'profile' ? 'primary' : 'grey-800' 
    },
    title: 'Profile',
    onPress: () => setActiveTab('profile'),
  },
];

<BottomMenu menuItems={menuItems} />
```

### Yükseltilmiş Orta Butonla {#with-elevated-center-button}

```tsx
const menuItems: BottomMenuItemModel[] = [
  { icon: { name: 'banking' }, title: 'Home', onPress: () => {} },
  { icon: { name: 'search' }, title: 'Search', onPress: () => {} },
  {
    image: { name: 'scan-button', width: 56, height: 56 },
    accessibilityLabel: 'Scan',
    containerStyle: { top: -24 },
    onPress: () => openQRScanner(),
  },
  { icon: { name: 'notification' }, title: 'Alerts', onPress: () => {} },
  { icon: { name: 'user' }, title: 'Profile', onPress: () => {} },
];
```

### Telefon Bağlantısıyla {#with-phone-link}

```tsx
const menuItems: BottomMenuItemModel[] = [
  {
    icon: { name: 'calling' },
    title: 'Call Support',
    phone: '+1234567890',
  },
];
```
