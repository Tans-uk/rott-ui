---
sidebar_position: 1
title: Kurulum
description: "Rott UI'ı React Native ya da Expo projenize kurun: peer dependency'ler, font'lar, SVG ikon desteği ve Babel plugin'leri."
---

# Kurulum

Bu rehber, Rott UI'ı ve gerekli tüm dependency'leri React Native projenize kurmanıza yardımcı olacak.

## Ön Koşullar {#prerequisites}

Rott UI'ı kurmadan önce şunlara sahip olduğunuzdan emin olun:

- **Node.js** 20.19.4 veya üzeri
- **React Native** 0.81 veya üzeri
- **React** 19.1 veya üzeri
- Bir React Native projesi (Expo ya da React Native CLI ile)

## Rott UI'ı Kurun {#install-rott-ui}

Rott UI package'ını tercih ettiğiniz package manager ile kurun:

```bash npm2yarn
npm install @tansuk/rott-ui
```

## Peer Dependency'leri Kurun {#install-peer-dependencies}

Rott UI'ın tüm işlevleriyle çalışması için birkaç peer dependency gerekir. Hepsini tek seferde kurun:

```bash npm2yarn
npm install react react-native react-intl@^8 \
  @shopify/flash-list react-native-reanimated \
  react-native-safe-area-context react-native-svg \
  react-native-tab-view react-native-pager-view react-native-keyboard-controller \
  react-native-worklets @react-native-community/datetimepicker
```

`react-intl` 8'e sabitlendi, çünkü en yeni sürüm olan 13, React Native'in Babel preset'iyle
bundle edilemiyor. TypeScript 6 kullanan bir uygulamada npm onunla ve sonraki her `npm install`'da
`--legacy-peer-deps` ister; uygulamanın `.npmrc` dosyasına `legacy-peer-deps=true` yazmak bunu çözer.

`react-native-tab-view` ve `react-native-pager-view` opsiyoneldir ve yalnız
[TabWidget](/docs/components/tab-widget)'ta kaydırma içindir. Kuruyorsanız ikisini de uygulamanızın
kendi `package.json`'ında listeleyin.

### Temel Dependency'ler {#key-dependencies}

| Package                                  | Amaç                             | Sürüm    | Tip                          |
| ---------------------------------------- | -------------------------------- | -------- | ---------------------------- |
| `@shopify/flash-list`                    | Yüksek performanslı listeler     | ≥1.8.0   | peer                         |
| `react-native-reanimated`                | Akıcı animasyonlar               | ≥4.0.0   | peer                         |
| `react-native-safe-area-context`         | Safe area yönetimi               | ≥5.4.1   | peer                         |
| `react-native-svg`                       | SVG ikon desteği                 | ≥15.12.0 | peer                         |
| `react-intl`                             | Internationalization             | ≥7.1.0   | peer                         |
| `@react-native-community/datetimepicker` | Tarih ve saat seçici (DateInput) | ≥8.0.0   | peer                         |
| `react-native-svg-transformer`           | SVG → React component dönüşümü   | ≥1.5.1   | devDependency                |
| `babel-plugin-module-resolver`           | rott.config.ts runtime alias'ı   | ≥5.0.0   | devDependency (isteğe bağlı) |

## Platform'a Özel Kurulum {#platform-specific-setup}

### iOS {#ios}

Dependency'leri kurduktan sonra iOS pod'larını kurun:

```bash
cd ios && pod install && cd ..
```

Rott UI iOS ve Android için native kod içerir; kurduktan ya da güncelledikten sonra pod'ları yeniden
kurun ve uygulamayı iki platformda da rebuild edin; yalnız JavaScript güncellemesi bu kodu getirmez.
Native kod yalnız New Architecture'ı destekler.

