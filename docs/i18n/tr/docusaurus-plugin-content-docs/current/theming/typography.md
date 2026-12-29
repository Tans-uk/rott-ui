---
sidebar_position: 3
title: Tipografi
description: "Rott UI tipografisi: font boyutları, rolleri ve kalınlıkları, paketle gelen Public Sans ve React Native'de özel font'lar."
---

# Tipografi

Rott UI; önceden tanımlı font boyutları, rolleri ve kalınlıklarıyla responsive bir tipografi sistemi sunar.

## Font Boyutları {#font-sizes}

### Önceden Tanımlı Boyutlar {#predefined-sizes}

```tsx
<Label text="Extra Small" fontSize="xs" />   // 10px
<Label text="Small" fontSize="sm" />          // 12px
<Label text="Medium" fontSize="md" />         // 14px (default)
<Label text="Large" fontSize="lg" />          // 16px
<Label text="Extra Large" fontSize="xl" />    // 18px
<Label text="2X Large" fontSize="xxl" />      // 24px
<Label text="3X Large" fontSize="xxxl" />     // 36px
```

### Responsive Boyutlandırma {#responsive-sizing}

Font boyutları küçük ekranlar (< 380px genişlik) için otomatik olarak ayarlanır:

| Boyut | Normal | Küçük Ekran |
|------|--------|--------------|
| xs | 10px | 8px |
| sm | 12px | 10px |
| md | 14px | 12px |
| lg | 16px | 14px |
| xl | 18px | 16px |
| xxl | 24px | 22px |
| xxxl | 36px | 34px |

### Config'de tanımlı font-size token'ları {#configured-font-size-tokens}

