---
sidebar_position: 4
title: rott.config.ts
description: "rott.config.ts ile React Native için type-safe theme config'i: renkler, tone'lar ve asset'ler için autocomplete."
---

# rott.config.ts

`rott.config.ts` dosyası, özel theme'iniz için tam TypeScript autocomplete desteğine sahip, Tailwind tarzı bir config sistemi sunar.

## Neden rott.config.ts? {#why-rottconfigts}

- ✅ **Type-safe**: Tam TypeScript autocomplete desteği
- ✅ **Merkezi**: Tek doğruluk kaynağı
- ✅ **Autocomplete**: Özel renkleriniz IDE'de görünür
- ✅ **Compile-time**: Hataları runtime'dan önce yakalayın

## Kurulum {#setup}

### Adım 1: rott.config.ts Oluşturun {#step-1-create-rottconfigts}

Proje kök dizininizde bir `rott.config.ts` dosyası oluşturun:

```typescript title="rott.config.ts"
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({
  colors: {
    brandPrimary: '#123456',
    brandSecondary: '#654321',
    brandAccent: '#ff00aa',
    customButton: '#00ff00',
    customBackground: '#f5f5f5',
  },
} as const);
```

:::note
`defineRottConfig`'i package root'undan değil, `@tansuk/rott-ui/config`'den import edin.
Root entry'ye, initialization henüz bitmeden yeniden girilebilir (require cycle
`index → theme → require('rott.config') → index`); ayrı `/config`
subpath'i bunu önler.
:::

### Adım 2: TypeScript Path Mapping Ekleyin {#step-2-add-typescript-path-mapping}

IDE'nin modülü resolve edebilmesi için path mapping'i `tsconfig.json` dosyanıza ekleyin:

```json title="tsconfig.json"
{
  "compilerOptions": {
    "paths": {
      "rott.config": ["./rott.config.ts"]
    }
  }
}
```

:::caution TypeScript path'leri yalnızca compile-time'da geçerlidir
`tsconfig.json` path mapping'i IDE autocomplete'i ve type checking sağlar, ancak runtime'da **çalışmaz**. Metro/Babel, `rott.config`'i yalnızca `tsconfig.json` path'lerine bakarak resolve edemez. Aşağıdaki **Adım 2b**'yi de tamamlamanız gerekir.
:::

### Adım 2b: Babel Module Resolver Ekleyin (Runtime) {#step-2b-add-babel-module-resolver-runtime}

Metro'nun `rott.config`'i bundle sırasında resolve edebilmesi için `babel-plugin-module-resolver`'ı kurun:

```bash npm2yarn
npm install babel-plugin-module-resolver --save-dev
```

Alias'ı `babel.config.js` dosyanıza ekleyin:

```js title="babel.config.js"
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        alias: {
          'rott.config': './rott.config.ts',
        },
        extensions: ['.ts', '.tsx', '.js', '.json'],
      },
    ],
    'react-native-reanimated/plugin', // Mutlaka en sonda olmalı!
  ],
};
```

