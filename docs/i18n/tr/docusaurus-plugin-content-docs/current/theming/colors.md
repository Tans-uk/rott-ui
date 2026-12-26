---
sidebar_position: 2
title: Renkler
description: "Rott UI'ın React Native renk sistemi: default Rottweiler paleti, tone'lar, koyu yüzeyler, outline ve özel renkler."
---

# Renkler

Rott UI, semantik adlandırma ve özel renk desteğiyle kapsamlı bir renk sistemi sunar.

## Default Renk Paleti {#default-color-palette}

Default palet bir Rottweiler'ın tüylerinden gelir: pas rengi, tan ve sıcak siyahlar. Component'ler bu renkleri adıyla okur; `rott.config.ts` içinde birini değiştirdiğinizde tüm component'ler onu izler. Önceki (camgöbeği ve sarı) paleti korumak için bkz. [Önceki renkleri koruyun](/docs/release-notes#keep-the-previous-colours).

### Marka Renkleri {#brand-colors}

```tsx
<Button variant="primary">Primary</Button>      // #A33C08 (Pas)
<Button variant="secondary">Secondary</Button>  // #EBA75E (Tan)
```

### Semantik Renkler {#semantic-colors}

```tsx
<Button variant="danger">Danger</Button>    // #D11F3A (Kırmızı)
<Button variant="success">Success</Button>  // #1C8236 (Yeşil)
<Button variant="warning">Warning</Button>  // #E0A100 (Kehribar)
<Button variant="info">Info</Button>        // #2870B5 (Mavi)
<Button variant="mint">Mint</Button>        // #187A5A (Nane yeşili)
```

### Nötr Renkler {#neutral-colors}

```tsx
<Button variant="grey-900">Dark Grey</Button>   // #1F1915
<Button variant="grey-800">Grey</Button>        // #33291F
<Button variant="grey-200">Light Grey</Button>  // #A2968A
<Button variant="grey-100">Lightest</Button>    // #F3EEE7
<Button variant="white">White</Button>          // #FFFFFF
<Button variant="black">Black</Button>          // #111111
```

### Tone'lar {#tones}