`fontSize`, herhangi bir sayısal değerin yanı sıra [`rott.config.ts`](/docs/theming/rott-config) dosyanızdaki `fontSizes` map'inde tanımlı her token'ı da kabul eder (örneğin `2xl`, `3xl` veya kendi özel key'leriniz). Orada tanımladığınız token'lar runtime'da resolve edilir; `fontSizes` içinde built-in bir key'i (örn. `md`) override etmek, onu `Label`'ın kullanıldığı her yerde günceller. Built-in key'ler, küçük ekranlara özgü responsive boyutlandırmalarını korur.

### Özel Font Boyutları {#custom-font-sizes}

Component seviyesinde override edin:

```tsx
<Label text="Custom Size" style={{ fontSize: 20 }} />
```

## Font Aileleri {#font-families}

### Font Rolleri {#font-roles}

Component'ler bir font dosyasının adını vermez; bir **rol** adı verir ve theme'deki `fontFamilies` her rolü bir font'a eşler. Rott UI iki font ile gelir; ikisi de SIL Open Font License altındadır ve Türkçe karakterleri (`ş ğ ı İ ç ö ü`) içerir:

- Metin için **Public Sans**.
- Display metin için **Bricolage Grotesque** ExtraBold.

| Rol | Default font | Kullanıldığı yer |
|------|--------------|----------|
| `light` | `PublicSans-Light` | `fontWeight` 100 ile 300 |
| `regular` | `PublicSans-Regular` | `fontWeight` 400 |
| `medium` | `PublicSans-Medium` | `Label` varsayılanı, `fontWeight` 500 |
| `semiBold` | `PublicSans-SemiBold` | `fontWeight` 600 ve `'normal'` |
| `bold` | `PublicSans-Bold` | `Button` label'ı, `Header` başlığı, `fontWeight` 700 ve `'bold'` |
| `extraBold` | `PublicSans-ExtraBold` | `fontWeight` 800 ve 900 |
| `display` | `BricolageGrotesque-ExtraBold` | Varsayılan olarak hiçbiri; `fontFamily="display"` ile açılır |

`display` isteğe bağlıdır: hiçbir component kendiliğinden ona geçmez, bu yüzden layout'lar kaymaz.

### Font Ailelerini Kullanma {#using-font-families}

```tsx
<Label text="Regular" fontFamily="regular" />
<Label text="Bold" fontFamily="bold" />
<Label text="Big headline" fontFamily="display" fontSize="3xl" />
```

Rol olmayan bir ad olduğu gibi kullanılır; `fontFamily="Inter-Black"` uygulamanıza eklediğiniz `Inter-Black` font'unu ister.

### Font'ları Uygulamanıza Bağlayın {#link-the-fonts-to-your-app}

Font dosyaları paketin içinde, `node_modules/@tansuk/rott-ui/src/assets/fonts` klasöründedir. React Native bunları kendiliğinden yüklemez: bağlamayan bir uygulama sistem font'unu gösterir. Yedi `.ttf` dosyasını bağlayın (`PublicSans-Light`, `-Regular`, `-Medium`, `-SemiBold`, `-Bold`, `-ExtraBold` ve `BricolageGrotesque-ExtraBold`). Rollerin kullandığı font adı, dosya adıdır.

**`react-native-asset` ile.** `.ttf` dosyalarını projenizde bir klasöre kopyalayın (örneğin `assets/fonts`), klasörü `react-native.config.js` içine yazın ve aracı çalıştırın:

```js title="react-native.config.js"
module.exports = {
  assets: ['./assets/fonts'],
};
```

```bash
npx react-native-asset
```

Araç dosyaları native projelere kopyalar ve bağladıklarının bir manifest'ini tutar (bkz. [dokümantasyonu](https://github.com/unimonkiez/react-native-asset)). Font'ların geldiğini Xcode'da ve APK'da kontrol edin.

**Dosyaları kopyalamadan.** Bu repository'deki [örnek uygulama](https://github.com/Tans-uk/rott-ui/tree/development/examples/consumer-app) native build'leri paket klasörüne yönlendirir; böylece binary dosyalar tek yerde durur:

- iOS: yedi dosyayı Xcode projesine referans olarak ekleyin (Add Files to ..., "Copy items if needed" kapalı, uygulama target'ının Resources'una), ardından adlarını `Info.plist` içine yazın:

  ```xml title="ios/YourApp/Info.plist"
  <key>UIAppFonts</key>
  <array>
    <string>BricolageGrotesque-ExtraBold.ttf</string>
    <string>PublicSans-Bold.ttf</string>
    <string>PublicSans-ExtraBold.ttf</string>
    <string>PublicSans-Light.ttf</string>
    <string>PublicSans-Medium.ttf</string>
    <string>PublicSans-Regular.ttf</string>
    <string>PublicSans-SemiBold.ttf</string>
  </array>
  ```

- Android: dosyaları build sırasında APK'nın `assets/fonts` klasörüne kopyalayın. Android'de font adı dosya adıdır.

  ```groovy title="android/app/build.gradle"
  def rottFontsDir = layout.buildDirectory.dir("generated/rott-fonts")
  tasks.register("copyRottFonts", Copy) {
      from("${rootDir}/../node_modules/@tansuk/rott-ui/src/assets/fonts") { include "*.ttf" }
      into(rottFontsDir.map { it.dir("fonts") })
  }
  tasks.configureEach { task -> if (task.name == "preBuild") task.dependsOn("copyRottFonts") }

  android {
      sourceSets { main { assets.srcDir(rottFontsDir.get().asFile) } }
  }
  ```

Bağladıktan sonra native uygulamayı yeniden build edin; Metro tek başına font'ları almaz.

### Özel Fontlar {#custom-fonts}

Kendi font'larınızı aynı şekilde bağlayın, ardından `fontFamilies` ile rolleri onlara eşleyin. Tüm component'ler bu eşlemeye uyar; vermediğiniz rol default'unu korur:

```typescript title="rott.config.ts"
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({
  fontFamilies: {
    medium: 'Inter-Medium',
    bold: 'Inter-Bold',
  },
} as const);
```

Key'ler yukarıdaki rollerdir; kit en çok `medium` ve `bold` kullanır. `fontFamilies`'i `RottProvider` config'inde de verebilirsiniz; key bazında `rott.config` kazanır. Rollerin yalnızca bir kısmını eşlemek serbesttir; ancak o zaman uygulamanın hem kendi font'larına hem de eşlemediği roller için Public Sans dosyalarına ihtiyacı olur.

Tek bir metin için font'u `style` ile verin:

```tsx
<Label text="Custom font" style={{ fontFamily: 'Inter-Black' }} />
```

## Font Kalınlıkları {#font-weights}

### Font Kalınlığını Kullanma {#using-font-weight}

```tsx
<Label text="Light" fontWeight={300} />
<Label text="Regular" fontWeight={400} />
<Label text="Medium" fontWeight={500} />
<Label text="Semi bold" fontWeight="normal" />
<Label text="Bold" fontWeight="bold" />
```

### Font Kalınlığı Eşlemesi {#font-weight-mapping}

`fontFamily` verilmediğinde `fontWeight` rolü seçer. İkisi de verilmeyen bir `Label` `medium` kullanır. `fontFamily` her zaman `fontWeight`'e üstün gelir.

| `fontWeight` | Rol | Font |
|------|------|------|
| `100`, `200`, `300` | `light` | `PublicSans-Light` |
| `400` | `regular` | `PublicSans-Regular` |
| `500` | `medium` | `PublicSans-Medium` |
| `600`, `'normal'` | `semiBold` | `PublicSans-SemiBold` |
| `700`, `'bold'` | `bold` | `PublicSans-Bold` |
| `800`, `900` | `extraBold` | `PublicSans-ExtraBold` |

## Tipografi Ölçeği {#typography-scale}

### Başlıklar {#headings}

```tsx
<Label text="H1 Heading" fontSize="xxxl" fontWeight="bold" />
<Label text="H2 Heading" fontSize="xxl" fontWeight="bold" />
<Label text="H3 Heading" fontSize="xl" fontWeight="bold" />
<Label text="H4 Heading" fontSize="lg" fontWeight="bold" />
```

### Gövde Metni {#body-text}

```tsx
<Label text="Body Large" fontSize="lg" />
<Label text="Body Medium" fontSize="md" />
<Label text="Body Small" fontSize="sm" />
```

### Açıklama Metinleri {#captions}

```tsx
<Label text="Caption" fontSize="xs" variant="grey-800" />
```

## Harf Aralığı {#letter-spacing}

Özel harf aralığı ekleyin:

```tsx
<Label text="Tight" letterSpacing={-0.5} />
<Label text="Normal" letterSpacing={0} />
<Label text="Wide" letterSpacing={2} />
```

## Metin Style'ları {#text-styles}

### Vurgu {#emphasis}

```tsx
<Label text="Bold Text" fontWeight="bold" />
<Label text="Medium Text" fontWeight={600} />
<Label text="Light Text" fontWeight={400} />
```

### Hizalama {#alignment}

```tsx
<Label text="Left" style={{ textAlign: 'left' }} />
<Label text="Center" textCenter />
<Label text="Right" style={{ textAlign: 'right' }} />
```

### Kırpma {#truncation}

```tsx
<Label 
  text="Long text that will be truncated with ellipsis"
  numberOfLines={1}
/>
```

## Component'lerde Tipografi {#typography-in-components}

### Button {#button}

```tsx
<Button fontSize="lg" fontWeight="bold">
  Large Bold Button
</Button>
```

### Input {#input}

```tsx
<Input
  name="email"
  type="email"
  label={{
    text: "Email",
    size: "lg",
    fontFamily: "bold",
  }}
/>
```

## En İyi Uygulamalar {#best-practices}

### Yapılması Gerekenler ✅ {#dos-}

- Tutarlılık için önceden tanımlı font ölçeğini kullanın
- Semantik boyutlar kullanın (başlıklar için lg, gövde metni için md)
- Tipografiyi farklı ekran boyutlarında test edin
- Okunabilir satır yükseklikleri sağlayın

### Yapılmaması Gerekenler ❌ {#donts-}

- Tek bir ekranda çok fazla font boyutu kullanmayın
- Aşırı harf aralığı kullanmayın
- Çok fazla font ailesini bir arada kullanmayın
- Küçük cihazlarda test etmeyi unutmayın

## Erişilebilirlik {#accessibility}

- Minimum font boyutu: gövde metni için 12px
- Yeterli satır yüksekliği: gövde metni için 1.5
- Boyut ve kalınlıkla net bir hiyerarşi
- İyi kontrast oranları

## Sonraki Adımlar {#next-steps}

- **[Renkler](/docs/theming/colors)** - Renk sistemi
- **[Spacing](/docs/theming/spacing)** - Spacing sistemi
- **[rott.config.ts](/docs/theming/rott-config)** - Özel config