Xcode 27 ile build alınan bir uygulamanın, Rott UI kullansın ya da kullanmasın, iki şeyi kendisi
yapması gerekir: [UIScene life cycle'ı benimsemek](/docs/guides/iphone-duo#adopt-the-uiscene-life-cycle)
ve [eski pod deployment target'larını yükseltmek](/docs/guides/iphone-duo#raise-old-pod-deployment-targets).
[iPhone Duo](/docs/guides/iphone-duo) desteği için Xcode 27.1 ya da üstü gerekir.

### Android {#android}

`android/build.gradle` dosyanızda aşağıdaki minimum SDK sürümlerinin tanımlı olduğundan emin olun:

```gradle
buildscript {
    ext {
        minSdkVersion = 24
        compileSdkVersion = 36
    }
}
```

[Telefon alanının](/docs/components/input-phone#contacts-picker) rehber butonu izin istemez; bunun
için `AndroidManifest.xml` dosyanıza izin eklemeyin.

#### Edge to edge {#edge-to-edge}

Rott UI, uygulamanın edge to edge çizmesini ister. `android/gradle.properties` içine şu satırı
yazın ve uygulamayı rebuild edin. Expo 54 bunu kendisi yapar; React Native 0.81 template'inde değer
`false`'tur.

```properties title="android/gradle.properties"
edgeToEdgeEnabled=true
```

Bu olmadan klavyenin yanındaki ve ekranın altındaki boşluk yanlış ölçülür; development build de bir
kez uyarı verir. React Native 0.86'dan itibaren, bunu zorunlu kılan Android 15 ve üstü açık sayılır:
bu satır yokken yeni bir emulator uyarı göstermez, ama Android 14 ve altındaki kullanıcılarınız edge
to edge değildir.

Bu açıkken telefon yan çevrildiğinde uygulama, Android 15'in kendiliğinden yaptığı gibi, kamera
cut-out'unun altına da çizer; yan dönen bir uygulama kenarları `useSafeArea()`'nın `left` ve `right`
değerleriyle kendisi boş bırakır.

`styles.xml` içinde uygulama temanızın parent'ı `react-native-edge-to-edge`'den gelen bir
`Theme.EdgeToEdge…` temasıysa ve o package'ı kaldırıyorsanız, karşılığı olan `Theme.AppCompat…`,
`Theme.MaterialComponents…` ya da `Theme.Material3…` temasını geri koyun; yoksa build başarısız olur.

Expo kullanıyorsanız `react-native-edge-to-edge`'i `app.json` ya da `app.config.js` içindeki
`plugins`'ten de çıkarın; yoksa package gidince `expo prebuild` başarısız olur. Ardından `android` ve
`ios` klasörleriniz generate ediliyorsa `npx expo prebuild --clean` çalıştırın; temayı da geri koyar.
`--clean` iki klasörü de siler ve yeniden yazar: içlerinde elle yapılmış değişiklik tutan bir uygulama
bunu çalıştırmamalı, temanın parent'ını yukarıdaki gibi elle değiştirmelidir.

İki bar'ın nasıl renklendirileceği [System Bar'ları rehberinde](../guides/system-bars.md).

#### Activity sonuçlarını iletin {#forward-activity-results}

Rehber seçicisi cevabını activity sonucu olarak alır. Activity'si `ReactActivity`'den türeyen bir
uygulamanın bir şey yapması gerekmez. `onActivityResult`'ı override ediyorsa içinde
`super.onActivityResult(requestCode, resultCode, data)` çağırın; ayrıca `reactHost`'a iletmeyin.
`ReactActivity`'den **türemeyen** ve `ReactFragment` barındıran bir activity sonucu aşağıdaki gibi
kendisi iletmelidir. Yoksa seçilen numara kaybolur ve hata görünmez.

```kotlin title="YourActivity.kt"
import android.content.Intent
import com.facebook.react.ReactApplication

override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
  super.onActivityResult(requestCode, resultCode, data)
  (application as ReactApplication).reactHost?.onActivityResult(this, requestCode, resultCode, data)
}
```

### Font'lar {#fonts}

Rott UI, Public Sans'ı (ve `display` metin için Bricolage Grotesque'i) kullanır. Font dosyaları `node_modules/@tansuk/rott-ui/src/assets/fonts` içindedir ve uygulamanız bunları iOS ve Android'de bağlamalıdır; aksi halde metin sistem font'unu gösterir. Bkz. [Font'ları Uygulamanıza Bağlayın](/docs/theming/typography#link-the-fonts-to-your-app).

## SVG İkon Desteğini Ayarlayın {#configure-svg-icon-support}

Rott UI'ın built-in ikonları ve özel SVG ikonlarınız React component'i olarak yüklenir. React Native, SVG import'larını kendiliğinden desteklemez; bu yüzden `react-native-svg-transformer` package'ını kurmanız ve Metro config'inizi güncellemeniz gerekir.

### react-native-svg-transformer'ı Kurun {#install-react-native-svg-transformer}

```bash npm2yarn
npm install react-native-svg-transformer --save-dev
```

### Metro Config'ini Güncelleyin {#update-metro-configuration}

SVG transformer'ı kullanmak için `metro.config.js` dosyanızı oluşturun ya da güncelleyin:

```js title="metro.config.js"
const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config')
const {withRottAssets} = require('@tansuk/rott-ui/metro')

const defaultConfig = getDefaultConfig(__dirname)
const {assetExts, sourceExts} = defaultConfig.resolver

const config = {
  transformer: {
    babelTransformerPath: require.resolve('react-native-svg-transformer'),
  },
  resolver: {
    assetExts: assetExts.filter((ext) => ext !== 'svg'),
    sourceExts: [...sourceExts, 'svg'],
  },
}

module.exports = withRottAssets(mergeConfig(defaultConfig, config), {
  projectRoot: __dirname,
})
```

:::tip Asset Auto-Discovery
`withRottAssets()` wrapper'ı **Asset Auto-Discovery** özelliğini etkinleştirir: `src/assets/images/` içindeki görseller ve `src/assets/icons/svg/` içindeki ikonlar otomatik olarak taranır ve dosya adlarıyla kullanılabilir hale gelir. Bkz. [rott.config.ts - Asset Auto-Discovery](/docs/theming/rott-config#asset-auto-discovery).
:::

:::info SVG transformer neden gerekli?
Metro, default olarak `.svg` dosyalarını (görseller gibi) statik asset olarak ele alır. `svg` uzantısını `assetExts` listesinden çıkarıp `sourceExts` listesine taşımak, SVG transformer'ın `.svg` dosyalarını bundle sırasında React component'lerine dönüştürmesini sağlar. Bu ayar yapılmazsa SVG ikon render eden her component (Icon, Header, Input, ikonlu Button vb.) render hatası fırlatır.
:::

### İkon Renkleri {#icon-colours}

Rott UI'ın kendi ikonları için başka bir şey gerekmez: package, ikonlarının kullandığı SVG transformer config'ini (`.svgrrc`) içerir ve transformer onu uygulamanızın herhangi bir config'inden önce package'tan okur; bu yüzden `variant` ve `color` onları boyar.

`src/assets/icons/svg/` içindeki kendi ikonlarınız `variant` ve `color`'ı ancak uygulamanızın proje kökünde aynı iki satırı içeren kendi `.svgrrc`'si varsa izler. Dolgularını `#000`, çizgilerini `#999` ile çizin:

```json title=".svgrrc"
{
  "replaceAttrValues": {
    "#000": "{props.fill}",
    "#999": "{props.stroke}"
  }
}
```

Sizin `.svgrrc`'niz yalnız kendi SVG'lerinize uygulanır; Rott UI'ın ikonları her zaman package'ınkini kullanır.

## Babel Plugin'lerini Ayarlayın {#configure-babel-plugins}

Gerekli Babel plugin'lerini `babel.config.js` dosyanıza ekleyin:

```js title="babel.config.js"
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    'react-native-worklets/plugin', // En sonda olmalı!
  ],
}
```

:::warning Plugin Sırası
`react-native-worklets/plugin`, plugins array'inin **her zaman** **son öğesi** olmalıdır. Diğer tüm plugin'ler (module-resolver vb.) ondan önce gelmelidir.

Yanına `react-native-reanimated/plugin` eklemeyin: Rott UI'ın istediği Reanimated 4'te ikisi aynı plugin'dir ve Babel "Duplicate plugin/preset detected" hatasıyla durur.
:::

### İsteğe Bağlı: rott.config.ts Runtime Çözümlemesi {#babel-module-resolver}

Type-safe theming için [`rott.config.ts`](/docs/theming/rott-config) kullanıyorsanız, `tsconfig.json` path mapping'i yalnızca derleme zamanında çalışır. Metro/Babel'ın modülü **runtime**'da çözümleyebilmesi için `babel-plugin-module-resolver` package'ına da ihtiyacınız var:

```bash npm2yarn
npm install babel-plugin-module-resolver --save-dev
```

Ardından `babel.config.js` dosyanızı güncelleyin:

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
    'react-native-worklets/plugin', // En sonda olmalı!
  ],
}
```

:::tip
`rott.config.ts` kullanmıyorsanız bu adımı atlayabilirsiniz. Development build o zaman her açılışta
`'rott.config' could not be resolved at runtime` uyarısı verir; bu uyarıyı yok sayabilirsiniz. Kurulum talimatlarının tamamı için [rott.config.ts](/docs/theming/rott-config) sayfasına bakın.
:::

#### Expo (babel-preset-expo) {#expo-babel-preset-expo}

Expo altında `babel-preset-expo`, projenin babel plugin'lerini (`module-resolver` dahil) `node_modules` içindeki dosyalara **uygulamaz**. Bu yüzden `@tansuk/rott-ui` içine derlenmiş olan `require('rott.config')` hiçbir zaman yeniden yazılmaz ve runtime'da çözümlenemez — rott-ui sessizce default theme'e fallback yapar.

Expo için `rott.config` modülünü bunun yerine Metro üzerinden, `metro.config.js` içinde çözümleyin:

```js title="metro.config.js"
const path = require('path')