[Tone'lar](/docs/theming/rott-config#tones), `-100` (arka plan), `-800` (ön plan) ve `-700` (solid arka plan) renklerinden oluşur:

| Tone | `-100` | `-800` | `-700` |
|------|--------|--------|--------|
| `primary` | `#F8E2D4` | `#7A2C05` | `#A33C08` |
| `success` | `#D1FAE5` | `#065F46` | `#047857` |
| `warning` | `#FDF1BF` | `#634A00` | `#856300` |
| `danger` | `#FFE3E7` | `#97122B` | `#B8142F` |
| `info` | `#DBEAFE` | `#1E40AF` | `#1D4ED8` |

### Bildirim Renkleri {#notification-colors}

Dört toast renginin hepsi theme'den gelir; bu yüzden `colors` içinde değiştirebilirsiniz:

| Renk | Default |
|-------|---------|
| `success-notification` | `#5CC98A` |
| `danger-notification` | `#D15E53` |
| `warning-notification` | `#FFAD32` |
| `info-notification` | `#4DAFEA` |

### Koyu Yüzeyler {#dark-surfaces}

`Container` default olarak `grey-800` (`#33291F`) rengindedir ve `primary` (`#A33C08`) koyudur: `primary-outline` ile primary renkli metin veya ikonlar üzerinde yalnızca yaklaşık 2,2:1 kontrasta ulaşır (önceki camgöbeği primary, önceki `grey-800` üzerinde yaklaşık 2,8:1 idi). Koyu bir yüzeyde solid `primary` buton (pas rengi üzerinde beyaz metin 6,5:1) ya da tan renkli (`#EBA75E`) `secondary-outline` kullanın; ikincisi yaklaşık 6,9:1'e ulaşır.

```tsx
<Button variant="primary">Save</Button>
<Button variant="secondary-outline">Cancel</Button>
```

### Renk Üzerindeki Metin {#text-on-a-colour}

Renkli bir yüzeydeki metin, ikon ve spinner, `primary`, `secondary`, `danger`, `success`, `warning`, `info`, `mint`, `white`, `grey-100`, `grey-900` ve `grey-800` üzerinde okunaklı kalan (en az 4.5:1) bir renk alır. `secondary`, `warning`, `white` ve `grey-100` üzerinde `grey-900`, diğerlerinde `white` olur. `primary-100` gibi açık tone'lar ve `grey-200` beyaz metin alır, bu orada okunaklı değildir: metnin kendi `variant` ya da `color`'ını verin. Bu, arka planı built-in bir renk olduğunda `Button` (label, ikonlar ve spinner), `Alert`, `InputValidation` ve `Header` için geçerlidir. `Header`; `backgroundColor="transparent"`, `*-outline` arka plan (o da transparent'tır), `defaultBackgroundColor` (bar `grey-800`'dür) ve literal renk ile beyaz içerik korur. Açıkça verilen `color`, `variant` veya ikon `variant`'ı her zaman kazanır.

### Outline Variant'ları {#outline-variants}

Tüm renklerin şeffaf arka planlı outline variant'ları vardır:

```tsx
<Button variant="primary-outline">Primary Outline</Button>
<Button variant="secondary-outline">Secondary Outline</Button>
<Button variant="danger-outline">Danger Outline</Button>
<Button variant="success-outline">Success Outline</Button>
```

### Alpha Variant'ları {#alpha-variants}

Overlay'ler için yarı saydam renkler:

```tsx
<Item backgroundColor="neutral-alpha-900"><Label text="90% opacity" /></Item>
<Item backgroundColor="neutral-alpha-700"><Label text="75% opacity" /></Item>
<Item backgroundColor="neutral-alpha-400"><Label text="40% opacity" /></Item>
<Item backgroundColor="neutral-alpha-200"><Label text="15% opacity" /></Item>
<Item backgroundColor="neutral-alpha-100"><Label text="10% opacity" /></Item>
```

## Özel Renkler {#custom-colors}

Özel renkleri `rott.config.ts` üzerinden ekleyin:

```typescript title="rott.config.ts"
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({
  colors: {
    // Özel renkleriniz
    brandPrimary: '#123456',
    brandSecondary: '#654321',
    accentPurple: '#9b59b6',
    accentOrange: '#e67e22',
    
    // Koyu mod variant'ları
    darkBackground: '#1a1a1a',
    darkSurface: '#2a2a2a',
    
    // Component'e özel
    buttonPrimary: '#a33c08',
    buttonSecondary: '#eba75e',
    inputBorder: '#e0e0e0',
    inputFocus: '#a33c08',
  },
} as const);
```

Ardından autocomplete ile kullanın:

```tsx
<Button variant="brandPrimary">Brand Button</Button>
<Label variant="accentPurple">Purple Text</Label>
<Item backgroundColor="darkBackground"><Label text="Dark Item" /></Item>
<Item borderWidth={1} borderColor="inputBorder"><Label text="Bordered Item" /></Item>
```

### RottProvider'dan Renkler {#colours-from-rottprovider}

`RottProvider`'ın `config.colors`'ı uygulama çalışırken renk verir, örneğin kullanıcının seçtiği bir ayardan. Built-in bir rengin yerini alabilir ve yeni adlar ekleyebilir:

```tsx
<RottProvider config={{ colors: { primary: '#2F6B3A', brandX: '#ABCABC' } }}>
  <YourApp />
</RottProvider>
```

Ad bazında öncelik: theme'in palette'i (library default'ları ya da `rott.config`'iniz `colors` tanımlıyorsa onunkiler), sonra `config.colors`, sonra `rott.config`'te default'tan farklı olan renkler (`rott.config` kazanır). Default ile aynı string olan bir `rott.config` girdisi sayılmaz; bu yüzden `defaultThemeConfig.colors`'ı spread eden bir config provider'ı engellemez. Aynı renk başka biçimde yazılırsa (`rgba(163, 60, 8, 1)` yerine `#A33C08`) sayılır. `config.colors`'ta değeri `undefined` olan bir girdi yok sayılır. Kendi `colors`'ı olan bir `rott.config` yine de default palette'in yerini alır; dışarıda bıraktığı adlar `config.colors` eklemedikçe eksik kalır (bkz. [rott.config](./rott-config.md)).

:::note Canlı bir değişiklik, yeniden render olan yerde görünür
Component'ler theme'i render sırasında okur. `config.colors` değiştiğinde bir component yeni rengi bir sonraki render'ında gösterir; yeniden render olmayan bir component eski rengi korur. Değişikliği her yerde aynı anda uygulamak için `RottProvider`'ın `key`'ini değiştirin: React içeriğini yeniden mount eder, bu da içindeki state'i sıfırlar.
:::

## Component'lerde Renk Kullanımı {#color-usage-in-components}

### Button {#button}

```tsx
<Button variant="primary">Primary</Button>
<Button variant="danger">Delete</Button>
<Button variant="success">Confirm</Button>
<Button backgroundColor="brandPrimary" color="white">Custom</Button>
```

### Label {#label}

```tsx
<Label text="Title" variant="grey-900" />
<Label text="Error" variant="danger" />
<Label text="Success" variant="success" />
```

### Icon {#icon}

```tsx
<Icon name="star" variant="warning" />
<Icon name="tick" variant="success" />
<Icon name="remove-big" variant="danger" />
```

### Alert {#alert}

```tsx
<Alert size="full" variant="danger" text="Error message" />
<Alert size="full" variant="success" text="Success message" />
<Alert size="full" variant="warning" text="Warning message" />
<Alert size="full" variant="info" text="Info message" />
```

## Renk Utility'leri {#color-utilities}

### themeConfig {#themeconfig}

Bir rengin değerini adıyla okuyun. `RottProvider` `themeConfig`'i güncellediği için render sırasında okuyun:

```tsx
import { themeConfig } from '@tansuk/rott-ui';

function Banner() {
  return <View style={{ backgroundColor: themeConfig.colors.primary }} />;
}
```

### resolveTone {#resolvetone}

Bir [tone](/docs/theming/rott-config#tones) için uyumlu arka plan ve metin rengini alın:

```tsx
import { resolveTone } from '@tansuk/rott-ui';

const { background, foreground } = resolveTone('success', 'solid');
```

## Erişilebilirlik {#accessibility}

Erişilebilirlik için yeterli renk kontrastı sağlayın:

- **Normal metin**: 4.5:1 kontrast oranı
- **Büyük metin**: 3:1 kontrast oranı
- **Etkileşimli öğeler**: 3:1 kontrast oranı

Her default renk beyaz üzerinde bunları karşılamaz. Oranlar için bkz. [Renk Kontrastı](/docs/guides/accessibility#color-contrast).

## En İyi Uygulamalar {#best-practices}

### Yapılması Gerekenler ✅ {#dos-}

- Semantik renkler kullanın (hatalar için danger, onaylar için success)
- Marka renklerini rott.config.ts içinde tanımlayın
- Renkleri hem açık hem koyu modda test edin
- Erişilebilirlik için yeterli kontrast sağlayın

### Yapılmaması Gerekenler ❌ {#donts-}

- Çok fazla özel renk kullanmayın (tutarlı kalın)
- Component'lerde hex değerlerini hardcode etmeyin
- Renk körü kullanıcılarla test etmeyi unutmayın
- Rengi tek gösterge olarak kullanmayın (ikon/metin ekleyin)

## Sonraki Adımlar {#next-steps}

- **[Tipografi](/docs/theming/typography)** - Font config'i
- **[Spacing](/docs/theming/spacing)** - Spacing sistemi
- **[rott.config.ts](/docs/theming/rott-config)** - Kapsamlı config rehberi
