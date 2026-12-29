---
sidebar_position: 8
title: System Bar'ları
description: "Rott UI'ın SystemBars component'i ile status bar'ın ve Android navigation bar'ının rengini ayarlayın ya da status bar'ı gizleyin."
---

# System Bar'ları

`SystemBars`, iki system bar'daki ikon ve butonların rengini ayarlar ve üsttekini gizler. Hiçbir şey
çizmez. Bir [Container](../components/container.md#status-bar) sizin yerinize bir tane render eder;
yani ona yalnız ekran başka bir şey istediğinde ihtiyacınız olur.

```tsx
import {SystemBars} from '@tansuk/rott-ui'

<SystemBars style='light' />
```

## Props {#props}

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `style` | `'light' \| 'dark' \| {statusBar?, navigationBar?}` | - | İkon ve butonların rengi: koyu bir yüzey için `'light'`, açık bir yüzey için `'dark'`. Tek bir değer iki bar için de geçerlidir |
| `hidden` | `boolean \| {statusBar?}` | - | Üstteki bar'ı gizler. Alttaki hiçbir zaman gizlenmez |

`SystemBarsProps` ve `SystemBarStyle` tipleri de export edilir. Navigation bar kısmı Android içindir;
iOS'ta hiçbir şey yapmaz.

```tsx
<SystemBars style={{statusBar: 'light', navigationBar: 'dark'}} />
<SystemBars hidden />
```

## Hangisi kazanır {#which-one-wins}

Mount edilmiş `SystemBars`'lar bir stack oluşturur. **Değer değer, en son mount edilen kazanır:**
birinin boş bıraktığı değer ondan önce mount edilenden gelir. Unmount olunca önceki değerler geri
döner. Mount edilmiş birinin props'unu değiştirmek onu öne taşımaz.

- `Container` kendi `SystemBars`'ını render eder: ikonları arka plana uyar ve `showStatusBar` set
  edilmedikçe status bar'ı gizler.
- Üstteki bar için React Native'in kendi `StatusBar`'ı da aynı stack'in parçasıdır.
- Sonuncusu da gidince status bar yeniden görünür. `Container`'ı olmayan bir ekranda bar vardır.
- Mount edilmiş hiçbiri bir renk vermiyorsa, renk sistemin light ya da dark temasına uyandır.
  Uygulama açıkken tema değişirse renk de değişir.

## Tab'ler ve stack'ler {#tabs-and-stacks}

Mount edilmiş kalan bir ekran (bir tab ya da stack'te en üstte olmayan bir ekran), kullanıcı ona
döndüğünde bar'ları geri almaz. `SystemBars`'ı yalnız ekran focus'tayken, `Container`'ının içinde ya
da ondan sonra render edin; böylece `Container`'ınkinden sonra mount olur. React Navigation ile:

```tsx
import {useIsFocused} from '@react-navigation/native'
import {Container, SystemBars} from '@tansuk/rott-ui'

/** `over`, status bar'ın altında duran yüzeydir: ikonlar ters tonu alır. */
function ScreenStatusBar({over}: {over: 'dark' | 'light'}) {
  const focused = useIsFocused()

  return focused ? (
    <SystemBars style={over === 'dark' ? 'light' : 'dark'} hidden={{statusBar: false}} />
  ) : null
}

export function HomeScreen() {
  return (
    <Container>
      <ScreenStatusBar over='dark' />
      {/* Ekranın içeriği */}
    </Container>
  )
}
```

## Android {#android}

### Edge to edge {#edge-to-edge}

Rott UI, `android/gradle.properties` içinde `edgeToEdgeEnabled=true` ve ardından bir rebuild ister.
Bkz. [Kurulum](../getting-started/installation.md#edge-to-edge). Kapalıysa development build bir kez
uyarı verir. React Native 0.86'dan itibaren, bunu zorunlu kılan Android 15 ve üstü açık sayılır: bu
satır yokken yeni bir emulator uyarı göstermez, ama Android 14 ve altındaki kullanıcılarınız edge to
edge değildir.

### Navigation bar {#navigation-bar}

- Android 8.1 ve üstünde butonlar istediğiniz rengi alır; sistemin üç butonun altına çizdiği yarı
  saydam şerit de çizilmez.
- Android 8.1'den önce, ekranlar ne isterse istesin, bar açık renkli butonlarla koyu kalır.
- Bir sheet ya da modal açıkken onun penceresinde butonlar sistemin kendi rengindedir ve şerit durur.

Android activity'yi yeniden oluşturduğunda (örneğin ayarlardan font boyutu değiştirildiğinde)
bar'lar yine ekranların istediği gibi olur.

## iOS {#ios}

iOS 27'de, React Native 0.81 kullanan ve Xcode 27 ile build alınan bir uygulamada sistem, uygulamanın
istediği rengi ve `hidden`'ı, yani `Container`'ın `showStatusBar`'ını da yok sayar. İkonların siyah mı
beyaz mı olacağını arkalarında ne olduğuna bakarak kendisi seçer; bu sizin seçiminizden farklı
olabilir. iOS 26 ve altı uygulamayı izler. `react-native-edge-to-edge` de aynı davranıyordu; yani
0.20.0 ile bir şey değişmiyor.

Uygulamada yapılacak bir şey yok:

- 0.81'de `UIViewControllerBasedStatusBarAppearance`'ı `true` yapmayın.
- iOS 27'de bir ekranı belli bir renge ya da gizli bir bar'a ihtiyaç duyacak şekilde tasarlamayın.

Template'i bu key'i `true` yapan React Native 0.89.1 ile kurulan yeni bir uygulamada ikonlar iOS
27.3'te uygulamayı izledi. Bunlar simulator'larda görüldü: iPhone Duo (iOS 27.3), iPhone 17 (26.0) ve
iPhone SE (18.6); iOS 27'li sıradan bir iPhone ise yalnız 0.89.1 uygulamasında.

## Kendi `StatusBar`'ınız {#your-own-statusbar}

- `translucent` ve `backgroundColor` vermeyin. `react-native-keyboard-controller`'ın eski sürümlerinde
  (örneğin 1.18.5) `<StatusBar translucent={false}>` uygulamanın üstünde boş bir şerit bırakır,
  `backgroundColor` da Android 14 ve altında bar'ı boyar.
- Static `StatusBar.setBarStyle`'a güvenmeyin. Android'de, hiçbiri renk vermiyorken bir `SystemBars`
  mount olduğunda, değiştiğinde ya da gittiğinde ve sistemin teması değiştiğinde üzerine yazılır;
  çünkü ikonlar o durumda temayı izler. Bunun yerine bir `StatusBar` ya da `SystemBars` render edin.

## `react-native-edge-to-edge`'den geçiş {#from-react-native-edge-to-edge}

`SystemBars` import'unu `@tansuk/rott-ui` olarak değiştirin. `style` ve `hidden` prop'ları aynı
değerleri alır; ancak `'auto'`, `'inverted'`, navigation bar'ı gizleme ve static method'lar yoktur.
Diğer adımlar [release notes](../release-notes.md#breaking-changes-0200) içindedir.

`'auto'` yerine `style`'ı hiç vermeyin: daha önce mount edilmiş hiçbiri renk vermiyorsa ikonlar
sistemin temasına uyar. `Container` her zaman bir renk verir. TypeScript kullanmayan bir uygulamada
`style='auto'` kullanımlarını kendiniz arayın: artık geçersiz bir değerdir.