// ...mevcut config kurulumunuz...

const defaultResolveRequest = config.resolver.resolveRequest
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'rott.config') {
    return {type: 'sourceFile', filePath: path.resolve(__dirname, 'rott.config.ts')}
  }
  return (defaultResolveRequest ?? context.resolveRequest)(context, moduleName, platform)
}
```

:::warning
Özel theme'iniz Expo altında uygulanmıyorsa (renkler rott-ui default'larıyla render ediliyorsa), bunun olağan nedeni bu eksik Metro `resolveRequest` ayarıdır. Development sırasında ayrıca `[rott-ui] 'rott.config' could not be resolved at runtime` uyarısını da görürsünüz. Built-in ikonlar ve görseller bu durumda da render edilir; yalnızca `rott.config` değerleriniz eksik kalır.
:::

## Kurulumu Doğrulayın {#verify-installation}

Her şeyin doğru kurulduğunu doğrulamak için basit bir test dosyası oluşturun:

```tsx title="App.tsx"
import React from 'react'

import {Button, RottProvider} from '@tansuk/rott-ui'

export default function App() {
  return (
    <RottProvider>
      <Button variant='primary' onPress={() => console.log('Works!')}>
        Test Button
      </Button>
    </RottProvider>
  )
}
```

## Sonraki Adımlar {#next-steps}

Rott UI kurulduğuna göre artık şunlara hazırsınız:

1. **[Hızlı Başlangıç](/docs/getting-started/quick-start)** - İlk ekranınızı oluşturun
2. **[Component'ler](/docs/components/overview)** - Tüm component'leri keşfedin

## Yardıma mı İhtiyacınız Var? {#need-help}

- [GitHub Issues](https://github.com/Tans-uk/rott-ui/issues) sayfasına göz atın
- [Discussions](https://github.com/Tans-uk/rott-ui/discussions) bölümüne katılın
