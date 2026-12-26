---
sidebar_position: 3
title: Header
description: "Header; logo, başlık, geri butonu ve sol/sağ aksiyon ikonları sunan bir React Native navigation bar'ıdır."
---

# Header

Header component'i; logo, başlık ve aksiyon butonları içeren bir navigation bar sağlar.

## Özellikler {#features}

- 🎨 Logo desteği
- 📝 Başlık gösterimi
- 🔘 Sol/sağ aksiyonlar
- 🔙 Geri butonu
- 📏 Özel yükseklik

## Temel Kullanım {#basic-usage}

```tsx
import { Header } from '@tansuk/rott-ui';

<Header title="My Screen" />
```

## Logo ile {#with-logo}

`logo` bir görselin adıdır; burada [asset auto-discovery](/docs/theming/rott-config#asset-auto-discovery) ile kaydedilmiş `company-logo.png`.

```tsx
<Header height={40} logo="company-logo" />
```

## Renkler {#colours}

Başlık, alt başlık ve ikonlar default olarak beyazdır. `primary`, `secondary`, `danger`, `success`, `warning`, `info`, `mint`, `white`, `grey-100`, `grey-900` ve `grey-800` üzerinde okunaklı olan rengi (en az 4.5:1) alırlar: `secondary`, `warning`, `white` ve `grey-100` üzerinde koyu, diğerlerinde beyaz. `primary-100` gibi açık tone'lar ve `grey-200` beyaz alır, bu orada okunaklı değildir: başlığın kendi `variant`'ını (ve ikonların `variant`'ını) verin. `backgroundColor="transparent"`, `*-outline` arka plan (o da transparent'tır), `defaultBackgroundColor` (bar, `backgroundColor` ne derse desin `grey-800`'dür) ya da `"#123456"` gibi literal bir renkle beyaz kalırlar. Bir ikondaki `variant` ya da başlıktaki `variant` veya `color` her zaman kazanır.

```tsx
<Header title="Home" backgroundColor="secondary" />
```

## Aksiyonlarla {#with-actions}

```tsx
<Header
  title="Settings"
  leftElement={<Icon name="burgermenu" width={24} height={24} />}
  rightElement={<Icon name="settings" width={24} height={24} />}
/>
```

## Birden Fazla İkon {#multiple-icons}

`leftIcon` ve `rightIcon` birer ikon alır. Daha fazlası için kendi element'inizi verin:

```tsx
<Header
  title="Messages"
  leftIcon={{ name: 'arrow-left', onPress: () => navigation.goBack(), accessibilityLabel: 'Back' }}
  rightElement={
    <Item row gap={16}>
      <Pressable onPress={() => {}}>
        <Icon name="search" width={24} height={24} />
      </Pressable>
      <Pressable onPress={() => {}}>
        <Icon name="menu-dot" width={24} height={24} />
      </Pressable>
    </Item>
  }
/>
```

## Kapatma Butonu {#close-button}

Header'ın kapatma prop'u yoktur; `onPress` verilmiş bir ikon kullanın:

```tsx
<Header
  title="Modal Title"
  rightIcon={{ name: 'remove-big', onPress: () => navigation.goBack(), accessibilityLabel: 'Kapat' }}
/>
```

## Erişilebilirlik {#accessibility}

Başlık header rolü taşır; ekran okuyucular doğrudan ona atlayabilir.

Basılabilen her ikon buton olarak okunur: geri kontrolü ve `onPress` verilmiş `leftIcon` ya da
`rightIcon`. `onPress`'i ve `accessibilityLabel`'ı olmayan bir ikon ekran okuyuculardan gizlenir;
`accessibilityLabel`'ı varsa o adla okunur ve buton değildir. Hiçbir şey çizmeyen, bir `rightElement`
yanındaki sağ slot her zaman gizlidir.

- Geri kontrolünün adı çevrilmiş "Back" / "Geri" metnidir ve `RottProvider`'da ayarlanan dili izler.
- İkonun metni yoktur; bu yüzden `leftIcon` ve `rightIcon`'a `accessibilityLabel` verin. Label içindeki
  görsele değil, basılabilen kontrole gider. Solda geri kontrolünün default adının da yerine geçer. Development'ta adı olmayan basılabilir bir ikon `[rott-ui] Header:`
  uyarısı yazar.

```tsx
<Header
  title="Gelen Kutusu"
  leftIcon={{ name: 'burgermenu', onPress: openDrawer, accessibilityLabel: 'Menü' }}
  rightIcon={{ name: 'search', onPress: openSearch, accessibilityLabel: 'Ara' }}
/>
```

## Büyük sistem yazısı {#large-system-text}

Sistem yazı boyutu büyütüldüğünde (iOS Larger Text, Android Font size) başlık ve alt başlık
boyutlarının en çok 1,3 katına kadar büyür; böylece header'ın sabit yüksekliğinde bütün kalırlar.
Sınırı uygulamanın tamamı için
[`layout.barMaxFontSizeMultiplier`](/docs/theming/rott-config#layout) ile, tek bir label için ise
onunla birlikte `maxFontSizeMultiplier` vererek değiştirin:

```tsx
<Header title={{ text: 'Orders', maxFontSizeMultiplier: 1.6 }} />
```

Bir [Modal](./modal.md)'ın header'ı da bir `Header`'dır; bu yüzden bir sheet'in başlığı aynı sınıra
uyar. Varsayılan yazı boyutunda sığmayan bir başlık yine "..." ile biter.

## iPhone Duo {#iphone-duo}

Kapalı ya da açık ve yatay tutulan bir iPhone Duo'da geri kontrolü, `leftIcon` ve `rightIcon`, saran
[Container](./container.md#iphone-duo)'ın yanındaki bar'a taşınır. Handler'larını, etiketlerini ve
`testID`'lerini korurlar.

- Başlık, alt başlık, logo, `children`, `leftElement` ve `rightElement` içeriğin üstündeki satırda
  kalır. Orada hiçbir şey kalmadığında satır çizilmez.
- Bir `BottomMenu` varsa bar onun arka planını alır, yoksa Header'ınkini; Header'ınki verilmemişse ya
  da saydamsa Container'ınkini. Kendi `variant`'ı olmayan bir ikon rengini bu arka plandan alır: arka
  plan bir theme renk adıysa ona eşlik eden metin rengini (`white`, `grey-100`, `secondary` ve
  `warning` üzerinde koyu, diğerlerinde beyaz); düz bir renk değeriyse beyaz, `"#FFFFFF"` gibi açık
  bir değerde de. Rengi belirlemek için arka plana bir theme renk adı verin ya da ikona bir `variant`
  verin: `rightIcon={{ name: 'search', variant: 'grey-900' }}`.
- Bar yalnız ekranın en dıştaki Container'ındadır. Onun içindeki bir Container'da, bir
  [Content](./content.md) içinde ya da bir [Modal](./modal.md)'da olan Header yatay kalır.
- Container içindeki, React Native'in kendi `Modal`'ında ya da bir portal'da butonlar modal'ın
  arkasındaki bar'a gider ve onlara ulaşılamaz. O Header'a `sideBar='off'` verin: butonlar Header'da
  kalır ve Header geri butonunu hiçbir [TwoPane](./two-pane.md#back)'e ödünç vermez. O modal şeridi de
  kaplar; içeriğine inset'ler kadar padding verin. Örnek için
  [rehbere](/docs/guides/iphone-duo#which-bars-move) bakın.
- Bütün bar'ları yatay tutmak ve sistemin dikey bar'ını kapatmak için
  [`layout.sideBar`](/docs/theming/rott-config#layout) değerini `'off'` yapın.

## Props {#props}

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `title` | `string \| LabelProps` | - | Header başlığı |
| `height` | `number` | `56` | Header yüksekliği |
| `back` | `boolean` | `false` | Solda bir geri kontrolü gösterir |
| `goBackFunction` | `() => void` | theme config'indeki `goBack` | Geri kontrolüne basıldığında çağrılır |
| `preventGoBack` | `boolean` | `false` | Geri kontrolünün navigate etmesini engeller |
| `logo` | `ImageTypes` | - | Logo görselinin adı; başlığın yerine gösterilir |
| `leftElement` | `ReactNode` | - | Sol element |
| `rightElement` | `ReactNode` | - | Sağ element |
| `leftIcon` | `HeaderIconProps` | - | Sol ikon; isteğe bağlı `onPress` ve `accessibilityLabel` alır |
| `rightIcon` | `HeaderIconProps` | - | Sağ ikon; isteğe bağlı `onPress` ve `accessibilityLabel` alır |
| `sideBar` | `'auto' \| 'off'` | `'auto'` | iPhone Duo'da `'off'` butonları bu Header'da tutar. Bkz. [iPhone Duo](#iphone-duo) |

## Örnekler {#examples}

### Navigation Header'ı {#navigation-header}

```tsx
<Header
  title="Home"
  leftIcon={{ name: 'burgermenu', onPress: () => navigation.openDrawer(), accessibilityLabel: 'Menu' }}
  rightIcon={{ name: 'notification', onPress: () => {}, accessibilityLabel: 'Notifications' }}
/>
```

### Modal Header'ı {#modal-header}

```tsx
<Header
  title="Edit Profile"
  leftIcon={{ name: 'remove-big', onPress: () => Modal.hideModal(EDIT_PROFILE_MODAL_ID), accessibilityLabel: 'Close' }}
  rightIcon={{ name: 'tick', onPress: handleSave, accessibilityLabel: 'Save' }}
/>
```
