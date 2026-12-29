---
sidebar_position: 7
title: iPhone Duo
description: "Rott UI'ın iPhone Duo'da bar'lar, modal'lar ve iki parçalı ekranlarla ne yaptığı ve React Native uygulamanızın ne yapması gerektiği."
---

# iPhone Duo

iPhone Duo'da kapalıyken kullanılan küçük bir dış ekran ve açıkken kullanılan büyük bir iç ekran
vardır. Sistem, pencerenin bir yanında kendi kontrolleri için bir şerit ayırır. İç ekranın ortasından
bir fold geçer.

iPhone Duo desteği gerçek cihazda değil, yalnız simulator'da kontrol edildi ve her durum
denenmedi. Bkz. [Neler kontrol edildi](#what-was-checked).

## Uygulamanızın yapması gerekenler {#what-your-app-must-do}

- Xcode 27.1 ya da üstüyle (iOS 27.1 SDK) build alın. Daha eski bir Xcode ile build alınan bir
  uygulamanın eski davranışını koruması amaçlanır; Xcode 26 ile build kontrol edilmedi.
- Pod'ları yeniden kurun ve rebuild alın. Rott UI native kod içerir; yalnız JavaScript güncellemesi
  bu kodu getirmez. Yalnız New Architecture desteklenir. Duo desteği iOS kodudur; telefon alanının
  rehber butonu ve
  [SystemBars](./system-bars.md)'ın renklendirdiği navigation bar için Android'de de native kod vardır,
  orada da rebuild alın.

```bash
cd ios && pod install
```

Xcode 27'ye geçen bir uygulamanın, Rott UI kullansın ya da kullanmasın, iki şeyi daha kendisi
yapması gerekir. İkisi de Xcode 27.3 ve React Native 0.80 ile ölçüldü.

### UIScene life cycle'ı benimseyin {#adopt-the-uiscene-life-cycle}

iOS 27 SDK ile build alınmış ve scene life cycle'ı benimsememiş bir uygulamayı UIKit açılışta
durdurur. `Info.plist`'e scene manifest'ini ekleyin:

```xml
<key>UIApplicationSceneManifest</key>
<dict>
  <key>UIApplicationSupportsMultipleScenes</key>
  <false/>
  <key>UISceneConfigurations</key>
  <dict>
    <key>UIWindowSceneSessionRoleApplication</key>
    <array>
      <dict>
        <key>UISceneConfigurationName</key>
        <string>Default Configuration</string>
        <key>UISceneDelegateClassName</key>
        <string>$(PRODUCT_MODULE_NAME).SceneDelegate</string>
      </dict>
    </array>
  </dict>
</dict>
```

Sonra pencereyi bir `SceneDelegate` içinde oluşturun. `AppDelegate` React Native factory'sini yine
oluşturur, ama artık pencereyi oluşturmaz ve React Native'i başlatmaz. Aşağıdaki, example app'in
`AppDelegate.swift` içindeki kodudur; `YourApp` yerine kendi module adınızı yazın:

```swift
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?

  func scene(
    _ scene: UIScene,
    willConnectTo session: UISceneSession,
    options connectionOptions: UIScene.ConnectionOptions
  ) {
    guard let windowScene = scene as? UIWindowScene,
      let app = UIApplication.shared.delegate as? AppDelegate,
      let factory = app.reactNativeFactory
    else { return }

    let window = UIWindow(windowScene: windowScene)
    self.window = window
    // Some libraries still look for the window on the app delegate.
    app.window = window

    factory.startReactNative(
      withModuleName: "YourApp",
      in: window,
      launchOptions: nil
    )
  }
}
```

Link'ler de değişir. Scene'lerle UIKit, uygulama çalışırken açılan link'leri app delegate'in
`application(_:open:options:)` ve `application(_:continue:restorationHandler:)` metotlarına değil,
scene delegate'e (`scene(_:openURLContexts:)` ve `scene(_:continue:)`) iletir. Link'leri app
delegate'ten React Native'in `RCTLinkingManager`'ına aktaran bir uygulama, bunları scene delegate'ten
de aktarmalıdır. Uygulamanın cold start'ta açıldığı link scene'in `connectionOptions`'ında gelir;
yukarıdaki kod onu aktarmaz. Bunların hiçbiri bu çalışmada denenmedi ve example app'te link yoktur.

### Eski pod deployment target'larını yükseltin {#raise-old-pod-deployment-targets}

Xcode 27, deployment target'ı iOS 15'in altında olan bir target'ı build etmeyi reddeder; bazı pod'lar
hâlâ böyle bir değer bildirir. Bunları `Podfile`'ınızdaki `post_install` bloğunda,
`react_native_post_install`'dan sonra yükseltin:

```ruby
installer.pods_project.targets.each do |target|
  target.build_configurations.each do |config|
    if config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'].to_f < min_ios_version_supported.to_f
      config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = min_ios_version_supported
    end
  end
end
```

React Native 0.80 ve 0.81 ile (0.80 ve 0.81.6'da denendi) Xcode 27'de build almak için bir workaround
da gerekir; example app'in buna ihtiyacı var: onlarla gelen `fmt` pod'u (11.0.2) yeni compiler ile
derlenmez. Aynısı
[Xcode 26.4 için de bildirildi](https://github.com/facebook/react-native/issues/55601); burada kontrol
edilmedi. Yalnız bu pod'u, aynı `post_install` bloğunda C++17 olarak build edin:

```ruby
installer.pods_project.targets.each do |target|
  if target.name == 'fmt'
    target.build_configurations.each do |config|
      config.build_settings['CLANG_CXX_LANGUAGE_STANDARD'] = 'c++17'
    end
  end
end
```

## Kendiliğinden değişenler {#what-changes-by-itself}

Bunlar için kod değişikliği gerekmez. Diğer iPhone'larda, iPad'lerde ve Android'de hiçbir şeyin
değişmemesi amaçlanır.

- **Boyutlar.** Kontroller, kapalıyken de açıkken de sıradan bir iPhone'daki boyutlarını korur.
  Component'lere verdiğiniz boyutlar telefon katlandığında doğru kalır.
- **Şerit.** [Container](../components/container.md#iphone-duo) onu boş bırakır.
- **Side bar.** Telefon kapalıyken ya da açık ve yatay tutulurken bir
  [Header](../components/header.md#iphone-duo)'ın butonları ve bir
  [BottomMenu](../components/bottom-menu.md#iphone-duo)'nün öğeleri şeritteki dikey bir bar'a taşınır.
  Açıkken dik tutulduğunda yeniden yatay olurlar. Split View'da da uygulamanın bar'ı vardır.
- **Overlay'ler.** Telefon açıkken sheet, dialog, action menu ve toast'lar ekranın bir yarısını
  kullanır: yatay tutulurken side bar'ın yanındaki yarıyı, dik tutulurken alt yarıyı. Kapalıyken
  şeridin yanındaki genişliği kullanırlar. Split View'da uygulama penceresinin side bar yanında kalan
  kısmını kullanırlar ve telefon yarı açıkken fold'dan uzak dururlar. Şeridin altında kalmazlar.
  Scrim bütün ekranı kaplar.
- **Sheet üstünde toast'lar.** Bir sheet, dialog, action menu ya da full-screen modal açıkken
  gösterilen toast onun üstünde, aynı yerde görünür. `pageSheet` ya da `formSheet` kartında kartın
  üstünde, genişliği boyunca ve şeritten uzakta durur; açık telefonda, kartın kendi içeriği gibi,
  orada fold'un üstünden geçer.
- **Keyboard.** `sticksToKeyboard: false` vermedikçe sheet keyboard'u izler; bkz.
  [Sheet yükseklikleri](#sheet-heights).
- **Katlama.** Açık bir sheet açık kalır ve içine yazılmış metni korur.
- **Yön.** Duo'da, uygulama landscape tutulurken açılan bir library overlay'i artık uygulamayı
  portrait'e çevirmez. İzin verilen yönleri yine `Info.plist`'iniz belirler.

[`fullScreen` bir modal](../components/modal.md#full-screen-on-iphone-duo) arka planıyla pencereyi
doldurur; header'ını ve içeriğini status alanından ve şeritten uzak tutar.

Kendi layout kodunuzu siz kontrol etmelisiniz. `Dimensions.get` ile bir kez okunan bir değer,
uygulamanın açıldığı pencerenin boyutunda kalır; `useWindowDimensions` kullanın. Telefon açıldıktan
sonra `Dimensions.get('screen')` hâlâ dış ekranı bildirir.

Duo'da bir `Container`'ın içinde `useSafeArea()`, şeridi zaten `Container` boş bıraktığı halde şeridin
inset'ini döndürmeye devam eder; orada bu değer kadar yeniden padding vermeyin. Library'nin
`fullScreen` modal'ı içinde üst ve yan değerler 0'dır.

## Hangi bar'lar taşınır {#which-bars-move}

- Side bar yalnız ekranın en dıştaki `Container`'ındadır; şeridi de o boş bırakır.
- Başka bir `Container`'ın içindeki `Container` ikisini de yapmaz ve içindeki bar'lar yatay kalır. Bu
  yüzden navigator'ını kök bir `Container` ile saran bir uygulamada bar'lar yatay kalır.
- Bir `Container`'ın dışındaki `Header` ya da `BottomMenu`, örneğin bir navigator'ın kendi tab bar'ı,
  olduğu yerde kalır.
- Böyle bir bar, bir `BottomMenu` ya da kendi tab bar'ınız, şerit dahil bütün pencereyi kaplar.
  Telefon kapalı ve yatayken kamera şeridin alt ucunda, o bar'ın ucunda olabilir: son öğeyi ondan uzak
  tutun ya da ekranın bar'larını bir `Container` içine koyun.
- Bir [Content](../components/content.md) içindeki bar'lar oldukları yerde kalır. Bir `Header`'ın
  `children`'ındaki, bir `Footer`'daki ve bir `ButtonGroup`'taki bar'lar da buna dahildir.
- Library'nin [Modal](../components/modal.md)'ı içindeki bar'lar yatay kalır.
- Bir `Container` içinde, React Native'in kendi `Modal`'ında ya da bir portal'da olan bir `Header`
  veya `BottomMenu` yine o `Container`'a aittir: butonları ya da öğeleri modal'ın arkasındaki bar'a
  gider. Ona `sideBar='off'` verin. O zaman olduğu yerde yatay kalır; böyle bir `Header` geri
  butonunu hiçbir [TwoPane](../components/two-pane.md#back)'e ödünç vermez.
- React Native'in kendi `Modal`'ı şerit dahil bütün pencereyi kaplar ve sistem, status öğelerinin
  altındaki dokunuşları kendisi alır. Bu yüzden modal'ın içeriğine, modal'ın dışında, ekranda
  okunan inset'ler kadar padding verin: padding olmadan o `Header`'ın sonundaki buton status
  öğelerinin altında kalır ve basılamaz.

```tsx
import { Modal, View } from 'react-native';

import { Header, useSafeArea } from '@tansuk/rott-ui';

// Ekranda, modal'ın dışında.
const insets = useSafeArea();

<Modal visible={isOpen} onRequestClose={close}>
  <View
    style={{
      flex: 1,
      paddingTop: insets.top,
      paddingLeft: insets.left,
      paddingRight: insets.right,
    }}
  >
    <Header
      title="Photo"
      sideBar="off"
      rightIcon={{ name: 'remove-big', onPress: close, accessibilityLabel: 'Close' }}
    />
  </View>
</Modal>
```

## Side bar'ı kapatma {#turn-the-side-bar-off}

`rott.config` içinde ya da `RottProvider`'ın `config`'inde
[`layout.sideBar`](../theming/rott-config.md#layout) değerini `'off'` yapın. Library'nin bar'ları
yatay kalır; library sistemin kendi dikey bar'ını da kapatır: status öğeleri pencerenin üstüne gider
ve yanda şerit ayrılmaz. Uygulamanız native kod yazmaz.

```typescript title="rott.config.ts"
import { defineRottConfig } from '@tansuk/rott-ui';

export const config = defineRottConfig({
  layout: {
    sideBar: 'off',
  },
});
```

- Library'yi kullanmayan ekranlar dahil bütün uygulama için geçerlidir.
- Seçim cihazda saklanır ve uygulama açılırken uygulanır; bu yüzden status alanının yer değiştirmesi
  yalnız ayar değiştikten sonraki ilk açılışta görülür.
- Native kodu rebuild edilmemiş bir uygulama eski davranışı korur: bar'lar yataydır ve şerit boş
  bırakılır.
- Uygulamanızın `preferredVerticalBarBehavior`'ı kendisi override eden bir view controller'ı kendi
  cevabını korur.
- Şerit olmadığında, açık ve yatay tutulan telefonda overlay'ler sağ yarıyı kullanır.

Yalnız bir `Header`'ı ya da `BottomMenu`'yü side bar'ın dışında tutmak için onun `sideBar` prop'unu
`'off'` yapın.

## Sheet yükseklikleri {#sheet-heights}

Duo'da bir sheet'in sayısal `height` değeri, sheet'in yerleştirildiği alanın yüzdesidir: açık ekranın
bir yarısının ya da şeridin yanında kalan pencerenin. Tam bir telefon ekranının yüzdesi değildir; bu
yüzden aynı sayı daha alçak bir sheet verir. Örneğin 466 point yüksekliğindeki kapalı landscape
pencerede `height: 40` yaklaşık 186 point'tir.

Duo'da `fullScreen` olmayan bir sheet, `sticksToKeyboard` verilmese de keyboard'u izler; çünkü
keyboard, sheet'in içinde durduğu ekran yarısını kaplar. Olduğu yerde kalması için
`sticksToKeyboard: false` verin. Diğer cihazlarda siz vermedikçe `sticksToKeyboard` kapalıdır.

Sayısal height'lı bir sheet kaydırılmaz. Keyboard'u izleyen bir sheet, ikisine birden yer yoksa,
keyboard açıkken ayrıca alçalır. Formlar için `height: 'auto'` kullanın:

```tsx
import { Content, Input, Modal } from '@tansuk/rott-ui';

Modal.showModal({
  id: 1,
  height: 'auto',
  sticksToKeyboard: true,
  header: { title: 'Change the address' },
  closeButton: true,
  children: (
    <Content paddingHorizontal={24}>
      <Input name="address" type="default" placeholder="Address" />
    </Content>
  ),
});
```

Library'nin içeriği kadar yüksek olan kendi sheet'leri (select, tarih ve action menu), sığdıkları
yerde telefondaki boyutlarını korur. Telefon dik tutulurken keyboard'u izleyen bir sheet fold'un
üstüne çıkabilir.

## İlişkili iki parça: TwoPane {#twopane}

[TwoPane](../components/two-pane.md) içinde olmayan içerik doğrudan fold'un üzerinden geçer. Bir liste
ve detayı gibi ilişkili iki parça için ve formlarla ana aksiyonları ait oldukları şeyin yanında tutmak
için `TwoPane` kullanın.

Telefon dikken iki parça alt altadır. Keyboard alttaki parçada çok az yer bıraktığında yalnız yazı
yazılan parça, keyboard'un üstünde görünür. Bkz.
[Alt alta parçalar ve keyboard](../components/two-pane.md#stacked-keyboard).

Example app'te bar'ları, bir `TwoPane`'i ve bütün overlay'leri birlikte gösteren bir ekran vardır:
"Library checks" listesindeki "iPhone Duo"
(`examples/consumer-app/src/features/checks/duo-scenarios/components/DuoScenariosScreen.tsx`).

## Biraz geç gelen değerler {#values-that-arrive-late}

Katlama ya da döndürmeden sonra pencerenin boyutu hemen bilinir. Şeridin tarafı ve fold'un yeri 100
ile 600 ms sonra gelir. Bu sürede, yer ayrılmamış bir yere bar çizilmez; side bar'ın ilk butonu da
üstten önceki duruşun mesafesinde kalabilir.

## Sayfayı kaplayan ekranlar {#screens-that-cover-the-page}

Library, pencerenin inset'lerini sayfanın safe-area provider'ından öğrenir. Sayfayı library'nin kendi
`Modal`'ı dışında bir şey tamamen kaplarken sayfa pencerenin dışındadır ve bu provider bir katlamadan ya
da döndürmeden haberdar olmaz:

- `fullScreenModal` olarak sunulan bir native-stack route'u;
- React Native'in `transparent` verilmemiş kendi `Modal`'ı.

Provider, keyboard açıldığında, kapandığında ya da frame'i değiştiğinde inset'lerini yine okur ve
library bildirilen değeri kullanır; oysa pencerenin dışındaki bir sayfanın anlamlı inset'leri yoktur. Bu
yüzden böyle bir ekrandaki `Container` ya da overlay, ekran kapanana kadar eski ya da yanlış inset'lere
sahip olabilir. Library'nin kendi `fullScreen` modal'ında bu sınır yoktur.

Bu, koddan ve UIKit'in full-screen modal'ları nasıl sunduğundan çıkarıldı; simulator'da görülmedi.

## Bilinen sınırlar {#known-limits}

Bir uygulama açık bir Duo'nun iç kamerasını kullanırken sistem, safe area'nın içinde küçük bir alan
ayırır (58 x 37 point). Library içeriğini bu alandan uzaklaştırmaz. Bu, simulator'da denenemez.

## Neler kontrol edildi {#what-was-checked}

iPhone Duo simulator'ında (iOS 27.3, Xcode 27.3), example app'in Release build'iyle, "iPhone Duo"
kontrol ekranında ve diğer ekranlarında:

- Duruşlar: kapalı ve dik, iki yönde de kapalı ve yatay; açık ve yatay; açık ve dik; yarı açık, yatay
  ve dik; uygulama soldayken ve sağdayken Split View.
- "Diğer" öğesiyle side bar, oradan bir öğe seçmek dahil.
- `RottProvider`'da ve `rott.config`'te verilen `layout: { sideBar: 'off' }`: ilk ve ikinci açılış,
  kapalıyken bir sheet ve bir full-screen modal, telefon açık ve yatayken, uygulama soldayken Split
  View ve `'auto'`ya geri dönüş.
- Kapalıyken, React Native'in kendi `Modal`'ında `sideBar='off'` verilmiş bir `Header`.
- Uygulama soldayken Split View'da, bar'ı olmayan ekranlarda scroll eden bir `Content`: pencerenin
  tam genişliğinde.
- `TwoPane`: bar'daki ve `Header`'daki Back'i, katlamalar boyunca korunan state'i ve parçalar alt
  altayken keyboard, yarı açık ve düz.
- Açık ve yatayken ve uygulama sağdayken Split View'da bir sheet, bir dialog, bir action menu, bir
  select sheet; uygulama soldayken bir sheet ve bir dialog.
- Telefon dikken (yarı açık ve düz) ve uygulama sağdayken Split View'da keyboard açık bir sheet.
- Bir katlama ve bir döndürme boyunca metniyle açık kalan bir sheet.
- Kapalıyken, açık ve yatayken, açık ve dikken ve sağdaki Split View'da bir full-screen modal.
- Toast'lar: sayfada kapalıyken, açıkken, döndürülmüşken ve telefon açılırken; bir sheet'in üstünde
  kapalı ve açıkken; `pageSheet` ve `formSheet` içinde; ve telefon kapanırken bir sheet'te duran bir
  toast.
- Kapalıyken pager'lı bir `TabWidget`; kapalıyken ve açık ve yatayken bir `TwoPane` parçasının
  içinde de.

Diğer cihazlarda aynı ekranlar sıradan ekranlar olarak çalışır: iOS 27.3, iOS 26.0 ve iOS 18.6
iPhone simulator'ları, yalnız iPhone için olan example app ile bir iPad simulator'ı (iPadOS 27.3) ve
bir Android emulator'ı (API 35). Simulator'larda Xcode 27.3 ile alınan build çalıştı.

Kontrol edilmeyenler:

- gerçek bir iPhone Duo;
- Xcode 26 ile build;
- iPad'i de hedefleyen bir uygulama;
- VoiceOver: yalnız accessibility tree okundu; orada side bar butonlarının rolleri ve etiketleri var,
  okuma sırası dinlenmedi;
- iç kamera kullanımdayken;
- bir `BottomMenu`'nün `sideBar` prop'u cihazda (yalnız testlerde);
- uygulama sağdayken Split View'da `layout.sideBar: 'off'`;
- telefon döndürülmüşken bir sheet'in üstünde toast'lar.