:::warning Plugin Sırası
`react-native-reanimated/plugin` **her zaman** son plugin olmalıdır. `module-resolver`'ı ve diğer tüm plugin'leri ondan önce yerleştirin. Tam plugin sırası için [Kurulum - Babel Plugin'leri](/docs/getting-started/installation#babel-module-resolver) bölümüne bakın.
:::

### Adım 3: Özel Theme'inizi Kullanın {#step-3-use-your-custom-theme}

Artık özel renkleriniz tam autocomplete desteğine sahip:

```tsx
import { Button, Label } from '@tansuk/rott-ui';

<Button variant="brandPrimary">Primary Button</Button>
<Button variant="brandSecondary">Secondary Button</Button>
<Button variant="customButton">Custom Button</Button>
<Label variant="brandAccent">Accent Text</Label>
```

## Config Seçenekleri {#configuration-options}

### Renkler {#colors}

Default paleti genişleten özel renkler tanımlayın:

```typescript
export const config = defineRottConfig({
  colors: {
    // Marka renkleriniz
    brandPrimary: '#a33c08',
    brandSecondary: '#eba75e',
    brandAccent: '#1c8236',
    
    // Component'e özel renkler
    buttonPrimary: '#0098b8',
    buttonSecondary: '#f5bb00',
    
    // Semantik renkler
    errorRed: '#d11f3a',
    successGreen: '#1c8236',
    warningOrange: '#e0a100',
    
    // Arka plan renkleri
    backgroundLight: '#ffffff',
    backgroundDark: '#1a1a1a',
    
    // Metin renkleri
    textPrimary: '#1f1915',
    textSecondary: '#a2968a',
  },
} as const);
```

### Görseller {#images}

Rott UI dört görsel ile gelir: `rott-happy`, `rott-sad`, `rott-curious` ve `rott-asleep` (bkz. [Image](/docs/components/image#bundled-images)). Theme'inize kendi görsellerinizi ekleyin:

```typescript
export const config = defineRottConfig({
  colors: { /* ... */ },
  images: {
    logo: require('./assets/logo.png'),
    background: require('./assets/background.png'),
    placeholder: require('./assets/placeholder.png'),
  },
} as const);
```

Ardından bunları component'lerde kullanın:

```tsx
<Image name="logo" width={100} height={100} />
<Header logo="logo" />
```

:::tip Sıfır config alternatifi: Asset Auto-Discovery
Görselleri ve ikonları elle tanımlamak yerine **Asset Auto-Discovery** kullanabilirsiniz. `withRottAssets()` wrapper'ını Metro config'inize ekleyin ve dosyaları `src/assets/images/` veya `src/assets/icons/svg/` klasörüne bırakın. Dosyalar otomatik olarak taranır ve dosya adlarıyla kullanılabilir hale gelir (örn. `my-logo.png` → `name="my-logo"`). Aşağıdaki [Asset Auto-Discovery](#asset-auto-discovery) bölümüne bakın.
:::

### İkonlar {#icons}

Özel SVG ikonları ekleyin:

:::warning SVG Transformer Gerekli
Özel SVG ikonları için `react-native-svg-transformer`'ın kurulu olması ve Metro config'inizin SVG ayarlarını içermesi gerekir. Bu olmadan `require('./path/to/icon.svg')` runtime'da hata verir. Kurulum adımları için [Kurulum - SVG Icon Desteği](/docs/getting-started/installation#configure-svg-icon-support) bölümüne bakın.
:::

```typescript
export const config = defineRottConfig({
  colors: { /* ... */ },
  icons: {
    customIcon: require('./assets/icons/custom.svg'),
    brandIcon: require('./assets/icons/brand.svg'),
  },
} as const);
```

Bunları built-in ikonlar gibi kullanın:

```tsx
<Icon name="customIcon" width={24} height={24} />
<Button leftIcon={{ name: 'brandIcon', width: 20, height: 20 }}>
  Button with Custom Icon
</Button>
```

### Tone'lar {#tones}

**Tone**, [Badge](/docs/components/badge) gibi component'lerin kullandığı, dört renk slot'undan oluşan adlandırılmış bir settir. Hiçbir şey statik değildir: bir renk değerini değiştirebilir, bir slot'u başka bir renge yönlendirebilir ya da kendi tone'unuzu ekleyebilirsiniz.

Her slot bir tema renk adı ya da literal bir renk taşır. Literal renkler hex (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`), `rgb()`/`rgba()`, `hsl()`/`hsla()` veya `transparent` olabilir. `red` gibi adlandırılmış CSS renkleri literal sayılmaz.

#### Varsayılan tone'lar {#default-tones}

| Tone | `background` | `foreground` | `solidBackground` | `solidForeground` |
|---|---|---|---|---|
| `neutral` | `grey-100` | `grey-900` | `grey-200` | `grey-900` |
| `primary`, `success`, `warning`, `danger`, `info` | `<tone>-100` | `<tone>-800` | `<tone>-700` | `white` |

`background` ve `foreground` `soft` appearance'ta, `solidBackground` ve `solidForeground` `solid` appearance'ta kullanılır. Solid neutral, varsayılan koyu ekranlarda görünür kalması için `grey-200` ve `grey-900` kullanır. Varsayılan palette, beş renkli tone için `-100`, `-700` ve `-800` renklerini içerir.

#### Renk değerini değiştirme {#changing-a-colour-value}

Tone'lar renk adlarına işaret eder; bu yüzden `colors` içindeki bir rengi değiştirmek onu kullanan tüm badge'leri değiştirir:

```typescript
export const config = defineRottConfig({
  colors: {
    'success-100': '#E6F7EC',
    'success-700': '#15803D',
    'success-800': '#14532D',
  },
} as const);
```

Bir tone'un convention rengini (örneğin `success-100`) değiştirmek için onu `rott.config` içindeki `colors`'ta tanımlayın ya da slot'u `tones` ile yeniden yönlendirin. `RottProvider`'ın `config.colors`'ı da onu verebilir, yeter ki `rott.config` o rengi kendisi değiştirmesin; bkz. [RottProvider'dan Renkler](./colors.md#colours-from-rottprovider).

#### Slot'u yeniden yönlendirme {#repointing-a-slot}

Herhangi bir tone'un slot'unu başka bir renge yönlendirmek için `tones` kullanın. Ayarlamadığınız slot'lar varsayılanını korur:

```typescript
export const config = defineRottConfig({
  tones: {
    danger: { solidBackground: 'danger-800' },
  },
} as const);
```

#### Özel tone ekleme {#adding-a-custom-tone}

Yeni bir tone geçerli bir `tone` değeri olur ve TypeScript'te autocomplete'e girer:

```typescript
export const config = defineRottConfig({
  tones: {
    vip: {
      background: '#FFF7D6',
      foreground: '#7A5B00',
      solidBackground: 'secondary',
      solidForeground: 'black',
    },
  },
} as const);
```

```tsx
<Badge label="VIP" tone="vip" />
<Badge label="VIP" tone="vip" appearance="solid" />
```

Özel bir tone yalnızca bazı slot'ları ayarlayabilir. Ayarlanmayan slot'lar uyarı verilmeden `neutral`'dan doldurulur. Özel bir tone her iki solid slot'unu da ayarlamalıdır: ayarlanmayan `solidForeground`, neutral'ın koyu metnine fallback yapar ve koyu bir `solidBackground` üzerinde okunamaz olabilir.

`tone` type seviyesinde herhangi bir string kabul eder: built-in ve `rott.config` tone'ları autocomplete'e girer, bilinmeyen bir isim ise development'ta uyarıyla birlikte neutral olarak render edilir.

Slot başına öncelik: built-in varsayılanlar, sonra `RottProvider`'a verilen `config.tones`, sonra `rott.config` içindeki `tones` (`rott.config` kazanır).

#### Fallback kuralları {#fallback-rules}

Tone'lar render anında çözülür; bu yüzden bir badge hiçbir zaman eksik renkle render edilmez:

- Ne tema renk adı ne de geçerli bir literal renk olan slot değeri eksik sayılır. Built-in tone'lar o slot için Rott-UI'ın kendi rengine, özel tone'lar `neutral`'a fallback yapar. Uygulamanın kendi koyduğu eksik bir renk (örneğin `sucess-700` gibi bir yazım hatası) development'ta bir uyarı loglar. Palette'inizde bulunmayan bir kütüphane varsayılanı (örneğin `white` ya da `<tone>-700`) sessizce fallback yapar.
- Bilinmeyen bir tone `neutral` olarak render edilir ve development'ta bir uyarı loglanır.

:::note Kendi `colors`'ınız varsayılan palette'in yerini alır
`rott.config` içinde `colors` tanımlarsanız varsayılan palette değiştirilir; bu yüzden `success-700` gibi key'ler eksik olabilir. Bu durumda solid badge'ler uyarı olmadan fallback rengi kullanır. Kendi marka tonunuzu kullanmak için `-700` renklerini tanımlayın ya da `tones` içinde `solidBackground`'u yeniden yönlendirin.
:::

#### Kodda tone çözme {#resolving-a-tone-in-code}

`resolveTone(tone, appearance)` paket kökünden export edilir ve Badge ile aynı kuralları kullanarak `{ background, foreground }` değerlerini somut renkler olarak döndürür:

```tsx
import { resolveTone } from '@tansuk/rott-ui';

const { background, foreground } = resolveTone('success', 'solid');
```

### Modal {#modal}

`modal` bölümü, [Modal](/docs/components/modal) sheet'leri için uygulama genelinde varsayılanları belirler. Her alan, tek bir modal'a verilen ilgili prop ile override edilir.

```typescript title="rott.config.ts"
export const config = defineRottConfig({
  modal: {
    sheetRadius: 16,
    handleVariant: 'pill',
  },
});
```

| Alan | Tip | Default | Açıklama |
|------|-----|---------|----------|
| `sheetRadius` | `number` | `24` | Bottom sheet'in üst köşe radius'u. |
| `handleVariant` | `'strip' \| 'pill'` | `'strip'` | Sheet handle'ının görünümü. |

Bir alanı verip diğerini boş bırakabilirsiniz: verilmeyen alan varsayılanını korur. `showHandle` modal başınadır, config'in parçası değildir.

Alan başına öncelik: library varsayılanı, sonra `RottProvider`'a verilen `config.modal`, sonra `rott.config` içindeki `modal` (`rott.config` kazanır). Built-in varsayılana eşit bir `rott.config` değeri (`sheetRadius` için `24`, `handleVariant` için `'strip'`) yok sayılır; bu yüzden `RottProvider` `config.modal` değeri onun önüne geçer, tone'larda olduğu gibi. Böylece varsayılanları spread eden bir config, `RottProvider`'a verilen değerleri engellemez.

### Layout {#layout}

`layout` bölümü, pencerenin yanında kendi kontrolleri için bir şerit ayıran cihazlarda bar'ların nereye gideceğini belirler; iPhone Duo kapalıyken ya da açık ve yatay tutulurken böyle bir şerit ayırır. Bar'lardaki label'ların sistem yazı boyutuyla ne kadar büyüyeceğini de belirler.

```typescript title="rott.config.ts"
export const config = defineRottConfig({
  layout: {
    sideBar: 'off',
  },
});
```

| Alan | Tip | Default | Açıklama |
|------|-----|---------|----------|
| `sideBar` | `'auto' \| 'off'` | `'auto'` | `'auto'`: [Container](/docs/components/container#iphone-duo), `Header`'ının butonlarını ve `BottomMenu`'sünün öğelerini şeride taşır. `'off'`: bar'lar yatay kalır ve sistemin kendi dikey bar'ı kapatılır; yanda şerit olmaz. |
| `barMaxFontSizeMultiplier` | `number` | `1.3` | Büyütülmüş sistem yazı boyutunun (iOS Larger Text, Android Font size) sabit yükseklikli yerlerdeki label'ları ne kadar büyüteceği: bir [Header](/docs/components/header#large-system-text)'ın başlığı ve alt başlığı, bir `TabWidget`'ın tab başlıkları, bir `BottomMenu`'nün öğe başlıkları ve bir `CommonItem`'ın `trailingText`'i. React Native'in `maxFontSizeMultiplier` prop'u gibi çalışır: 1 ve üstü sınırdır, `0` sınırı kaldırır. iPhone Duo'daki side bar'da sınır hiçbir zaman 2'yi geçmez. |

`'off'`, library'yi kullanmayan ekranlar dahil bütün uygulama için geçerlidir ve native kodu rebuild edilmiş bir uygulama gerektirir. Rebuild edilmeden bar'lar yataydır, şerit yine vardır ve Container onu boş bırakır. Bkz. [Side bar'ı kapatma](/docs/guides/iphone-duo#turn-the-side-bar-off).

Diğer cihazlarda hiçbir şeyi değiştirmez. Öncelik `modal` ile aynıdır: library varsayılanı, sonra `RottProvider`'a verilen `config.layout`, sonra `rott.config` içindeki `layout` (`rott.config` kazanır). Varsayılana eşit bir `rott.config` değeri (`'auto'`) yok sayılır; bu yüzden `RottProvider` değerini engellemez.

## Asset Auto-Discovery {#asset-auto-discovery}

Asset Auto-Discovery, görselleri ve ikonları `rott.config.ts` içinde **elle tanımlamadan** kullanmanızı sağlar. Dosyaları doğru klasörlere ekleyin; otomatik olarak kaydedilirler.

### Kurulum {#setup-1}

1. `withRottAssets()` wrapper'ını Metro config'inize ekleyin:

```js title="metro.config.js"
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config')
const { withRottAssets } = require('@tansuk/rott-ui/metro')

const defaultConfig = getDefaultConfig(__dirname)
const config = {
  transformer: {
    babelTransformerPath: require.resolve('react-native-svg-transformer'),
  },
  resolver: {
    assetExts: defaultConfig.resolver.assetExts.filter((ext) => ext !== 'svg'),
    sourceExts: [...defaultConfig.resolver.sourceExts, 'svg'],
  },
}

module.exports = withRottAssets(mergeConfig(defaultConfig, config), {
  projectRoot: __dirname,
})
```

2. Görselleri `src/assets/images/` klasörüne ekleyin (`.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`)
3. İkonları `src/assets/icons/svg/` klasörüne ekleyin (`.svg`)
4. Metro'yu yeniden başlatın (`npx react-native start --reset-cache`)

### Kullanım {#usage}

Asset'leri **uzantısız dosya adıyla** kullanın:

```tsx
<Image name="my-logo" />
<Icon name="arrow-right" />
```

### TypeScript Autocomplete {#typescript-autocomplete}

Wrapper, autocomplete için `.rott/consumer-assets.d.ts` dosyasını üretir. Bunu `tsconfig.json` dosyanıza ekleyin:

```json
{
  "include": ["**/*.ts", "**/*.tsx", ".rott/**/*.d.ts"]
}
```

Asset ekledikten sonra TypeScript server'ını yeniden başlatın (`Cmd+Shift+P` → "TypeScript: Restart TS Server").

### Default Dizinler {#default-directories}

| Tip       | Yol                       |
| --------- | ------------------------- |
| Görseller | `src/assets/images/`      |
| İkonlar   | `src/assets/icons/svg/`   |

Seçeneklerle override edebilirsiniz: `withRottAssets(config, { imagesDir: 'assets/img', iconsDir: 'assets/ico' })`

### Retina Variant'ları {#retina-variants}

`@2x` ve `@3x` variant'ları (örn. `logo@2x.png`) atlanır; yalnızca ana dosya kaydedilir.

---

## Boş Config {#empty-config}

Yalnızca kendi projenizden taranan asset'leri (kütüphane default'ları olmadan) istiyorsanız **boş config** kullanabilirsiniz:

```typescript title="rott.config.ts"
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({} as const);
```

Boş config ile:

- **Görseller ve İkonlar**: Yalnızca `src/assets/` taramanızdan gelen asset'ler (kütüphanenin default asset'leri olmadan; yani paketle gelen görseller de yok)
- **Renkler, fontlar vb.**: Default theme değerleri kullanılmaya devam eder
- **Autocomplete**: `Image` ve `Icon` için yalnızca kendi asset adlarınız görünür

Kütüphanenin kendiliğinden çizdiği empty state'ler paketle gelen `rott-asleep` (`List`) ve `rott-curious` (`SelectInput` ve `AlertDialog`) görsellerini kullanır. Boş config paketle gelen hiçbir görseli kaydetmez; bu yüzden o empty state'ler resim göstermez ve development'ta `Image`, eksik her ad için bir uyarı loglar: `no image is registered under "rott-asleep"`. Resimleri geri getirmek için paketle gelen görselleri kaydedin ya da kendi görselinizin veya ikonunuzun adını verin:

```typescript title="rott.config.ts"
import { defaultThemeConfig } from '@tansuk/rott-ui';
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({
  // Paketle gelen dört görsel: rott-happy, rott-sad, rott-curious, rott-asleep
  images: { ...defaultThemeConfig.images },
} as const);
```

```tsx
<List data={items} renderItem={renderItem} emptyState={{ name: 'my-empty-list' }} />
<List data={items} renderItem={renderItem} emptyState={{ icon: 'search', title: 'No items' }} />
```

Boş config, config'in hiç olmamasıyla aynı şey değildir. `rott.config` runtime'da çözümlenemezse (opsiyonel Metro veya Babel adımı atlandıysa) kütüphane default'larına döner: default görseller ve ikonlar, taranan asset'lerinizle birlikte kullanılır.

Kütüphane default'larına ek olarak kendi asset'lerinizi de istiyorsanız `...defaultThemeConfig` kullanın:

```typescript
import { defaultThemeConfig } from '@tansuk/rott-ui';
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({
  ...defaultThemeConfig,
  colors: { brandPrimary: '#123456' },
} as const);
```

---

## İleri Düzey Config {#advanced-configuration}

### Font Özelleştirme {#font-customization}

Font boyutlarını ayarlayın ve font rollerini kendi font'larınıza eşleyin. Bkz. [Özel Fontlar](/docs/theming/typography#custom-fonts).

```typescript
export const config = defineRottConfig({
  colors: { /* ... */ },
  fontFamilies: {
    medium: 'YourFont-Medium',
    bold: 'YourFont-Bold',
  },
  fontSizes: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 20,
    xxl: 28,
    xxxl: 40,
  },
} as const);
```

### Referans Cihaz {#reference-device}

Boyutlar, margin'ler ve padding'ler bir referans cihaza göre yazılır ve gerçek ekrana ölçeklenir. Varsayılan 390 × 844'tür. Buton metni dışında metin boyutları onunla ölçeklenmez. [iPhone Duo](/docs/guides/iphone-duo)'da ekran her duruşta 390 × 844 sayılır; bu yüzden telefon katlandığında boyutlar değişmez. Tasarımlarınızın çizildiği boyuta ayarlayın:

```typescript
export const config = defineRottConfig({
  referenceDevice: {
    width: 375,
    height: 812,
  },
} as const);
```

`referenceDevice`'ı `RottProvider` config'inde de verebilirsiniz. Alan bazında öncelik [Modal](#modal) ile aynıdır: varsayılan, sonra `RottProvider`, sonra `rott.config`.

## Tam Örnek {#complete-example}

```typescript title="rott.config.ts"
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({
  options: {
    language: { name: 'en-US' },
  },
  colors: {
    // Marka renkleri
    brandPrimary: '#a33c08',
    brandSecondary: '#eba75e',
    brandAccent: '#1c8236',
    
    // UI renkleri
    uiBackground: '#ffffff',
    uiSurface: '#f5f5f5',
    uiBorder: '#e0e0e0',
    
    // Metin renkleri
    textPrimary: '#1f1915',
    textSecondary: '#a2968a',
    textDisabled: '#cccccc',
    
    // Semantik renkler
    errorRed: '#d11f3a',
    successGreen: '#1c8236',
    warningOrange: '#e0a100',
    infoBlue: '#2870b5',
  },
  images: {
    logo: require('./assets/images/logo.png'),
    logoWhite: require('./assets/images/logo-white.png'),
    splash: require('./assets/images/splash.png'),
  },
  icons: {
    customHome: require('./assets/icons/home.svg'),
    customProfile: require('./assets/icons/profile.svg'),
  },
  fontFamilies: {
    medium: 'Inter-Medium',
    bold: 'Inter-Bold',
  },
  fontSizes: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 24,
    xxxl: 36,
  },
  goBack: () => {
    // Özel navigation mantığı
    console.log('Navigate back');
  },
} as const);
```

## TypeScript Avantajları {#typescript-benefits}

`rott.config.ts` ile şunları elde edersiniz:

1. **Autocomplete**: Özel renk adlarınız IDE'de görünür
2. **Type Safety**: Yazım hatalarını compile-time'da yakalayın
3. **Refactoring**: Renkleri uygulamanızın genelinde güvenle yeniden adlandırın
4. **Dokümantasyon**: Kendi kendini belgeleyen renk paleti

## Runtime Config'den Geçiş {#migration-from-runtime-config}

Şu anda runtime config kullanıyorsanız:

```tsx
// Eski yöntem (runtime)
<RottProvider
  config={{
    colors: { brandPrimary: '#123456' }
  }}
>
  <YourApp />
</RottProvider>
```

Şuna geçin:

```typescript
// Yeni yöntem (compile-time)
// rott.config.ts
export const config = defineRottConfig({
  colors: { brandPrimary: '#123456' },
} as const);

// App.tsx
<RottProvider>
  <YourApp />
</RottProvider>
```

## Sonraki Adımlar {#next-steps}

- **[Renkler](/docs/theming/colors)** - Kapsamlı renk sistemi
- **[Tipografi](/docs/theming/typography)** - Font config'i
- **[Configuration](/docs/getting-started/configuration)** - RottProvider kurulumu
