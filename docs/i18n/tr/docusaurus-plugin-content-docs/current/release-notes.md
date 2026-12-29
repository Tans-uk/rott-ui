---
id: release-notes
title: Release Notes
description: "@tansuk/rott-ui React Native UI Kit'inin her release'inde neler değişti: en yeniden eskiye, migration adımlarıyla."
---

# Release Notes

`@tansuk/rott-ui` paketinin yayımlanan tüm release'leri, en yeniden en eskiye.

Sürümler [semantic versioning](https://semver.org) kurallarına uyar. Kütüphane
`0.x` aşamasındayken bir **minor** artış breaking change içerebilir; bir **patch**
artışı ise asla içermez. Breaking change'ler her zaman en başta, yanlarında
migration adımıyla birlikte listelenir.

## 0.20.0 {#0200}

**Kütüphane system bar'ları kendisi ayarlıyor, toast'ları kendisi çiziyor ve üç package peer
dependency listesinden çıkıyor.** `SystemBars` yeni, toast açık bir sheet'in üstünde görünüyor ve ekran
okuyucu onu okuyor, notch ve Dynamic Island flag'leri yeni telefonlarda doğru. Android'de yeni native kod var ve native package'lar
gidiyor; bu yüzden uygulamaların pod'ları yeniden kurup iki platformda da rebuild alması gerekiyor.

### Breaking change'ler {#breaking-changes-0200}

- **`react-native-edge-to-edge`, `react-native-toast-notifications` ve `react-native-device-info`
  artık peer dependency değil.** Artık 12 tane var, `react-native-tab-view` yine opsiyonel.
  Migration:
  1. `android/gradle.properties` içinde `edgeToEdgeEnabled=true` yazın. Expo 54 bunu kendisi yapar.
     Bkz. [Edge to edge](./getting-started/installation.md#edge-to-edge).
  2. Uygulama temanızın parent'ı bir `Theme.EdgeToEdge…` temasıysa, karşılığı olan
     `Theme.AppCompat…`, `Theme.MaterialComponents…` ya da `Theme.Material3…` temasını geri koyun.
     O style'lar `react-native-edge-to-edge`'e ait; aksi halde build başarısız olur. Üç butonlu
     navigation'daki yarı saydam şerit de onlarla birlikte gider. Expo kullanıyorsanız
     `react-native-edge-to-edge`'i `app.json` ya da `app.config.js` içindeki `plugins`'ten çıkarın;
     yoksa package gidince `expo prebuild` başarısız olur. Ardından `android` ve `ios` klasörleriniz
     generate ediliyorsa `npx expo prebuild --clean` çalıştırın; temayı da geri koyar. `--clean` iki
     klasörü de siler ve yeniden yazar: içlerinde elle yapılmış değişiklik tutan bir uygulama bunu
     çalıştırmamalı, temanın parent'ını elle değiştirmelidir.
  3. `react-native-keyboard-controller`'ı 1.18.0 ya da üstüne güncelleyin. Daha eskisi,
     `react-native-edge-to-edge` gidince Android'de uygulamanın üstünde ve altında boş bir şerit
     bırakabilir.
  4. Üç package'ı, Jest mock'larıyla birlikte kaldırın. Uygulamanızın kendisinin import ettiği
     package'ı tutun ve kendi `package.json`'ınızda listeleyin. `react-native-edge-to-edge`'i tutan
     bir uygulama onun `SystemBars`'ını kütüphaneninkiyle yan yana kullanmamalı.
     `react-native-edge-to-edge` mock'u olmadan Node 20'deki bir Jest koşumu takılabilir; bkz.
     [Node 20'de fake timer'lar](./guides/testing.md#fake-timers-on-node-20).
  5. `SystemBars`'ı `@tansuk/rott-ui`'dan alın. Package'ın component'indeki `'inverted'`, navigation
     bar'ı gizleme ve static method'ların karşılığı yok. `'auto'` yerine `style`'ı hiç vermeyin: daha
     önce mount edilmiş hiçbiri renk vermiyorsa ikonlar sistemin temasına uyar. TypeScript kullanmayan
     bir uygulamada `style='auto'` kullanımlarını kendiniz arayın: artık geçersiz bir değerdir.
  6. `deviceInfo.totalMemory` okumayı bırakın: `useRottContext()` artık onu vermiyor.
  7. Pod'ları yeniden kurun ve iki platformda da rebuild alın. Native kod yalnız New Architecture'ı
     destekler. Rebuild'e kadar Android navigation bar'ı sistemin rengini korur.
- **`ToasterNotificationProvider` artık export edilmiyor.** `toastRef`'inin tipi
  `react-native-toast-notifications`'tan geliyordu. Migration: `RottProvider` ya da
  `NotificationProvider` kullanın.
- **`Container`'daki bir layout prop'u artık bir kez sayılıyor.** Padding, margin, `borderWidth`, width,
  position ya da `opacity` iki kez uygulanıyordu: `paddingHorizontal={24}` 48 point veriyordu ve dıştaki
  yarısı arka plan rengini göstermiyordu. Padding ve `borderWidth` artık içeriğe; margin'ler, width,
  position ve `opacity` `Container`'ın kendisine ait; `noPadding` de hiç `paddingHorizontal` bırakmıyor. Migration: bu
  prop'lardan birini alan her `Container`'ı kontrol edin; telafi için bir değeri yarıya indirdiyseniz
  eski haline getirin. `absolute` prop'u verilen bir `Container` artık `position='absolute'` gibi
  sayfanın üstünde duruyor.
- **Default bir `Button`'ın, yani `flex` ve width verilmemiş olanın, artık kendi yüksekliği var.**
  Migration: default bir butonun flex eden bir şeyin yanında durduğu satırları ve sabit yükseklikli
  sütunları kontrol edin. Buton orada daha büyük bir pay alıyor (402'lik bir telefonda bir satırda 201
  point 230 oldu); farklı yükseklikte ya da farklı `flex`'li default butonlar da alanı öncekinden farklı
  boyutlarda paylaşıyor. Eşit butonlu satırlar değişmiyor; yalnız alt satıra geçen (`flexWrap`)
  satırlar değişiyor: her buton artık 56 genişlikten başlıyor ve sığmayanlar alt satıra geçiyor.
  `flex={1}` eski payı korur. Buton görünmediği için çevresine verdiğiniz sabit bir yüksekliğe artık
  gerek yok.

### Eklenenler {#added-0200}

- **`SystemBars`**, status bar'daki ve Android navigation bar'ındaki ikon ve butonların rengini
  ayarlar ve status bar'ı gizler. Bkz. [System Bar'ları rehberi](./guides/system-bars.md); orada
  [iOS 27'nin](./guides/system-bars.md#ios) önceden de olduğu gibi neyi yok saydığı da yazıyor.
- **Yukarı kaydırmak da toast'u kapatıyor** (sola ve sağa kaydırmak gibi), belli bir mesafe boyunca ya
  da kısa, hızlı bir flick ile; **üzerinde parmak varken de toast'un süresi duruyor.**
- **Toast artık kütüphanenin açık bir sheet, dialog, action menu, select ya da full-screen modal'ının
  üstünde görünüyor.** Önceden arkasında kalıyordu. Uygulamanızın React Native'den kendisinin render
  ettiği bir `Modal`'ın ve Android'in tarih ve saat dialog'unun üstünde görünmez. Sınır: Android'de
  `animationType: 'slide'` olan bir modal toast'un altından kapanırken toast birkaç frame boyunca iki
  kez görünür. Bkz. [Sheet ve modal'ların üstünde](./components/notification.md#above-sheets-and-modals).
- **Ekran okuyucu her toast'u alıyor:** bir kez okunuyor ve bir "Close" action'ı sunuyor. `onPress`'li
  toast bir butondur ve ekran okuyucu açıkken basılana, kapatılana ya da dördüncüsü onu dışarı itene
  kadar kalır. `blockTouchesWhileNotificationVisible` açıkken hiçbiri beklemez. Bkz.
  [Ekran okuyucular](./components/notification.md#screen-readers).

### Değişiklikler {#changed-0200}

- **Status bar tek bir stack.** `Container`, `SystemBars` ve React Native'in kendi `StatusBar`'ı
  birlikte sayılır; değer değer, en son mount edilen kazanır.
- **Hiçbiri renk vermiyorsa ikonlar sistemin light ya da dark temasına uyar** ve uygulama açıkken tema
  değişirse onlar da değişir.
- **Son `SystemBars` ya da `Container` gidince status bar yeniden görünüyor.** Önceden gizli
  kalıyordu. Kontrol edin: `Container`'lı ekranları olan bir uygulamadaki `Container`'sız ekranlar.
- **Yatayda Android uygulaması kamera cut-out'unun altına** Android 14 ve altında da çiziyor; Android 15
  bunu kendiliğinden yapar, 0.19.0 orada siyah bir sütun bırakıyordu. Yan dönen bir uygulama kenarları
  `useSafeArea()`'nın `left` ve `right` değerleriyle boş bırakır.
- **En çok üç toast açık olur.** Dördüncüsü en eskisini kapatır. Önceden sınır yoktu.
- **`variant` olarak paletinizdeki başka bir rengi alan toast** artık o renkte aynı kart: `info`
  ikonu, description ve `onPress` ile. Önceden yalnız title gösteren gri bir kutuydu.
- **Toast'a hızlı iki dokunuş `onPress`'i bir kez çalıştırır;** sistemde reduced motion açıkken de toast
  kaymadan fade eder.
- **Full-screen modal'ın header'ı artık cut-out'lu her iPhone'da ölçülen safe area'yı, en az 54 point
  olmak üzere, boş bırakıyor.** `react-native-device-info`'nun tanıdığı telefonlarda, Dynamic Island
  varsa birkaç point aşağı iner; notch'lı daha yeni bir telefonda o 54 point'e kadar inebilir.
- **Android'de `hasNotch` yalnız status bar yüksekliğine bakıyor;** `react-native-device-info`'nun
  model listesi kullanılmıyor.
- Kontrol edin: snapshot testlerinden toast package'ının her zaman çizdiği iki boş container ve
  `Container` içindeki eski `SystemBars` element'i çıkar. Açık bir modal'ın snapshot'ına `onShow`
  eklenir; kartından da `onClick` ve `onResponderGrant` gibi `Pressable` prop'ları çıkar. Default bir `Button`'a
  `flexBasis` ve `flexShrink` eklenir; layout prop'u alan bir `Container` da değişir.
- Kontrol edin: Jest testleriniz. `onPress`'li toast gösteren bir test `await act(async () => …)`
  kullanmalı; kendi `AccessibilityInfo` mock'unuz varsa ona daha fazla method gerekir. Bkz.
  [Jest testlerinizde](./components/notification.md#jest-tests). `hide` ya da `hideAll` sonrasında
  toast'un gitmiş olmasını bekleyen bir test, toast çıkana kadar yaklaşık 300 ms beklemeli.
  `Platform.OS`'i `'android'` yapan, Jest'in kendi `Modal`'ını kullanan ve iki modal'ı aynı anda açan
  bir test, ikincisini bulmadan önce timer'larını 500 ms'ye kadar ilerletmeli.

### Düzeltmeler {#fixed-0200}

- **Default bir `Button` artık yüksekliğini içeriğinden alan bir parent'ta görünüyor:** `Content`,
  `Item`, kart, `ButtonGroup` ya da iki butonlu `Footer` gibi. Orada iki platformda da yüksekliği yoktu. Yalnız
  içeriği kadar geniş bir parent'ta (örneğin `alignItemsCenter` altında) yine eldeki bütün yüksekliği
  alır; `flex={0}` bunu çözer.
- **`hasNotch` ve `hasDynamicIsland` yeni iPhone'larda doğru.** Model adı listesinden geliyorlardı;
  bu yüzden kurulu `react-native-device-info`'dan yeni bir telefonda ikisi de `false`'tu. Artık
  pencerenin safe area'sından geliyorlar. iPad'de ve iPhone Duo'da ikisi de `false`.
- **React Native'in `SafeAreaView`'i için deprecation uyarısı artık toast'lardan gelmiyor.**
- **Sheet, dialog ve full-screen modal içeriği artık her yerinden kaydırılabiliyor.** Düz metne ya da
  basılamayan başka bir şeye konan parmak iOS'ta içeriği hiç kaydırmıyor, Android'de yalnız ilk
  seferde kaydırıyordu.
- **iOS'ta** `sheetAnimation: 'slide-fade'` olan bir sheet kayıp çıktıktan sonra **ekran artık bir
  frame boyunca kararmıyor.**
- **Android'de aynı anda açılan iki modal'dan ikincisi üstte duruyor ve ilk basışı alıyor.** Çoğu kez
  birincinin altında kalıyordu ve ilk basış onu görünmeden kapatıyordu.
- **`blockTouchesWhileNotificationVisible` Android'de ve iOS'ta sayfayı ve toast'ı kilitler.** React
  Native'in New Architecture'ında etkisizdi.

### Cihazda kontrol edilmesi gerekenler {#needs-a-device-check-0200}

- Gerçek bir telefonda hiçbir şey denenmedi. Android 14 ve 8.0 emulator'larda çalıştırıldı; Android
  9'dan 13'e kadar olanlar ve eski architecture denenmedi.
- Hiçbir ekran okuyucu kulakla dinlenmedi.
- iPhone Duo'daki toast'lar yalnız simulator'da görüldü; açık telefonda `pageSheet` ya da `formSheet`
  içinde fold'un üstünden geçiyorlar.
- Full-screen modal header'ının `react-native-device-info`'nun tanıdığı iPhone'larda birkaç point aşağı
  inmesi ekranda görülmedi.

## 0.19.0 {#0190}

**İzin istemeyen bir rehber seçicisi ve beş package daha az.** Telefon alanı sistemin kendi seçicisini
açıyor ve yabancı bir numarayı artık yanlış bir Türkiye numarasına çevirmiyor. Maskeli alanlar artık
kendi kodumuz ve düzenlerken yaşanan hataları düzeltiyor. Desteklenen en düşük sürüm React Native
0.81 ve yeni native kod var; bu yüzden uygulamaların pod'ları yeniden kurup iki platformda da rebuild
alması gerekiyor.

### Breaking change'ler {#breaking-changes-0190}

- **Desteklenen en düşük sürüm React Native 0.81**; bu React 19.1 ve Node 20.19.4 demek. Migration:
  önce uygulamanızı 0.81 ya da üstüne yükseltin.
- **Beş package artık peer dependency değil:** `date-fns`, `@react-native-community/netinfo`,
  `react-native-mask-input`, `react-native-linear-gradient` ve `react-native-select-contact`. Artık 15
  tane var, `react-native-tab-view` yine opsiyonel. Migration: beşini, Jest mock'larıyla birlikte
  kaldırın. Uygulamanızın kendisinin import ettiği package'ı tutun ve kendi `package.json`'ınızda
  listeleyin.
- **Rehber butonu artık izin istemiyor.** Migration: yalnız bu buton için duruyorlarsa uygulamanızın
  `AndroidManifest.xml` dosyasından `READ_CONTACTS`'ı, `Info.plist` dosyasından
  `NSContactsUsageDescription`'ı kaldırın. `react-native-select-contact`, `READ_CONTACTS`'ı kendi
  manifest'inde tanımlar; bu yüzden o package'ı kaldırana kadar izin uygulamanızda kalır.
- **Yeni native kod var; Android'de ilk kez (Kotlin).** Migration: pod'ları yeniden kurun ve iki
  platformda da rebuild alın. O zamana kadar rehber butonu "Rehber açılamadı. Numarayı elle yazın."
  mesajını gösterir. Native kod yalnız New Architecture'ı destekler. Uygulamanız `ReactFragment`'i
  `ReactActivity`'den türemeyen bir activity'de barındırıyorsa
  [sonucu iletin](./getting-started/installation.md#forward-activity-results); `onActivityResult`'ı
  `super` çağırmadan override ediyorsa `super` çağrısını ekleyin. Yoksa seçilen numara hata vermeden
  kaybolur.
- **Telefon alanı yabancı numaraları reddediyor.** Başka bir ülke kodu taşıyan, seçilen, yapıştırılan
  ya da otomatik doldurulan bir numara, alanı olduğu gibi bırakır, `onChangeText` çağrılmaz ve bir
  mesaj nedenini söyler. Önceden yanlış bir Türkiye numarasına çevriliyordu. Seçilen bir numarada ayrıca
  `+90` ya da `0`'dan sonra tam on rakam olmalıdır. Kontrol edin:
  [Alanın aldığı numaralar](./components/input-phone.md#numbers-the-field-takes).

### Eklenenler {#added-0190}

- **Telefon alanı iOS ve Android'de sistemin rehber seçicisini açıyor** ve yalnız kullanıcının seçtiği
  numarayı okuyor. Eski buton Android'de `READ_CONTACTS` istiyor, sonra Android 11 ve üstünde hiçbir
  şey açmıyordu; çünkü önce sisteme seçiciyi açabilecek bir uygulama olup olmadığını soruyordu ve
  sistem Android 11'den beri hayır diyor. Bkz. [Rehberden seçim](./components/input-phone.md#contacts-picker).
  0.89'dan eski bir React Native ile iOS'ta, seçici üstünde açıkken bir `Modal`'ı kodla kapatan
  uygulama takılı kalır.
- **Telefon alanı bir numarayı neden almadığını söylüyor**, hata satırında ve ekran okuyucuya. İki yeni
  key `INPUT.PHONE.NOT_TURKISH` ve `INPUT.PHONE.CONTACTS_UNAVAILABLE`; bkz.
  [Mesajlar](./components/input-phone.md#messages).

### Düzeltmeler {#fixed-0190}

- **`Input type="creditCard"`, `"expireDate"` ve `"iban"` `value` olmadan yazılanı tutuyor.** Parent
  `value`'yu geri vermedikçe alan her tuşta boş görünüyordu. `value` olmadan alan artık bildirdiği
  metni, böyle bir parent'ın göstereceği gibi gösteriyor; `value` ile hiçbir şey değişmiyor, yeniden
  `undefined` olan bir `value` alanı temizliyor. `onChangeText` eskisiyle aynı metinle çağrılıyor.
  `value` olmayan bir IBAN alanı ayrıca QR ikonuyla başlıyor (temizleme ikonunu gösteriyordu) ve
  focus aldığında `TR` yazıyor; `value=''` ile olduğu gibi.
- **`Input type="cvc"` `maxLength={4}` ile 4 rakamlı kodu alıyor.** Alan kodu her zaman 3 rakamda
  kesiyordu; bu yüzden American Express kodları girilemiyordu. Artık kesmeyi ve native sınırı
  `maxLength` belirliyor; varsayılanı 3, bu yüzden verilmezse hiçbir şey değişmiyor.
- **`Input`'a verilen `flex` etkili oluyor.** Atılıyordu, bu yüzden alan hiç büyümüyordu. Artık
  yalnız dıştaki wrapper'a uygulanıyor. Kontrol edin: zaten `flex` verdiğiniz bir `Input` artık
  parent'ını dolduracak kadar büyüyecek.
- **`Input type="creditCard"`'ın varsayılan placeholder'ı `****-****-****-****`.** Alan tire
  yazarken placeholder boşluk kullanıyordu. Kontrol edin: `placeholder` verilmeyen bir kart
  input'unun snapshot testleri değişir.
- **Kart, IBAN ve son kullanma tarihi alanlarında bir ayracı silmek önündeki rakamı siliyor**, telefon
  alanındaki gibi. Önceden hiçbir şey olmuyor, alan takılmış gibi görünüyordu.
- **Kart, IBAN, son kullanma tarihi ve telefon alanlarında imleç düzenlediğiniz yerde kalıyor.** Ortada
  yapılan bir düzenlemeden sonra bir rakamın yanlış tarafına atlıyordu; sonraki silme sağındaki rakamı
  alıyordu. Kontrol edin: bu alanların snapshot testlerine `onSelectionChange` eklenir.
- **Yapıştırılan telefon numarası yapıştırıldığı yerden okunuyor.** Sabit `0`'ın arkasına ya da başka
  bir numaranın içine yapıştırılan numara rakam kaybedebiliyordu: `0`'ın arkasına yapıştırılan
  `+90 532 987 65 43`, `0(905) 329 87 65` oluyordu. Bütün bir numaranın önündeki `090` da ülke kodu
  olarak okunuyor.
- **`disabled` bir telefon alanının rehber butonu da, `disabled` bir IBAN alanının temizleme butonu da
  disabled.** İlkine basılabiliyor ve numara değişiyordu; ikincisi hiçbir şey yapmıyordu ama ekran
  okuyucu onu etkin bir buton gibi okuyordu. `disabled` ve `onPress` verilen bir input ikonu artık her
  alanda disabled bir buton; ikondaki `disabled` önceden yok sayılıyordu. Select, checkbox ve
  `ToggleRow` böyle bir ikonu artık ekran okuyucu action'ı olarak sunmuyor; `CommonItem`'ın sağ ikonu
  da sol ikonu gibi kendi `disabled`'ına uyuyor.
- **`rightIcon.onPress` vermediğinizde IBAN alanının QR ikonu süs olarak çiziliyor.** Hiçbir şey
  yapmayan bir butondu. Kontrol edin: boş bir IBAN alanının snapshot testleri değişir.
- **Uzun bir hata mesajı kendi satırının içinde kalıyor** ve alt satıra geçiyor, her alanda. Önceden
  kenardan taşıyordu; büyük font'ta sonu kesiliyordu.
- **`Skeleton` `react-native-svg` ile çiziliyor** ve aynı görünüyor. Kontrol edin: skeleton içeren
  snapshot testleri değişir. `react-native-svg`'yi elle mock'layan bir Jest setup'ının mock'unda
  `Defs`, `LinearGradient`, `Rect` ve `Stop` olmalı.

### Cihazda kontrol edilmesi gerekenler {#needs-a-device-check-0190}

- Rehber seçicisi bir Android 15 emulator'ünde ve iOS simulator'larında denendi. Henüz kontrol
  edilmeyenler: gerçek telefonlar, Samsung ve Xiaomi rehber uygulamaları, Android 17 (belgelerine göre
  orada yeni bir sistem seçicisi açılıyor), Android 7-14, Android 16 ve iOS 15-18.
- Mesaj VoiceOver ya da TalkBack ile kontrol edilmedi; otomatik doldurma denenmedi.

## 0.18.1 {#0181}

**Yeni React Native sürümleri, yeni iPhone'lar ve rehberden seçim için düzeltmeler.** Bir düzeltme
release'i; API değişikliği yok.

### Düzeltmeler {#fixed}

- **`RottProvider` altındaki bir uygulama, React Native 0.87 ve üstünde development build'de yeniden
  açılıyor.** `RottProvider` gizli bir modal tutar ve görünmeyen bir modal, React Native 0.87'nin
  kaldırdığı `InteractionManager`'ı okuyordu: ilk render hata fırlatıyordu, herhangi bir modal'ı
  kapatmak da. Release build'ler etkilenmiyordu. 0.82 ile 0.86 arasında aynı okuma bir deprecation
  uyarısı basıyordu; o da kalktı. React Native 0.80'den beri bu tür handle'lar varsayılan olarak
  hiçbir şey yapmadığı için orada başka bir şey değişmiyor. 0.79 ve altında
  `InteractionManager.runAfterInteractions`'a verilen bir callback artık bir modal'ın 250 ms'lik
  kapanma animasyonunu beklemiyor.
- **React Native 0.85 ve üstünde OTP input'un hücrelerinin herhangi bir yerine dokunmak yeniden
  field'a ulaşıyor.** Gizli field, 0.85'in kaldırdığı `StyleSheet.absoluteFillObject` ile
  yerleştiriliyordu; bu yüzden hücreleri kaplamıyordu. Release build'ler de etkileniyordu. `Skeleton`
  da aynı stili kullanıyordu, artık kullanmıyor; görünümü değişmiyor.
- **`react-native-device-info`'nun tanımadığı iPhone'larda full-screen bir modal'ın header'ı artık
  saatle ve Dynamic Island'la üst üste binmiyor.** O package notch'u ya da Dynamic Island'ı model adından tanır; bu yüzden
  listesinden yeni bir iPhone (15.0.2 dahil iPhone 17e ve iPhone 18 ailesi; 14.1.0 öncesinde ayrıca
  iPhone 16e, diğer iPhone 17 modelleri ve iPhone Air) notch'u ve Dynamic Island'ı olmayan bir
  telefonun boşluğunu alıyordu. Header orada artık ölçülen safe area'yı kullanıyor. Tanınan
  telefonlar, iPad'ler ve Android eskisi gibi görünür.
- **`Input type="phone"` rehber butonu artık kullanıcının yazdığı numarayı silmiyor.** Rehber
  açılamadığında ya da seçilen kişide hiç rakam olmadığında alan temizleniyordu. Artık metnini
  koruyor ve `onChangeText` çağrılmıyor.
- **README'deki kurulum komutu artık `@react-native-community/datetimepicker`'ı içeriyor**; zorunlu
  olduğu halde eksikti.

### Cihazda kontrol edilmesi gerekenler {#needs-a-device-check}

- Header iPhone 17 (klavye açıkken ve uygulama arka plandan döndükten sonra da) ve iPhone 18 Pro
  simülatörlerinde, ayrıca hiçbir şeyin değişmediği iPhone Duo
  simülatöründe kapalı, yatay açık ve dikey açık halde kontrol edildi (iOS 27.3, Debug). React Native
  düzeltmeleri testlerde React Native 0.89.1'in JavaScript'iyle kontrol edildi, henüz onunla build
  alınmış bir uygulamada değil. Hâlâ kontrol edilecek: gerçek bir iPhone ve gerçek cihazda rehberden
  seçim.

## 0.18.0 {#0180}

**Yeni bir default görünüm ve yok sayılan seçenekler artık çalışıyor.** Default renkler, font'lar ve paketle gelen görseller bir Rottweiler theme'ine geçiyor; Rott UI'ın çıktığı uygulamaya ait hiçbir şey pakette kalmıyor. Theme'deki referans cihaz ve font'lar etkili oluyor, boyutlar yüzde kabul ediyor ve bir modal'ın çizilmesi için artık `visible: true` gerekmiyor. Native iOS koduyla iPhone Duo desteği de ekleniyor; bu yüzden uygulamaların pod'ları yeniden kurup rebuild alması gerekiyor. Neyin kontrol edileceği her değişikliğin yanında yazıyor.

Bu, 0.16.1'den sonraki ilk release'tir. 0.17.0 sürümü hazırlanmış ama npm'de hiç yayımlanmamıştı:
onun değişiklikleri bu release'in parçasıdır ve diğerleriyle birlikte burada listelenir. Bunlar
`Input` için multiline text area'lar, label `inset` seçeneği, `Content`'in içteki scroll view'ına
erişim ve varsayılan `Input` label'larını hafifçe kaydıran bir görsel düzeltmedir.

### Breaking change'ler {#breaking-changes}

- **Paket artık native iOS kodu içeriyor.** Pod'ları yeniden kurun ve uygulamayı rebuild edin. Yalnız
  New Architecture desteklenir; Android'e native kod eklenmez. Yalnız JavaScript'ini güncelleyen bir
  uygulama eski layout ile çalışmaya devam eder. Kontrol edin: `pod install` `RottUI`'ı listeler.
- **Yalnız iPhone Duo'da, bir sheet'in sayısal `height` değeri sheet'in yerleştirildiği alanın
  yüzdesidir** (açık ekranın bir yarısı ya da şeridin yanında kalan pencere), tam bir telefon
  ekranının değil. Kontrol edin: Duo simulator'ında sayısal `height` verdiğiniz sheet'leri açın; böyle
  bir sheet kaydırılmaz, formlar için `height: 'auto'` kullanın. Bkz.
  [Sheet yükseklikleri](./guides/iphone-duo.md#sheet-heights).
- **Yalnız iPhone Duo'da, bir sheet default olarak keyboard'u izliyor.** `fullScreen` olmayan bir
  sheet, `height`'ı ne olursa olsun keyboard ile yükselir ve ikisine birden yer yoksa alçalır; çünkü
  keyboard, sheet'in içinde durduğu ekran yarısını kaplar. Kontrol edin: Duo simulator'ında alan
  içeren sheet'lerinizi açın; birini yerinde tutmak için `sticksToKeyboard: false` verin.
- **Yalnız iPhone Duo'da, library overlay'leri uygulama landscape tutulurken açıldığında artık onu
  portrait'e çevirmiyor.** Kontrol edin: modal, dialog ve action menu'lerinizi landscape'te açın.
- **Default renkler değişti.** `primary` artık pas rengi (`#A33C08`, eskiden camgöbeği), `secondary` tan (`#EBA75E`, eskiden sarı). Griler, `danger`, `success`, `warning`, `info`, `mint`, primary, warning ve danger tone'ları, `success-notification` ve neutral alpha renkleri de değişti; tam liste [Renkler](./theming/colors.md) sayfasında. Migration: eski görünümü korumak için [Önceki renkleri koruyun](#keep-the-previous-colours) bölümündeki paleti `rott.config.ts` dosyanıza koyun. Renk içeren snapshot testleri değişir. Kontrol edin: yeni `primary` koyudur; bu yüzden `primary-outline` ve primary renkli metin veya ikonlar, default `Container` (`grey-800`) gibi koyu bir yüzeyde zor okunur: yaklaşık 2,2:1 (eski primary'de yaklaşık 2,8:1 idi). Orada solid `primary` ya da `secondary-outline` kullanın; bkz. [Koyu Yüzeyler](./theming/colors.md#dark-surfaces).
- **Default font'lar değişti ve `fontFamilies` rol bazında.** Önceki default font'un yerini Public Sans aldı; Bricolage Grotesque ExtraBold ise isteğe bağlı `display` rolüdür. Önceki default font'un dosyaları paketten çıkarıldı. Yedi rol: `light`, `regular`, `medium`, `semiBold`, `bold`, `extraBold` ve `display`; bkz. [Tipografi](./theming/typography.md#font-roles). Migration:
  - Yeni font'ları iOS ve Android projelerinize bağlayın; aksi halde metin sistem font'unu gösterir. Adımlar [Font'ları Uygulamanıza Bağlayın](./theming/typography.md#link-the-fonts-to-your-app) bölümünde.
  - Önceki font'un adlarıyla key'lenmiş bir `fontFamilies` eşlemesi artık bir şey yapmaz. Rol bazında yazın, örneğin `{ medium: 'Inter-Medium', bold: 'Inter-Bold' }`.
  - Rol olmayan bir font adı olduğu gibi kullanılır: uygulamanız o font'u bağlıyorsa `fontFamily="Inter-Black"` çalışmaya devam eder. Önceki default font'u korumak için dosyalarını kendiniz bağlayın ve her rolü istediğiniz font'a eşleyin, örneğin `{ light: 'YourFont-Light', regular: 'YourFont-Book' }`.
  - `fontWeight` farklı bir font seçer: `400` artık `regular` (eskiden bir light font'tu), `500` `medium`, `600` ve `'normal'` `semiBold`, `800` ve `900` `extraBold`. Aynı kalınlıkta metin biraz farklı görünebilir.
- **Paketle gelen görseller ve yükleme animasyonu kaldırıldı.** Rott UI artık dört görselle gelir: `rott-happy`, `rott-sad`, `rott-curious` ve `rott-asleep`. Diğerleri önceki bir uygulamadan kalma artwork'tü ve animasyonla birlikte kaldırıldı. Kaldırılmış bir adla `Image name="..."` hiçbir şey çizmez; development'ta ad başına bir kez `no image is registered under "<name>"` uyarısı loglar. Migration:
  - Kullandığınız görselleri `src/assets/images/` içine koyun (dosya adıyla bulunurlar, bkz. [Asset Auto-Discovery](./theming/rott-config.md#asset-auto-discovery)) ya da `rott.config.ts` içinde `images` altına kaydedin: `images: { 'my-logo': require('./assets/my-logo.png') }`.
  - `ResultScreen` `state`, `EmptyState` `name`, `Header` `logo` ve `image` prop'ları aynı adları alır.
  - Default empty state'ler değişti: `List` `rott-asleep`, `SelectInput` ve `AlertDialog` `rott-curious` gösterir.
  - Boş bir `rott.config` (`defineRottConfig({})`) paketle gelen hiçbir görseli kaydetmez. O default empty state'ler bu durumda resim göstermez ve yukarıdaki uyarıyı loglar. Dört görseli geri getirmek için `images: { ...defaultThemeConfig.images }` ekleyin ya da kendi `name`'inizi veya bir `icon` verin. Bkz. [Boş Config](./theming/rott-config.md#empty-config).
- **On bir ikon kaldırıldı.** Beşi önceki bir uygulamanın logolarıydı. Diğer altısı `fast-icon`, `qr-menu`, `menu-money-transfer`, `Global`, `near-map` ve `near-bulleted-list`. Migration: `near-map` yerine `location-map`, `near-bulleted-list` yerine `bulleted-list` kullanın (kopyalarıydılar); diğerleri için `src/assets/icons/svg/` altına kendi SVG'nizi ekleyin. Kaldırılmış bir ikon adı hiçbir şey çizmez.
- **`isFastTransfer`, `ButtonGroup` ve `ResultScreen`'den kaldırıldı.** Artık paketle gelmeyen bir ödeme ağı logosunu gösteriyordu. Migration: prop'u kaldırın; kendi resminizi `ButtonGroup`'un `image` prop'u ile verin.
- **Metin, ikon ve spinner üzerinde durdukları yüzeyi izler.** Eskiden beyaza sabitlerdi.
  - `Button` ikonları ve yükleme spinner'ı label rengini alır. Outline olmayan bir variant'ta solid built-in bir `backgroundColor` (`primary`, `secondary`, `danger`, `success`, `warning`, `info`, `mint` veya `white`) veren `Button`, o arka plan için okunaklı metin rengini alır.
  - Built-in bir arka planı olan (`transparent` olmayan) `Alert`, `InputValidation` ve `Header` aynısını yapar. `Header`; `transparent`, `*-outline` arka plan (o da transparent'tır), `defaultBackgroundColor` (bu durumda bar `backgroundColor` ne derse desin `grey-800`'dür) ve literal renk ile beyaz kalır.
  - `secondary` ve `warning` üzerindeki metin artık `grey-900`, `info` üzerinde beyaz (eskiden `grey-900`); çünkü yeni renkler için okunaklı çiftler bunlardır.
  - Açıkça verilen `color`, `variant` veya ikon `variant`'ı her zaman kazanır. Migration: bu arka planlardan birinde beyaz içeriğe güveniyorsanız `color="white"` (ya da ikon `variant`'ı) verin.
- **`referenceDevice` etkili oluyor.** Boyutlar her zaman 390×844'ten ölçekleniyordu. Kontrol edin:
  `rott.config` ya da `RottProvider` config'iniz başka bir cihaz veriyorsa genişlik, yükseklik, margin
  ve padding'ler artık ondan ölçeklenir. Buton metni dışındaki metin boyutları ölçeklenmez. Eski görünümü
  korumak için key'i kaldırın.
- **`fontFamilies` etkili oluyor.** Her font rolünü kendi font'unuza eşler, örneğin `bold: 'Inter-Bold'`,
  tüm component'lerde. Kontrol edin: zaten verdiğiniz bir eşleme rol bazında olmalı ve uygulamaya eklenmiş
  font'ların adlarını içermelidir. Rol olmayan bir key, örneğin bir font adı, bir şey yapmaz. Bkz.
  [Özel Fontlar](./theming/typography.md#custom-fonts).
- **`RottProvider`'a verilen renkler etkili oluyor.** `config.colors` yalnızca yeni adlar ekleyebiliyordu;
  `primary` gibi built-in bir ad theme'in değerini koruyordu. Artık `rott.config` o rengi kendisi
  değiştirmedikçe provider'ın rengi kazanır; default ile aynı string olan bir `rott.config` girdisi
  sayılmaz. Kontrol
  edin: `config.colors`'ta zaten verdiğiniz built-in adlar artık o renkleri değiştirir; eski görünümü
  korumak için onları kaldırın. Uygulama çalışırken yapılan bir değişiklik yeniden render olan yerde
  görünür; her yerde uygulamak için `RottProvider`'ın `key`'ini değiştirin. Bkz.
  [RottProvider'dan Renkler](./theming/colors.md#colours-from-rottprovider).
- **`width`, `height` ve `min*`/`max*` prop'larındaki yüzdeler uygulanıyor.** `width="50%"` tiplerden geçiyor
  ama bir şey yapmıyordu. Kontrol edin: kit component'lerinde yüzde string'lerini arayın; yatay margin ile
  `width="100%"` parent'ından geniş olur, orada width'i kaldırın.
- **`Modal.showModal`, modal'ı `visible: true` olmadan çiziyor.** Kontrol edin: `visible` verilmediği için
  hiçbir şey göstermeyen bir çağrı artık modal'ını gösterir. Gizli tutmak için `visible: false` verin.
- **Dört toast renginin hepsi theme'den geliyor.** `success-notification`, `danger-notification`,
  `warning-notification` ve `info-notification`, ilgili toast'ın rengini belirler; toast'lar eskiden sabit
  değerler kullanıyordu. Kontrol edin: bu adlarla rengini değiştirdiğiniz bir toast artık onları izler ve
  default success toast'ı teal yerine yeşildir (`#5CC98A`).
- **`EmptyState` linki koyu yüzeyde okunaklı.** `secondaryAction` her zaman `primary` idi (rust, default
  `Container` üzerinde yaklaşık 2.2:1). Artık empty state beyaz bir title ya da description
  gösteriyorsa (default ya da sizin verdiğiniz) `secondary`, aksi halde yine `primary`; bu yüzden `AlertDialog` değişmez. `secondaryAction`
  üzerindeki yeni opsiyonel `variant` rengi belirler ve her zaman kazanır. Kontrol edin: beyaz bir title ya
  da description'ın altındaki link rust'tan tan'a döner; korumak için `variant: 'primary'` verin.
- **`@react-native-community/datetimepicker` bir peer dependency.** `DateInput` onu hep kullanıyordu,
  ancak listelenmediği için package manager onu istemiyordu. Kontrol edin: Rott UI kullanan ve bu paketi
  kurmamış bir uygulamanın build'i başarısız olur; 8.0.0 veya üstünü kurun. Bkz.
  [Kurulum](./getting-started/installation.md#install-peer-dependencies).
- **`Button` `size.width` ve `size.height` tip kontrolünden geçiyor.** Bir boyut ya da sayı almaları
  gerekiyordu ama her metni kabul ediyorlardı; artık `xl` ve `xxl` dahil `Size | number` alıyorlar.
  Kontrol edin: `height: 'huge'` gibi boyut olmayan bir metin artık tip hatasıdır; default yükseklikte
  çiziliyordu.
- **Built-in metinler dili izliyor.** `DateInput`'un default placeholder'ı ve `AlertDialog.test()`'in
  metinleri her zaman Türkçeydi; artık çevrilmiş metinlerden geliyorlar ve `RottProvider`'da ayarlanan
  dili izliyorlar. Açıkça verilen bir `placeholder` yine kazanır. Kontrol edin: dili ayarlamayan bir
  uygulama İngilizce metni ("Select a date") alır; Türkçe metni korumak için `options.language`'ı
  `tr-TR` yapın ya da `placeholder` verin. Böyle bir `DateInput`'un snapshot testleri değişir.
- **Boşaltılan telefon alanı `''` bildiriyor.** `Input type="phone"` ve `PhoneInput`, numaranın
  tamamı silindiğinde `'0'` bildiriyordu; artık `''` bildiriyor (bkz. Düzeltmeler altındaki telefon
  maddeleri). Migration: `'0'` için geçen bir `required()` kuralı ya da başka bir boşluk kontrolü
  artık, olması gerektiği gibi, geçmez; değeri `'0'` ile karşılaştıran kodu ve testleri değiştirin.
  Tam bir numara eskisi gibi bildirilir.
- **Label'sız bir CVC input'u yalnız yardım butonunu gösteriyor.** `label`'sız bir `Input
  type="cvc"` ve tek başına kullanılan `CVCInput` artık "(KART ARKASINDAKI ŞİFRE)" metnini
  göstermiyor. Yalnız soru işareti ikonu rakamların yanında görünür: aynı diyaloğu açan, "CVC - Kart
  Doğrulama Kodu" adlı bir buton. `label` varsa metin label satırında durur, satır dar kalırsa
  yalnız ikon (bkz. Düzeltmeler altındaki CVC maddesi). Migration: yardım metnini arayan bir test
  onun yerine butonu adıyla arar; CVC input'u içeren snapshot testleri değişir.
- **`DateInput` testleri değişiyor.**
  - Android'de `date-input-modal`, `date-input-confirm-button`, `date-input-clear-button` ve
    picker'ın `date-input-test-id`'si artık element değil: alan sistem dialog'unu açar, `testID` de
    ona gider. Migration: `date-input-value-container`'a dokunun, dialog'un seçeneklerini okumak
    için `DateTimePickerAndroid.open`'ı izleyin (spy) ve ona verilen `onChange` ile cevap verin;
    bkz. [Android'de test](./components/input-date.md#testing-on-android).
  - `date` modunda picker'ın `value`, `minimumDate` ve `maximumDate` değerleri gününün öğle saatinde
    duruyor; gece yarısındaydılar. Migration: bunları okuyan bir test günü karşılaştırır.
    `onDateChange` yine gece yarısını verir.
- **Daha fazla kontrol screen reader için buton.** `Button`, `Header`'ın geri kontrolü ve
  basılabilir ikonları, `BottomMenu` ve `ActionMenu` öğeleri, `DateInput` alanı ve CVC yardım ikonu
  artık `accessibilityRole="button"` taşıyor (bkz. Düzeltmeler altındaki maddeleri). Migration:
  butonu rolüyle bulan ve tek eşleşme bekleyen bir test, örneğin `getByRole('button')`, artık birden
  fazla bulabilir; adını verin, örneğin `getByRole('button', {name: 'Kaydet'})`. Bu component'lerin
  snapshot testlerine `accessibilityRole` ve `accessibilityLabel` eklenir.
- **Renk verilmemiş `Input` ikonları metin rengini alıyor.** `variant` ya da `color` verilmemiş bir
  `leftIcon` veya `rightIcon` beyazdı; artık input'un metin rengini alıyor: `light` temada
  `grey-900`, `dark` temada `white` (bkz. Düzeltmeler altındaki madde). Migration: bilerek beyaz
  bıraktığınız bir ikon, örneğin koyuya boyadığınız bir alanda, `variant: 'white'` ister.
- **Built-in ikonlar package'ın `.svgrrc`'si ile çiziliyor. Güncellemeden sonra Metro'yu bir kez
  `--reset-cache` ile başlatın.** Package artık ikonların renklerini `fill` ve `stroke`'a çeviren
  SVG transformer config'ini içeriyor (bkz. Düzeltmeler altındaki madde). Migration:
  - Metro'yu bir kez `--reset-cache` ile başlatın, örneğin `npx react-native start --reset-cache`.
    Metro dönüştürdüğü her dosyayı içeriğine göre cache'ler ve bu release'te ikon dosyalarının çoğu
    değişmedi; bu yüzden onsuz ikonlar eski dönüşümün renklerini korur: kendi `.svgrrc`'si olmayan
    bir uygulamada siyah ya da gri.
  - Başka değerler içeren kendi `.svgrrc`'si olan bir uygulama: bu değerler artık Rott UI'ın
    ikonlarına değil, yalnız uygulamanın kendi ikonlarına uygulanır. Rott UI'ın ikonlarını `variant`
    ve `color` ile renklendirin.
- **Kaydırılabilir bir `Content` içindeki dokunuş, klavye açıkken hedefine ulaşıyor ve klavye açık
  kalıyor.** `scrollEnabled` ya da `keyboardAvoidingView` verildiğinde `Content`'in scroll view'ı
  React Native'in varsayılanını koruyordu; bu yüzden bir alan odaktayken bir button, satır ya da
  chip'e ilk dokunuş yalnızca klavyeyi kapatıyordu. Artık `Container` ve `ModalContainer` gibi
  `keyboardShouldPersistTaps='handled'` veriyor; `scrollViewProps` içindeki bir değer yine kazanır.
  Kontrol edin: klavye açıkken kaydırılabilir bir `Content` içindeki bir button'a tek dokunuş artık
  çalışır, boş bir alana dokunmak ise klavyeyi yine kapatır. Bir button ya da satırın karşıladığı
  dokunuş artık klavyeyi kapatmaz: bir Gönder ya da İleri button'u klavye açıkken çalışır, açtığı
  bir sheet, modal ya da alert de klavye açıkken görünür. Migration: sheet açan ya da bir sonraki
  adıma geçen handler'larda `Keyboard.dismiss()` çağırın ya da eski davranışı
  `scrollViewProps={{keyboardShouldPersistTaps: 'never'}}` ile koruyun. Kaydırılabilir bir
  `Content`'in snapshot testi, scroll view'ında `keyboardShouldPersistTaps="handled"` kazanır.
- **`DateInput` `date` modunda `minimumDate`'ten önceki bir anı hiç bildirmiyor.** Minimumdan önceki
  bir gün `minimumDate` ile değiştiriliyor, sonra gününün gece yarısına çekiliyordu; minimumun kendi
  günü de bu gece yarısını veriyordu. Bu yüzden saati olan bir `minimumDate` (örneğin bugün 15:00)
  aşılıyor ve uygulamanın `date >= minimumDate` kontrolü başarısız oluyordu. Seçilen günün gece
  yarısı `minimumDate`'ten önceyse `onDateChange` artık `minimumDate`'in kendisini veriyor; diğer her
  gün iOS'ta ve Android'de, `modal-date` listesinin günleri için de, yine gece yarısını veriyor.
  `maximumDate` hiç aşılmıyordu; `time` ve `datetime` modları değişmedi. Kontrol edin:
  - Alışılmış "şu andan önce değil" kurulumunda, `minimumDate={new Date()}`, bugünü seçmek artık gece
    yarısını değil, bugünü o `minimumDate`'in saatiyle verir.
  - Minimumun gününde bir `value` ile mount olan bir alan (örneğin yerel gece yarısı olarak okunan
    `'2026-12-19'`) mount'ta eskisi gibi `onDateChange`'i çağırır, ama artık aynı gece yarısıyla
    değil `minimumDate` ile. `Date`'i ya da bir ISO string'i saklayan bir uygulama, ekran açılınca
    değerinin değiştiğini görür: form "dirty" olur, "kaydedilmemiş değişiklikler" uyarıları ya da
    autosave tetiklenebilir. Migration: değeri değişmiş saymadan önce anı değil günü karşılaştırın
    ya da yalnızca gün önemliyse `minimumDate`'i gece yarısında verin (`startOfDay(new Date())`).
  - `startOfDay(minimumDate)` bekleyen bir test artık `minimumDate`'i görür.
- **`Badge`, `Chip` ya da `Button` çizen testler bunların büyük yazı düzenini görüyor.** Bu
  component'ler artık sistem yazı boyutu büyütüldüğünde label'larıyla birlikte büyüyor (bkz.
  Düzeltmeler altındaki maddeleri) ve React Native'in Jest mock'u varsayılanın iki katı bir yazı
  boyutu bildiriyor (`react-native/jest/mocks/NativeModules.js` içinde `fontScale: 2`). Jest setup'ı
  bu değeri koruyan bir uygulamada bu component'ler testlerde büyük yazıdaki gibi çizilir; doğrudan
  ya da `ButtonGroup`, `AlertDialog`, `ActionMenu`, `EmptyState`, `ResultScreen`, `ChipGroup`,
  `CommonItem`, `ToggleRow` ve `viewType='button'` olan bir `DateInput` içinde. Snapshot'larda
  yalnızca style anahtarları değişir:
  - bir `Badge`'de, bir `Chip`'in touch row'unda ve label'ı olan bir `Button`'da `height` yerine
    `height: undefined` ve bir `minHeight`: aynı değer, ya da component'in kendi `minHeight`
    prop'u daha büyükse o. `circle` bir buton, `style`'ı `height`, `minHeight` ya da `maxHeight`
    veren bir buton, `maxHeight` prop'u ya da yüzde bir `minHeight` verilen bir `Badge`, `Chip` ya
    da `Button` ve sayısal bir `height` prop'u verilen biri (bir `Badge` ya da `Chip`'i sınırlar;
    bir `Button`'da `size`'ın yanında sayı olmayan bir yükseklik verir) değişmez;
  - `shape='pill'` olan bir `Badge`'de ve bir `Chip`'in pill'inde `borderRadius: 9999`;
  - bir `Chip`'in pill'inde `height` yerine `height: undefined` ve `bottom` (`md` için 2, `sm` için
    6), gövdesinde de aynı değerde bir `paddingVertical`.

  Label'ların kendisi normal yazı boyutundakiyle aynıdır. Bir `Button`'ın yüksekliği üzerindeki
  assertion'lar başarısız olur; örneğin varsayılan bir buton için `toHaveStyle({height: 108})`
  (56 point'i mock'un penceresine göre ölçeklenmiş hâli). Çözüm, testleri Rott UI'ın kendi Jest
  setup'ı ve örnek uygulamasınınki gibi normal yazı boyutunda başlatmaktır; uygulamanın Jest setup
  dosyasına şu satırları ekleyin:

  ```ts
  import {Dimensions} from 'react-native'

  Dimensions.set({
    window: {...Dimensions.get('window'), fontScale: 1},
    screen: {...Dimensions.get('screen'), fontScale: 1},
  })
  ```

  Ya da farkların yalnızca bunlar olduğunu kontrol edip snapshot'ları güncelleyin (`jest -u`).

- **Ekran okuyucu adlarının testleri değişiyor.** Kütüphane artık kontrollerini ekran okuyucular için
  adlandırıyor ve gizliyor (bkz. [Ekran okuyucular](#screen-readers-0180)). Kontrol edin:
  - Bir test, adı olmayan bir kontrol için `[rott-ui]` uyarısı yazdırabilir; kontrole bir ad verin.
  - React Native Testing Library, ekran okuyuculardan gizlenen elementleri gizler: süsleme ikonu, devre
    dışı alanın kilidi, seçilebilir satırın check box'ı ve hiçbir şeyi kapatmayan scrim yalnız `testID`
    ile, `{includeHiddenElements: true}` verilerek bulunur.
  - Dışarı dokununca kapanan açık bir sheet'te "Close" adlı bir element, scrim, vardır. Sheet'te kendi
    Close butonunuz da varsa "Close" label'ı ya da adı ile yapılan bir sorgu iki element bulabilir.
  - `rightElement` yanındaki `onPress`'li bir `Header` `rightIcon` hiçbir şey çizmez ve artık ekran
    okuyuculardan gizlenir.
  - Kütüphane input'ları içeren ekranların snapshot testleri değişir (yeni `accessibilityLabel`, rol ve
    hidden prop'ları).

### Önceki renkleri koruyun {#keep-the-previous-colours}

`colors` değerleriniz default paletin yerini alır; bu yüzden her rengi listeleyen bir config eski görünümü tone'lar dahil aynen geri getirir. Bu `rott.config.ts` dosyasını kopyalayın ve yalnızca değiştirmek istediğinizi değiştirin:

```typescript title="rott.config.ts"
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({
  colors: {
    // PRIMARY
    primary: 'rgba(0, 169, 206, 1)',
    secondary: 'rgba(255, 199, 44, 1)',
    'grey-900': 'rgba(34, 63, 70, 1)',
    'grey-800': 'rgba(61, 88, 94, 1)',
    'grey-200': 'rgba(161, 173, 175, 1)',
    'grey-100': 'rgba(234, 239, 240, 1)',
    white: 'rgba(255, 255, 255, 1)',
    black: 'rgba(17, 17, 17, 1)',

    // SEMANTIC
    danger: 'rgba(246, 83, 83, 1)',
    success: 'rgba(63, 182, 24, 1)',
    info: 'rgba(63, 182, 210, 1)',
    warning: 'rgba(255, 117, 24, 1)',
    mint: 'rgba(32, 150, 110, 1)',

    'success-notification': 'rgba(72, 193, 181, 1)',
    'danger-notification': 'rgba(209, 94, 83, 1)',
    'warning-notification': 'rgba(255, 173, 50, 1)',
    'info-notification': 'rgba(77, 175, 234, 1)',

    // TONES
    'primary-100': '#D6F4FA',
    'primary-800': '#035E73',
    'primary-700': '#04748C',
    'success-100': '#D1FAE5',
    'success-800': '#065F46',
    'success-700': '#047857',
    'warning-100': '#FEF3C7',
    'warning-800': '#92400E',
    'warning-700': '#B45309',
    'danger-100': '#FEE2E2',
    'danger-800': '#991B1B',
    'danger-700': '#B91C1C',
    'info-100': '#DBEAFE',
    'info-800': '#1E40AF',
    'info-700': '#1D4ED8',

    // NEUTRAL/ALPHA
    'neutral-alpha-900': 'rgba(34, 63, 70, 0.9)',
    'neutral-alpha-700': 'rgba(34, 63, 70, 0.75)',
    'neutral-alpha-400': 'rgba(34, 63, 70, 0.40)',
    'neutral-alpha-300': 'rgba(34, 63, 70, 0.30)',
    'neutral-alpha-200': 'rgba(34, 63, 70, 0.15)',
    'neutral-alpha-100': 'rgba(34, 63, 70, 0.10)',
    'neutral-shadow-300': 'rgba(6, 14, 16, 0.30)',

    'neutral-red-alpha-300': 'rgba(228, 65, 96, 0.30)',
    'neutral-green-alpha-300': 'rgba(68, 238, 162, 0.30)',
    'neutral-grey-alpha-200': 'rgba(234, 239, 240, 0.15)',
    'neutral-blue-soft': 'rgba(130, 222, 243, 1)',
    'neutral-blue-alpha': 'rgba(99, 115, 129, 1)',

    // GRADIENT
    'primary-outline': 'transparent',
    'secondary-outline': 'transparent',
    'success-outline': 'transparent',
    'info-outline': 'transparent',
    'warning-outline': 'transparent',
    'danger-outline': 'transparent',
    'white-outline': 'transparent',

    // SEPERATOR COLOR
    'seperator-grey-200': 'rgba(79, 100, 104, 1)',

    transparent: 'rgba(0, 0, 0, 0)',
  },
} as const);
```

Bir paletin geri getiremediği iki şey var: yukarıdaki okunaklı metin renkleri (yani palet ne olursa olsun `secondary` butonun metni koyu, `info` butonun metni beyazdır; değiştirmek için `color` verin) ve font'lar (yukarıdaki font migration'ına bakın).

### Düzeltmeler {#fixed-1}

- **Select artık başka bir select'in açık sheet'ine yazmıyor.** `modalId`'si olmayan select'ler aynı
  sheet id'sini paylaşır ve bir select, kendi listesi ya da seçimi değiştiğinde başlığını ve
  seçeneklerini o sheet'e gönderiyordu. Artık sheet'i yalnız sheet'i açık olan select günceller. Sheet'i açıkken yeniden
  mount edilen bir select, örneğin alanın yerine loader gösterildikten sonra, o sheet'i devralır.
- **Full-screen modal'lar ve `height: 100` olan sheet'ler tam ekran yüksekliğinde.** Cihaz yüksekliği
  genişliğe göre ölçeklenerek çiziliyordu; bu yüzden geniş telefonlarda alttan taşıyor (430 genişlik:
  yaklaşık %10), dar telefonlarda kısa kalıyordu (375 genişlik: yaklaşık %4). Kontrol edin: böyle bir
  modal'ın en altına yerleştirdiğiniz içerik. iPhone Duo'da `height: 100` olan bir sheet,
  yerleştirildiği alan kadar yüksektir.
- `visible: false` ile eklenmiş bir modal için `Modal.showModal`'ı yeniden çağırmak artık onu gösteriyor.
- `ActionMenu` sheet'i geniş telefonlarda artık fazladan yükseklik eklemiyor (430 genişlikte yaklaşık 20 point).
- `AlertDialog` `emptyState.height` dikkate alınıyor. Yok sayılıyordu ve ikisi için de width kullanılıyordu.
- **`Button` buton olarak okunuyor.** Accessibility rolü yoktu, bu yüzden ekran okuyucular yalnız
  metnini okuyordu. Artık `accessibilityRole="button"` taşıyor, devre dışıyken `disabled`, yüklenirken
  `busy` bildiriyor; kendi verdiğiniz `accessibilityRole`, `accessibilityLabel` ve `accessibilityState`
  kazanır. Yalnız ikonlu bir butona `accessibilityLabel` verin. Kontrol edin: rolüyle buton arayan bir
  test artık birden fazla buton bulabilir; `Button` içeren snapshot testleri (`ButtonGroup`,
  `ResultScreen`, `AlertDialog` ve `ActionMenu` dahil) `accessibilityRole="button"` kazanır.
- **`Header` ikonları adıyla buton olarak okunuyor.** Geri kontrolünün ve `onPress` verilmiş `leftIcon`
  ya da `rightIcon`'un rolü ve adı yoktu. Artık `accessibilityRole="button"` taşıyorlar; geri kontrolünün
  adı çevrilmiş "Back" / "Geri" metnidir, `leftIcon` ya da `rightIcon` içindeki `accessibilityLabel` ise
  görsele değil basılabilen kontrole gider. `onPress`'i olmayan bir ikon rol almaz. Kontrol edin: rolüyle
  buton arayan bir test artık birden fazla buton bulabilir; geri kontrolü ya da basılabilen ikonu olan
  bir `Header`'ın snapshot testleri (kapatma butonlu `Modal` dahil) `accessibilityRole`, geri kontrolünde
  ayrıca `accessibilityLabel` kazanır.
- **`Container` tema renk adını boyuyor.** `backgroundColor="grey-900"` renk olmayan `grey-900` metni
  olarak aktarılıyordu, bu yüzden arka plan boyanmıyordu. Tema renk adları artık renge çözülüyor; düz
  bir renk değeri eskisi gibi olduğu gibi geçiyor. Kontrol edin: renk adı verilmiş bir `Container`,
  hiç renk göstermediği yerde artık o rengi gösterir.
- **`Container` status bar ikonları arka plana uyuyor.** Container'ın kendi koyu default'u (`grey-800`)
  üzerinde bile her zaman koyuydular. Artık temanın beyaz metin koyduğu arka planlarda (`grey-800`,
  `grey-900`, `primary`) açık, açık renklerde (`white`, `grey-100`, `secondary`), `transparent`'ta ve
  düz bir renk değerinde koyu. Status bar'ın gösterilip gösterilmediği değişmedi: `showStatusBar` set
  edilmedikçe hâlâ gizli. Kontrol edin: koyu bir `Container` üzerinde status bar gösteren bir uygulama
  artık açık ikonlar alır.
- **`Input type="cvc"` yardım metnini alanın içinde tutuyor.** "(KART ARKASINDAKI ŞİFRE)" metni ve
  ikonu sabit bir yere, alanın başından 60 point sağa çiziliyordu; bu yüzden dar bir alanda
  (telefonda yan yana iki alan) ekranın kenarından taşıyor, yaklaşık 60 point'ten uzun bir label da
  onlara çarpıyordu. `label` varsa artık label satırında, label'dan sonra duruyorlar: sığıyorsa
  metnin tamamı, sığmıyorsa satırın sonunda yalnız ikon; satıra sığmayacak kadar uzun bir label,
  ikona yer bırakmak için alt satıra geçer. Tam genişlikte, kısa label'lı bir alan eskisi gibi
  görünür. `label` yoksa yalnız ikon, rakamların yanında görünür; tek başına kullanılan
  `CVCInput`'ta da, `label` olsun ya da olmasın, aynısı geçerli. Bilgi kontrolü CVC bilgi başlığıyla
  ("CVC - Kart Doğrulama Kodu") adlandırılmış bir buton olarak okunuyor, dokunma alanı 44 point
  yüksekliğinde (input'un üst boşluğundan yukarı uzanmıyor, çakıştığı yerde dokunuşu alana
  bırakıyor) ve CVC diyaloğunu yine açıyor. Yardım label satırını yükseltmez; böylece alan,
  yanındaki alanla aynı hizada başlar. İkonu soru işareti (`circle-help`); önceden "doğru" diye
  okunan bir tik (`check-circle`) idi. Kontrol edin: CVC input'u içeren snapshot testleri değişir;
  dar bir alan ya da uzun bir label artık yalnız ikonu gösterir; label'sız bir CVC input'u metni
  artık göstermez, bu yüzden yardım metnini arayan bir test onun yerine butonu adıyla aramak zorunda
  kalabilir.
- **Renk verilmemiş `Input` ikonları görünüyor.** `variant` ya da `color` verilmemiş bir `leftIcon`
  veya `rightIcon`, `Icon`'un default beyazıyla çiziliyordu; bu yüzden default açık input'ta
  görünmüyordu. Artık input'un metin rengini alıyor: `light` temada `grey-900`, `dark` temada
  `white`; ikon alan her tipte (`default`, multiline, `email`, `phone`, `amount`, `numeric`,
  `creditCard`, `expireDate`, `cvc`, `iban`, `password`, `pinPassword`, `plateNumber`, `date`,
  `select`, `multiSelect`, `statement`, `checkbox`). İkonun kendi `variant` ya da `color`'ı kazanır;
  hazır trailing ikonlar (şifre gözü, telefon rehberi, IBAN, tutar para birimi, tarih takvimi,
  select oku) renklerini korur. Kontrol edin: açık bir input'ta bilerek beyaz bıraktığınız bir ikon
  artık koyu; ona `variant: 'white'` verin.
- **`BottomMenu` öğeleri buton olarak okunuyor ve başlıksız iki öğe artık çakışmıyor.** Öğeler
  başlıklarıyla key'leniyordu; bu yüzden başlığı olmayan (ya da aynı başlığı taşıyan) iki öğe aynı
  React key'ini paylaşıyordu; artık her öğe kendine ait bir key alıyor. Her öğe artık
  `accessibilityRole="button"` taşıyor ve `title`'ıyla adlandırılıyor; öğe modeli
  `accessibilityLabel` (başlığa göre önceliklidir) ve `accessibilityState` kabul ediyor, örneğin
  bulunulan yerin öğesinde `{selected: true}`. Yalnız ikonu ya da görseli olan bir öğeye
  `accessibilityLabel` verin. Kontrol edin: rolüyle buton arayan bir test artık birden fazla buton
  bulabilir; `BottomMenu` snapshot testleri `accessibilityRole` ve `accessibilityLabel` kazanır.
- **`Container`, `null` için ve `grey-800`'ü olmayan bir palette `grey-800`'e düşüyor.**
  `rott.config` içinde `grey-800` bulunmayan bir uygulama paleti, default `Container`'ı boyanmamış
  bırakıyordu (bu sürümde ayrıca koyu status bar ikonları veriyordu); artık kütüphanenin kendi
  `grey-800`'ünü açık ikonlarla boyuyor. JavaScript'ten verilebilen `backgroundColor={null}` de aynı
  şekilde default'a düşüyor. Kontrol edin: kendi paletinde `grey-800` olmayan bir uygulama, renk
  almadığı yerde artık koyu bir default `Container` alır; başka bir renk için `backgroundColor`
  verin.
- **`Container` `center` children'ı ortalıyor.** Prop belgelenmiş ve tiplenmişti ama hiçbir şey
  yapmıyordu; children sol üstte kalıyordu. Artık iki yönde de ortalanıyor; onunla birlikte verilen
  bir `alignItems*` ya da `justifyContent*` prop'u kendi ekseninde kazanır. Kontrol edin: `center`
  verilmiş bir `Container` children'ını artık ortada gösterir; `alignItems: 'center'` onların
  genişliğe yayılmasını da durdurur, bu yüzden `center` taşıyan ve önceden doğru görünen bir ekran
  children'ını artık içerik genişliğinde, ortada gösterir. Eski görünüm için `center`'ı kaldırın.
- **`CommonItem` `onPress` değer döndüren bir handler kabul ediyor.** Tipi hiçbir şey (ya da
  hiçbir şeyin Promise'ini) döndürmeyen bir handler istiyordu; bu yüzden toast'un id'sini döndüren
  `onPress={() => Notification.info('Saved')}` çalıştığı halde derlenmiyordu. Handler artık her şeyi
  döndürebilir; dönen değer eskisi gibi yok sayılır. Kontrol edin: yalnızca bu tipi geçmek için
  eklenmiş süslü parantezler ya da `void` kaldırılabilir.
- **`money-transfer`, `refresh` ve `menu-circle-test` ikonları çizgi olarak çiziliyor.** Çizimin
  tamamındaki `fill="none"`'a dayanıyorlardı; stroke mode'daki `Icon` bunu ezdiği için şekillerinin
  içi siyaha boyanıyordu (`money-transfer`'da siyah kutular). Artık her şeklin kendi `fill="none"`'ı
  var. Kontrol edin: bu ikonlar artık yalnız çizgilerini gösterir; `Icon`'un kendisi değişmedi.
- **`TabWidget` segment'leri Android'de gri çerçevesiz.** `appearance="outline"` ile her segment,
  indicator'ın üstünde kalmak için bir elevation taşıyordu ve Android bu elevation'ın gölgesini
  saydam segment'in içinden boyuyordu: seçili olsun olmasın her tab'ın içinde gri bir çerçeve.
  Segment'ler artık elevation taşımıyor; indicator'ın gölgesi iOS'takine denk bir `boxShadow`.
  Kontrol edin: Android'de seçili tab yumuşak gölgeli beyaz bir hap, diğerlerinin gölgesi yok. React
  Native `boxShadow`'u Android 9 (API 28) ve sonrasında, New Architecture ile çizer; başka yerde
  hapın gölgesi yoktur.
- **Toast'lar Android'de status bar'ın altında duruyor.** Toast, pencerenin üstünden 30 point aşağıya
  yerleşiyordu. iOS'ta toast kütüphanesi toast'ın safe area ile çakışan kısmını boşlukla doldurur;
  bu yüzden toast 30 point ile üst inset'ten büyük olanında başlar (Dynamic Island'lı bir telefonda
  62 point). Android'de böyle bir boşluk yoktu; status bar'ın altına da çizen (edge to edge) bir
  uygulamada toast status bar'ı örtüyordu. Android'de toast artık 30 point ile üst inset'in 8 point
  fazlasından büyük olanında başlıyor; iOS değişmedi. Edge to edge olmayan bir uygulamanın Android'de
  üst inset'i 0'dır ve 30'da kalır; üstünde `SafeAreaProvider` olmayan bir `NotificationProvider` da
  öyle. Bir uygulamanın testlerinde hook'ları olan ama ne `SafeAreaFrameContext` ne de
  `SafeAreaInsetsContext` içeren elle yazılmış bir `react-native-safe-area-context` mock'u da sorun
  çıkarmıyor: toast 30'da kalıyor. Kontrol edin: Android'de edge to edge bir uygulamada toast'lar
  daha aşağıda, status bar'ın 8 point altında görünür.
- **`Input type="otp"` arasız yazılan rakamları koruyor.** Alan her imleç hareketinden sonra,
  gösterilen kodun sonunda olmayan bir imleci o sona geri gönderiyordu. Yeni değeri geç render eden
  bir parent'ta (navigation params ya da bir store'da tutulan değer) gösterilen kod yazılandan kısa
  kalıyordu; bu yüzden arasız gelen rakamlar (donanım klavyesi, tarayıcı, otomasyon) imleci kodun
  içine geri götürüyor ve son rakamlar kayboluyordu. Artık yalnız gösterilen kodun sonundan önceki
  bir imleç taşınıyor. Kontrol edin: kodun ortasına dokunmak imleci yine sona götürür.
- **`Input type="phone"` yapıştırılan numaranın on rakamını da koruyor.** `+90` (ya da `0090`, ya da
  artısız `90`) ile yapıştırılan veya otomatik doldurulan bir numara, ülke kodu kaldırılmadan önce
  maskeden geçiyordu; bu yüzden kod ilk iki rakamın yerini alıyor ve son iki rakam kayboluyordu
  (`+90 532 123 45 67`, `0905321234` oluyordu). 16'lık native `maxLength` de 17 karakterlik bir
  yapıştırmayı kesiyordu. Ülke kodu artık maskeden önce okunuyor ve native alana yalnız 16'dan küçük
  bir `maxLength` iletiliyor (maske metni 16 karakterde tutar). Baştaki `0` çalışıyordu, çalışmaya
  devam ediyor. Kontrol edin: phone input içeren snapshot testleri `maxLength={16}`'yı kaybeder.
- **`Input type="phone"` ülke kodunu bir kez, numara geldiğinde atıyor.** Kod her değişiklikte alanın
  metninde yeniden aranıyordu; bu yüzden yapıştırılan `905321234567` silinirken başka bir numaraya
  dönüşüyor ve parent bildirilen değeri henüz göstermemişken kod alanda görünür kalıyordu. Artık
  yalnız bütün olarak gelen bir numara (boş alana, seçili bir numaranın üstüne ya da alana bütün bir
  numara yapıştırıldığında) `+90`, `0090`, `90` ya da `0` ön ekini kaybediyor; alan sonra
  `0(532) 123 45 67` gösteriyor ve yazmak ya da silmek rakam rakam çalışıyor. `0(905) …` gibi bir
  numara bütün kalıyor. Bir parantezi ya da boşluğu silmek önündeki rakamı siliyor. Ülke kodlu bir
  `value` kodsuz gösteriliyor. Alan `value` olmadan da çalışıyor (önceden hiç metin tutmuyordu); yeniden `undefined` olan bir
  `value`, e-posta input'unda olduğu gibi alanı temizliyor. Sabit `0`'dan sonraki rakamlar hiçbir
  zaman başka bir `0` ile başlamıyor (önlerine yazılan ya da bir silmeyle başa gelen `0` atılıyor);
  bu yüzden bildirilen değeri olduğu gibi geri veren controlled bir parent hep aynı numarayı görüyor.
  Numaranın önüne elle yazılan bir `90`, numara on rakamı aştığında ülke kodu sayılıyor:
  `905321234567` yazmak `0(532) 123 45 67` ile bitiyor; `90` ile başlayan tam on rakamlı bir numara
  ise olduğu gibi kalıyor.
  Kontrol edin: boşaltılan alan `''` bildiriyor; `'0'` bildiriyordu. Tam bir numara eskisi gibi
  bildiriliyor.
- **`Avatar` baş harfleri yalnız harflerden oluşuyor.** Baş harfler ilk ve son kelimenin ilk
  karakterini alıyordu; bu yüzden bir emoji ya da tire baş harf olabiliyordu (`😀 Ali`, `😀A`
  veriyordu). Artık harf taşıyan ilk ve son kelimenin ilk harfini alıyor; harfsiz bir isim ikonu
  gösterir ve avatar yine `name` ile adlandırılır. Kontrol edin: böyle isimler artık başka baş harfler
  ya da ikon gösterir.
- **`Skeleton` telefon daha az hareket istediğinde durağan.** Parıltısı, kütüphanenin diğer
  animasyonlu component'lerinin aksine Hareketi Azalt (iOS) ya da Animasyonları kaldır (Android) açıkken
  de çalışıyordu. Artık o durumda durağan bir placeholder gösteriyor; gösterilirken ayar açılırsa
  duruyor. Ayarı yalnızca parıldayabilecek bir skeleton okuyor: `noAnimation` verilmiş ya da
  gösterilmeyen bir skeleton okumuyor, bu yüzden cevap geldiğinde ikinci kez çizilmiyor. Kontrol edin:
  ayar açıkken skeleton'lar artık parıldamaz; parıldayan bir skeleton render edip beklemeyen bir test
  `act` içine alınmamış bir güncelleme bildirebilir, durağan bir skeleton bildirmez.
- **`Header` başlıkları, `ActionMenu` öğeleri ve `DateInput` alanı rol ve ad taşıyor.** `Header`
  başlığı artık `accessibilityRole="header"` taşıyor. Her `ActionMenu` öğesi `title`'ıyla adlandırılmış
  bir buton. `DateInput` alanı (modal içindeki picker değil), kendi metnini (tarihi ya da
  placeholder'ı) okuyan bir buton. Input'un görünen `label`'ı, text input'larda olduğu gibi, ondan önce
  ayrı okunur; bu yüzden alan bir kez daha onunla adlandırılmıyor. Uygulamanın `accessibilityLabel`'ı
  alanı adlandırır, gösterilen tarih o zaman `accessibilityValue`'su olur. Disabled bir alan disabled
  olarak okunuyor ve takvim ikonu o zaman buton değil. Kontrol edin: başlıklı bir `Header`
  (`ResultScreen` dahil) ve bir `ActionMenu` içeren snapshot testleri bu prop'ları, disabled bir
  `DateInput` `disabled`'ı kazanır; rolüyle buton arayan bir test artık birden fazla buton bulabilir.
- **`DateInput`'un `date` prop'u picker'ı o günde açıyor.** Prop yalnız `value`'yu okuyan picker'a
  iletiliyordu, bu yüzden hiçbir şey yapmıyordu. Boş bir alan artık iOS'ta ve Android'de `date`'te
  açılıyor ve kişi onaylayana kadar hiçbir şey doldurmuyor; `value` ondan önce gelir,
  `minimumDate`/`maximumDate` dışındaki bir gün en yakın izinli güne çekilir. `date` olmadan boş bir
  alan eskisi gibi şimdiki zamanda açılır.
- **`DateInput`, `date` modunda takvim gününü koruyor.** Picker tarihleri gece yarısında alıyordu;
  telefon ile JavaScript motoru ise geçmiş bir tarihin saat dilimi farkında bir iki saat
  ayrışabiliyor: saat dilimi farkı değişmiş her yerde motor bugünkü farkı, platform o günkü farkı
  kullanabiliyor. Native çark bu durumda önceki akşamı görüyordu; alan bir gün erken açılıyor, bir
  `maximumDate` kendi gününü dışarıda bırakıyor (ve önceki güne izin veriyor), kayıtlı bir değerin
  yalnız yılını çevirmek gününü kaydırabiliyordu; Android'de dialog'un sınırları da aynı şekilde
  kayıyordu. `date` modunda picker'a giden her tarih (değer, açılış günü, `minimumDate`,
  `maximumDate`) artık gününün öğle saatinde duruyor ve sınırlar gün olarak karşılaştırılıyor.
  `onDateChange` seçilen günün uygulama saatine göre gece yarısını vermeye devam ediyor, alan da
  `value`'yu verildiği gibi gösteriyor. `time` ve `datetime` modları değişmedi. Kontrol edin:
  `date` modunda picker'ın `value`, `minimumDate` ya da `maximumDate`'ini okuyan bir test artık
  günün öğle saatini görür.
- **`help`, `id-card` ve `share` ikonları istenen renkte çizgiler.** Çizgileri SVG transformer'ın
  bir prop'a eşlemediği `stroke="black"` ile yazılmıştı ve şekillerinin kendi `fill`'i yoktu. Stroke
  modunda şekil düz siyah boyanıyordu (`help` siyah bir daireydi); default olan fill modunda istenen
  renkle dolduruluyor ve siyah çerçeveleniyordu, bu yüzden içindeki çizgiler kayboluyordu. Çizgiler
  artık fill rengine eşlenen `#000`'ı kullanıyor ve şeklin `fill="none"`'u var: iki modda da ikonlar,
  diğer çizgi ikonlarının stroke modunda olduğu gibi, istenen renkte çizgiler. Kontrol edin: bu
  ikonlar fill modunda, read-only `SelectInput`'un `id-card`'ı dahil, artık dolu bir şekil yerine
  çizgi gösterir.
- **`DateInput` Android'de tarih seçtiriyor.** Android'in picker'ı bir sistem dialog'u, ama
  kütüphane onu iOS çarkı için kullandığı sheet'in içinde çiziyordu; bu yüzden sheet'in karartma
  katmanı ve boş beyaz bir sheet dialog'un üstünde duruyordu: dialog'a dokunmak ikisini de
  kapatıyor, yalnız sheet'in önceden ayarlı günü dolduran Tamam butonu bir şey yapıyordu. Android'de
  alan artık yalnız sistem dialog'unu açıyor. Tamam butonu alanı iOS'takiyle aynı biçimde dolduruyor;
  iptal, geri tuşu ve dışarıya dokunmak hiçbir şeyi değiştirmiyor; `allowClear` ve bir değer varken
  üçüncü butonu temizliyor. `datetime` önce günü, sonra saati soruyor (Android'de birleşik dialog
  yok); saati iptal etmek hiçbir şeyi değiştirmiyor. `minimumDate`, `maximumDate` ve `date` iOS'taki
  gibi çalışıyor. Çift dokunuş tek dialog açıyor; dialog, alan unmount olduğunda ya da `disabled`
  olduğunda kapanıyor. Butonlar kütüphanenin dilinde Tamam, İptal ve Temizle yazıyor (telefonun
  dilini izliyorlardı); `positiveButton`, `negativeButton` ve `neutralButton` onları değiştirir.
  `display` artık uyduğu dialog'a ulaşıyor (default `spinner` kalıyor): `calendar` yalnız
  günlere, `clock` yalnız saatlere; bu yüzden dialog'un açılmasını engelleyemiyor; `is24Hour`,
  `minuteInterval`, `firstDayOfWeek` ve Material seçenekleri ulaşmaya devam ediyor ve artık picker'ın her 8.x sürümü için tipli. `modal-*`
  listeleri ve iOS değişmedi. Kontrol edin: Android'de `date-input-modal`,
  `date-input-confirm-button`, `date-input-clear-button` ve picker'ın `date-input-test-id`'si artık
  element değil; `testID` sistem dialog'una gidiyor. Bir test yine `date-input-value-container`'a
  dokunur, dialog'un seçeneklerini okumak için `DateTimePickerAndroid.open`'ı izler (spy) ve ona
  verilen `onChange` ile cevap verir (bkz.
  [Android'de test](./components/input-date.md#testing-on-android)).
- **Built-in ikonlar her uygulamada istenen rengi alıyor.** İkonlardaki `#000`'ı `fill` prop'una,
  `#999`'u `stroke` prop'una çeviren SVG transformer config'i (`.svgrrc`) package'ta yoktu; bu yüzden
  kendi kopyası olmayan bir uygulamada (kurulum rehberi bunu hiç istemiyordu) her built-in ikon
  düz siyahını ya da grisini koruyor, `variant` ve `color`'ı yok sayıyordu. Package artık onu
  içeriyor; transformer onu uygulamanın herhangi bir config'inden önce package'tan okuyor. Kontrol
  edin: başka değerler içeren (başka renk eşlemeleri ya da `dimensions`, `svgProps` gibi başka
  seçenekler) kendi `.svgrrc`'si olan bir uygulama bunları artık Rott UI'ın ikonlarına uygulamıyor;
  kendi ikonlarına uygulamaya devam ediyor. Kurulum rehberi artık uygulamanın kendi ikonlarının ne
  zaman `.svgrrc` istediğini söylüyor ve doğru `react-native-svg-transformer` sürümünü veriyor
  (1.5.1 ya da sonrası; var olmayan 5.0.0 yazıyordu).
- **`Pressable` ve `Tab` köşelerini yuvarlıyor.** İkisi de ortak prop'lardan `borderRadius`'u ve dört
  köşe yarıçapını (`borderTopStartRadius` ve diğerleri) alıyor ama hiç çizmiyordu; bu yüzden
  basılabilir bir kart ya da hap biçimli bir tab köşeli kalıyordu. Artık `Item`'daki gibi çiziliyorlar.
  Kontrol edin: `rounded` ya da `borderRadius` ile birlikte `backgroundColor` verilmiş bir `Header`
  `leftIcon` ya da `rightIcon`'u artık ikonun arkasında bir daire ya da yuvarlak köşeli bir arka
  plan gösterir; `borderRadius` verilmiş bir `CommonItem` onu artık satırında çizer; yarıçap veren
  diğer her `Pressable` ya da `Tab` artık yuvarlak köşelidir.
- **`Tab` verilen `width`'i alıyor.** Varsayılan genişliği (referans cihazda 159.5) ortak
  prop'lardan sonra yazılıyordu; bu yüzden `width` ve `size` yok sayılıyor, üç tab bir telefonun
  genişliğine sığmıyordu. Artık verilen genişlik kazanıyor; verilmezse varsayılan kalıyor. Kontrol
  edin: uygulamak istemediği bir `width` ya da `size` veren bir `Tab` artık onu alıyor.
- **`opacity` tipli bir ortak prop.** Ortak prop'ları alan component'ler `opacity`'yi zaten
  uyguluyordu, ama tip onu listelemiyordu; bu yüzden TypeScript onu `Item` ve `Icon` dışında her
  yerde reddediyordu. Artık bir sayı ya da sayı içeren bir string olarak tanımlı (`'0.5'`, `Icon`'un
  zaten yaptığı gibi `0.5` okunuyor). Kontrol edin: `Item`'ın kendi `opacity`'si `number` idi ve
  artık `number | string`; bu tipi bir React Native style'ına aktaran kod (örneğin
  `ComponentProps<typeof Item>['opacity']` değerini `style`'a koyan bir sarmalayıcı) bir sayı
  istiyor: değeri parse edin ya da tipi daraltın.
- **Bir `ChipGroup` chip'ine dokunuş, klavye açıkken chip'e ulaşıyor.** Chip'ler, ilk dokunuşu
  klavyeye bırakan yatay bir scroll view içinde duruyordu; bu yüzden bir alan odaktayken bir chip'e
  ilk dokunuş yalnızca klavyeyi kapatıyordu. Scroll view artık dokunuşları chip'lere iletiyor;
  `Container` ve `ModalContainer` bunu zaten yapıyordu. Kontrol edin: grup bir `Container`, bir
  `ModalContainer` ya da `keyboardShouldPersistTaps='handled'` verilmiş bir scroll view içindeyse,
  klavye açıkken bir chip'e tek dokunuş artık onu seçer ve klavye açık kalır; kaydırılabilir bir
  `Content` de artık dokunuşları iletiyor (Breaking change'ler altındaki maddesine bakın). React
  Native'in varsayılanını koruyan bir scroll view içinde ilk dokunuş yine yalnızca klavyeyi kapatır,
  çünkü dokunuşu dıştaki scroll view alır. Satırda chip'lerin arasına dokunmak klavyeyi yine
  kapatır.
- **`useTimer` ön plana dönüşte yalnızca sayıyorsa devam ediyor.** Uygulamadan çıkmak timer'ı
  durduruyor, geri dönmek ise önceden ne yaptığına bakmadan başlatıyordu; bu yüzden hiç
  başlatılmamış ya da duraklatılmış bir timer kendiliğinden saymaya başlıyordu. Artık yalnızca
  uygulamadan çıkılırken sayan bir timer, eskisi gibi dışarıda geçen süre düşülerek devam ediyor.
  Kontrol edin: `start()`'ı bekleyen ya da `stop()` ile duraklatılmış bir timer uygulama geri
  geldiğinde olduğu yerde kalır; hiç başlatılmamış bir timer da uygulamadan çıkıldıktan sonra artık
  `finished: true` bildirmez.
- **`List`'in yerleşik empty state'i kısa bir listeye sığıyor.** Empty state en az 283 point
  yüksekliğindeydi ve bu yüksekliğe ortalanıyordu; bu yüzden daha kısa bir yüksekliğe tutulan bir
  listede (`height`, `itemsToShow` ya da sayısal bir `maxHeight` ile) başlık dahil alt kısmı
  kesiliyor ve oraya scroll edilemiyordu. Böyle bir listede empty state artık listenin yüksekliğini
  alıyor ve metin bütün kalsın diye görseli küçülüyor. Daha uzun listeler, kendi yüksekliği olmayan
  listeler ve element olarak verilen bir `emptyState` değişmedi. Bir liste, referans cihazda 283
  point'ten kısaysa kısa sayılır; bu değer empty state'in kendisi gibi ekrana göre ölçeklenir (430
  point genişliğindeki bir telefonda yaklaşık 312, 375 point'lik birinde 272). Kontrol edin: böyle boş
  bir liste başlığıyla birlikte daha küçük bir görsel gösterir; böyle bir listenin snapshot testi
  empty state'te ve görselinde `flexShrink: 1` kazanır, empty state'in yüksekliği de listeninki olur.
  Kendi yüksekliği olan her listede empty state listeden hiç uzun olmaz.
- **`SelectInput`, `emptyState`'inin açıklamasını gösteriyor.** Seçenek listesinin empty state'i
  uygulamanın `title`'ını iki kez gösteriyordu; ikincisi `description`'ın yerindeydi ve
  `description` düşüyordu. Kontrol edin: `title` ve `description` verilmiş bir `emptyState` artık
  her birini bir kez gösterir; yalnızca `title` verilmiş olan onu altında tekrarlamaz. İçindeki bir
  `backgroundColor` empty state'i eskisi gibi boyar.
- **`List`, bir `emptyState` nesnesinin her prop'unu empty state'e iletiyor.** Ona yalnızca sabit
  bir küme (`name`, `icon`, `title`, `description`, action'lar ve birkaç tane daha) ulaşıyordu; bu
  yüzden `imageProps` ve `marginTop` ya da `paddingHorizontal` gibi style prop'ları düşüyordu. Artık
  `EmptyState`'e gidiyorlar; `backgroundColor` ise yine etrafındaki çerçeveyi boyar. Kontrol edin:
  `emptyState`'inde `imageProps` ya da style prop'ları veren bir liste artık bunları gösterir; bu,
  görseli ya da metni kaydırabilir veya yeniden boyutlandırabilir; ikisini de vermeyen bir liste
  eskisi gibi görünür.
- **`Badge`, sistem yazı boyutu büyütüldüğünde label'ıyla birlikte büyüyor.** Badge'in sabit bir
  yüksekliği vardı (`sm` için 20, `md` için 24); bu yüzden büyütülmüş sistem yazı boyutunda label'ı
  alttan taşıyordu: Android'de varsayılanın yaklaşık 1,5 katından, iOS'ta ilk erişilebilirlik
  boyutundan itibaren. Varsayılan boyutun üstünde yükseklik artık bir minimum, yani badge label'ıyla
  birlikte büyüyor; `pill` bir badge ne kadar uzarsa uzasın uçlarını yuvarlak tutuyor. Badge'in
  yüksekliğinden büyük bir `minHeight` prop'u minimumu olarak kalıyor; sayısal bir `height` ya da
  bir `maxHeight` prop'u, ya da yüzde bir `minHeight` verilen bir badge varsayılan boyuttaki
  kutusunu koruyor. Label değişmedi: tek satırda kalıyor ve üst öğesi ona dar geldiğinde eskisi gibi
  "..." ile bitiyor. Hiçbir şey küçülmüyor. Varsayılan yazı boyutunda ve altında hiçbir şey
  değişmedi. Kontrol edin: büyütülmüş sistem yazı boyutunda bir badge 20 ya da 24 point'ten uzundur
  ve label'ının tamamını içine alır; `rounded` bir badge 4 point'lik köşelerini korur, `pill` bir
  badge'in uçları tamamen yuvarlaktır. Testler: bkz. [Breaking change'ler](#breaking-changes)
  altındaki büyük yazı maddesi.
- **`Chip`, sistem yazı boyutu büyütüldüğünde label'ıyla birlikte büyüyor.** Touch row'un (44 point)
  ve içine çizilen pill'in (`sm` için 32, `md` için 40) sabit yükseklikleri vardı; bu yüzden iOS'un
  AX3 erişilebilirlik boyutundan itibaren (varsayılanın yaklaşık 2,6 katı) label pill'den, AX4'ten
  itibaren (yaklaşık 3,1 katı) de row'dan taşıyordu. Varsayılan boyutun üstünde bu yükseklikler
  artık birer minimum: gövde, pill'in row kenarlarına olan uzaklığı kadar padding alıyor; böylece
  row label artı her iki yanda bu uzaklık kadar büyüyor, pill de bir yükseklik yerine bu uzaklığı
  koruyup label'ı sarıyor ve uçlarını yuvarlak tutuyor. 44'ten büyük bir `minHeight` prop'u row'un
  minimumu olarak kalıyor; sayısal bir `height` ya da bir `maxHeight` prop'u, ya da yüzde bir
  `minHeight` verilen bir chip varsayılan boyuttaki kutusunu koruyor. Label değişmedi: tek satırda
  kalıyor ve row ona dar geldiğinde eskisi gibi "..." ile bitiyor. Hiçbir şey küçülmüyor. Varsayılan
  yazı boyutunda ve altında hiçbir şey değişmedi. Kontrol edin: en büyük iOS yazı boyutlarında bir
  chip 44 point'ten uzundur, pill'i label'ın tamamını (alt uzantılar dahil) uçları tamamen yuvarlak
  olarak sarar ve wrap modundaki bir `ChipGroup` satırlarını daha uzun chip'lere göre aralar.
  Testler: bkz. [Breaking change'ler](#breaking-changes) altındaki büyük yazı maddesi.
- **Bar label'ları büyütülmüş sistem yazı boyutunda bütün kalıyor.** `Header`'ın başlığı ve alt
  başlığı, `TabWidget`'ın tab başlıkları, `BottomMenu`'nün öğe başlıkları ve `CommonItem`'ın
  `trailingText`'i sabit yükseklikli bir yerde tek satırdır; bu yüzden büyütülmüş sistem yazı
  boyutunda "..." ile bitiyorlardı. Artık boyutlarının en çok 1,3 katına kadar büyüyorlar ve bar'lar
  yüksekliğini koruyor. Bir `Modal`'ın header başlığı da bir `Header` başlığıdır ve aynı kurala uyar.
  Hiçbir şey ölçülmüyor ve hiçbir şey küçültülmüyor. Varsayılan yazı boyutunda ve altında hiçbir şey
  değişmedi. Kontrol edin: büyük yazıda bu label'lar gövde metninden küçüktür; serbestçe büyümeleri
  için `layout.barMaxFontSizeMultiplier` değerini `0` yapın. Testler: bu label'lardan birini içeren
  bir ekranın snapshot'ına `maxFontSizeMultiplier={1.3}` eklenir.
- **`Button`, sistem yazı boyutu büyütüldüğünde label'ıyla birlikte büyüyor.** Label, yüksekliği
  sabit, taşanı gizlenen bir butonda tek satıra tutuluyor; bu yüzden iOS'un AX3 erişilebilirlik
  boyutundan itibaren (varsayılanın yaklaşık 2,6 katı) `xs` ve `sm` boyutları label'ı üstten ve
  alttan kesiyordu. Varsayılan boyutun üstünde label'ı olan bir buton artık onunla birlikte
  büyüyor: yüksekliği bir minimum ve boyutundan büyük bir `minHeight` prop'u minimum olarak
  kalıyor. `circle` bir buton, label'ı olmayan bir buton, `maxHeight` prop'u ya da yüzde bir
  `minHeight` verilen bir buton ve `style`'ı `height`, `minHeight` ya da `maxHeight` veren bir
  buton kendi yüksekliğini koruyor. Label değişmedi: tek satırda kalıyor ve butondan geniş bir label
  eskisi gibi "..." ile bitiyor (varsayılanın yaklaşık 2 katından itibaren yarım satırda "Send
  mo..."). Hiçbir şey küçülmüyor. Varsayılan yazı boyutunda ve altında hiçbir şey değişmedi.
  Kontrol edin: büyütülmüş sistem yazı boyutunda bir buton boyutundan uzun olabilir ve altındakini
  kaydırır; `ButtonGroup`, `AlertDialog`, `ActionMenu`, `EmptyState` ve `ResultScreen` butonları da
  öyle. Testler: bkz. [Breaking change'ler](#breaking-changes) altındaki büyük yazı maddesi.
- **`Input` label'ları artık her ekran boyutunda alanlarıyla aynı girintiyi kullanıyor.** Label'ın girintisi
  iki kez, alanınki bir kez ölçekleniyordu; bu yüzden yalnız 390×844 ekranda örtüşüyorlardı. Label
  telefonlarda yaklaşık 2–3 point (430×932: 20'den 18'e; 375×667: 13'ten 16'ya), tabletlerde daha
  fazla kayar (1024×1366: 69'dan 42'ye). Kontrol: `Input` label'ı içeren snapshot'larda
  `paddingHorizontal` değişir; eski girintiye göre elle hizaladığınız bir label küçük bir ayar
  isteyebilir. `otp` label'ları yerinden oynamaz. Android'de native text field, önceden olduğu gibi
  kendi 4dp yatay padding'ini ekler; bu yüzden metin orada hâlâ label'ın 4dp sağından başlar.
- **`Input type="default" multiline` artık tek satır yüksekliğinde takılı kalmıyor.** Aşağıdaki
  "Multiline" maddesine bakın. Kontrol: `style` verilmemiş mevcut bir multiline alan artık daha
  yüksek ve kullanıcı yazdıkça büyüyor; sınırlamak için `maxHeight` verin. Kendi `style`'ı olan
  multiline alanlar eskisi gibi davranır.
- `Input type="default"`, `style` `undefined` verildiğinde text style'ını korur; önceden yüksekliğini,
  fontunu ve rengini kaybediyordu.

### Eklenenler {#added-0180}

- **iPhone Duo desteği.** Xcode 27.1 ya da üstüyle build gerektirir. Kod değişikliği olmadan
  kontroller sıradan bir iPhone'daki boyutlarını korur, `Container` yandaki şeridi boş bırakır,
  telefon kapalıyken ya da yatay tutulurken `Header` butonları ve `BottomMenu` öğeleri bir side bar'a
  taşınır; sheet, dialog, menu ve toast'lar fold'dan uzak durur. Xcode 27'ye geçen bir uygulamanın
  kendi atacağı iki adım daha vardır; bkz. [iPhone Duo rehberi](./guides/iphone-duo.md). `fullScreen`
  bir modal arka planıyla pencereyi doldurur; header'ını ve içeriğini, açıkken telefon katlansa ya da
  dönse de, status alanından ve şeritten uzak tutar. Orada status alanının altına içerik çizemez;
  kenardan kenara medya için React Native'in kendi `Modal`'ını kullanın ve içindeki `Header`'a ya da
  `BottomMenu`'ye `sideBar='off'` verin. Pager'lı bir `TabWidget` Duo'da tab'larını pencereye göre
  değil, tab bar'ına göre boyutlar. Kontrol edin: full-screen modal'larınızı Duo simulator'ında açın;
  her birine `backgroundColor` olarak içeriğinin, `headerBackgroundColor` olarak header'ının rengini
  verin, boş bırakılan yeri bunlar doldurur. Diğer cihazlarda bir şey değişmez.
- `rott.config` ve `RottProvider` içinde **`layout.sideBar`** (default `'auto'`). `'off'` bar'ları
  yatay tutar ve sistemin dikey bar'ını bütün uygulama için kapatır; yanda şerit olmaz. Uygulamanız
  native kod yazmaz. Bkz. [Side bar'ı kapatma](./guides/iphone-duo.md#turn-the-side-bar-off).
- `rott.config` ve `RottProvider` içinde **`layout.barMaxFontSizeMultiplier`** (default `1.3`):
  bar'lardaki label'ların sistem yazı boyutuyla ne kadar büyüyeceği; `0` sınırı kaldırır. Bir
  `Header`'ın `title` ya da `subTitle`'ı ile, ya da bir `CommonItem`'ın `trailingText`'i ile verilen
  `maxFontSizeMultiplier` o label için kazanır. Bkz. [Layout](./theming/rott-config.md#layout).
- **`Header` ve `BottomMenu` üzerinde `sideBar`** (default `'auto'`). `'off'` yalnız o bar'ı Duo'da
  yatay tutar; örneğin bir `Container` içinde React Native'in kendi `Modal`'ında. Bu prop'lu bir
  `Header` geri butonunu hiçbir `TwoPane`'e ödünç vermez.
- **[`TwoPane`](./components/two-pane.md)**, bir ekranın ilişkili iki parçasını yer olan yerde yan
  yana ya da alt alta, yer olmayan yerde Back ile teker teker gösterir. Dik tutulan bir Duo'da
  keyboard alttaki parçada çok az yer bıraktığında yalnız yazı yazılan parça, keyboard'un üstünde
  görünür.
- Side bar'ın son öğesi için **built-in bir metin, `COMMON.MORE`** ("More" / "Diğer"). Side bar onu
  library'nin kendi dil dosyalarından okur; uygulamanızın ekleyeceği bir şey yoktur.
- **`Tab` başlıklarının rengini alıyor.** `titleVariant` seçili olmayan bir başlığın,
  `selectedTitleVariant` seçili olanın rengini belirler; ikisi de bir theme renk adı alır. Default'lar
  `grey-100` ve `grey-900` olarak kalıyor; bu yüzden bunlar verilmeyen bir `Tab` eskisi gibi görünür.
  Bunlarla açık renkli bir zemindeki tab'ların başlıkları okunabilir; bkz.
  [Tab](./components/tab.md#title-colours).
- **Multiline text area'lar.** `multiline` ile `rows` (ya da `numberOfLines`) görünen en az satır
  sayısıdır, alan metniyle birlikte büyür, `maxHeight` verilirse sınırdan sonra içinde kayar. Metin
  üstten başlar, icon'lar ilk satırda durur, minimum yükseklik sistem font boyutunu izler ve
  `keyboard="alphanumeric"` satır sonlarını korur. Bkz. [Input](./components/input.md#multiline).
- **Label `inset`**: `'field'` (varsayılan) label'ı alanın içindeki metinle hizalar, `'border'` alanın
  dış kenarına yaslar, number girintiyi doğrudan belirler.
- **`Content` `scrollViewProps`**: içteki scroll view'ın `onScroll`, `ref`, `onMomentumScrollEnd` ve
  diğer prop'ları; infinite scroll ya da koddan scroll etmek için. `children`,
  `contentContainerStyle`, `refreshControl`, `enabled` ve `extraKeyboardSpace` `Content`'in
  kontrolünde kalır. Bkz. [Content](./components/content.md#scroll-events-and-ref).

### Ekran okuyucular {#screen-readers-0180}

Kütüphanenin çizdiği kontroller artık adlandırılıyor ve VoiceOver ile TalkBack'e açılıyor. Tam
açıklama ve cihazlarda kontrol edilenler [Erişilebilirlik Rehberi](./guides/accessibility.md#names-for-screen-readers)
sayfasında.

- Sheet ve dialog'lar iOS'ta artık tek element olarak okunmuyor: içlerindeki her kontrole
  ulaşılabiliyor. Sheet'i kapatan scrim "Close" / "Kapat" adlı bir buton.
- Metin alanları görünen `label`'ları ile adlandırılıyor. Kütüphanenin kendi çizdiği ikonların (şifre
  gözü, takvim, rehber, IBAN temizle ve QR, geri, arama temizle) çevrilmiş adları var; altı yeni
  [`A11Y.*` key'i](./guides/internationalization.md#screen-reader-keys) eklendi.
- Basılamayan ve `accessibilityLabel`'ı olmayan ikonlar ekran okuyuculardan gizleniyor.
- `CommonItem`, select, checkbox ya da `ToggleRow` satırındaki basılabilir ve adlı bir ikon, satırın
  accessibility action'ı. `ToggleRow` artık bir ikonu dosya adıyla adlandırmıyor.
- `Input`'un `label.icon`'u `accessibilityLabel` alıyor.
- `loadingText`'siz yüklenen bir `Button`, ad olarak label metnini koruyor.
- Development'ta `[rott-ui]` uyarısı, yalnız uygulamanızın adlandırabileceği kontrolleri bildiriyor.

### Deprecated {#deprecated}

Bu seçeneklerin hiçbir zaman etkisi olmadı. İleride bir release'te kaldırılacaklar; kodunuzdan çıkarın:

- Theme config'inde `options.hasNotch` ve `options.hasDynamicIsland`. Değerler algılanır;
  `useRottContext` ile okuyun.
- Theme config'inde `fontWeights`.
- `CommonItem` üzerinde `favorite`.
- `Container` üzerinde `fullScreen`. Üst boşluğu kaldırmak için `disableSafeAreaView` kullanın.
- `Container` üzerinde `isModalScreen`.
- `ImageBackground` üzerinde `disableSafeAreaView`.
- `ActionMenu` üzerinde `visible` ve `maxVisibleItemCount`. Görünen öğeleri sınırlamak için `maxItem` kullanın.
- `Label` üzerinde `flex`. Ortak prop'lar üzerinden tiplenmiş, ama bir `Label` onu hiç uygulamadı.
  Bunun yerine `style` içinde verin. Kontrol edin: `flex` veren bir `Label` eskisi gibi görünür;
  değeri `style`'a taşımak onu etkili hale getirir ve layout'u değiştirebilir.

### Cihazda kontrol edilmesi gerekenler {#needs-a-device-check-1}

- iPhone Duo, simulator'da (iOS 27.3, Xcode 27.3): kapalı dik ve yatay, açık yatay ve dik, yarı açık
  yatay ve dik, uygulama soldayken ve sağdayken Split View. Bunların her birinde her component
  denenmedi; nelerin görüldüğü [iPhone Duo rehberinde](./guides/iphone-duo.md#what-was-checked)
  yazar. Henüz kontrol edilmedi: gerçek bir iPhone Duo, Xcode 26 ile build, iPad'i de hedefleyen
  bir uygulama, VoiceOver (yalnız accessibility tree okundu; okuma sırası dinlenmedi), iç kamera
  kullanımdayken (sistem safe area'nın içinde 58 x 37 point'lik bir alan ayırır ve library içeriği bu
  alandan uzaklaştırmaz; simulator'da denenemez), bir `BottomMenu`'nün `sideBar` prop'u cihazda
  (yalnız testlerde) ve uygulama sağdayken Split View'da `layout.sideBar: 'off'`. Xcode 27.3 ile
  alınan build iOS 26.0 ve iOS 18.6 simulator'larında, yalnız iPhone için olan bir uygulama olarak da
  bir iPad simulator'ında çalıştı.
- iOS simulator'da (Release) kontrol edildi: başka bir referans cihaz, eşlenen font'lar, yüzde boyutlar,
  `visible` verilmeyen modal, bağlanan Public Sans dosyalarının yüklenmesi (`ş ğ ı İ` dahil) ve paketlenmiş
  bir `rott-*` görselinin çizilmesi, boş bir `List`'in uyuyan köpeği ve `AlertDialog`'un meraklı köpeği
  göstermesi, ayrıca `secondary` ve `warning` yüzeylerinde metin, ikon ve spinner'ın okunaklı olması.
- Android emulator'da kontrol edildi (API 35, Release): bağlanan Public Sans ve Bricolage Grotesque
  dosyalarının yüklendiği (`ş ğ ı İ` dahil), `RottProvider`'a verilen paletin tüm uygulamayı yeniden
  renklendirdiği, toast'ların yeri, `outline` `TabWidget` ve `DateInput` ile tarih seçimi.
- Henüz kontrol edilmedi, büyütülmüş sistem yazı boyutuyla (iOS'ta Larger Text en büyük
  erişilebilirlik boyutuna kadar, Android'de font boyutu en büyüğünde): `Badge`, `Chip` ve
  `Button`'ın label'larıyla birlikte büyüdüğü, büyüyen `pill` bir badge'in ve her büyüyen chip
  pill'inin uçlarının tamamen yuvarlak olduğu ve label'larının bunun dışında varsayılan boyuttaki
  gibi çizildiği (tek satır, sığmadığında "..."). Ayrıca tek satıra tutulmayan bir `Button`
  `loadingText`'inin alt satıra geçtiği ve butonun onunla birlikte büyüdüğü; yüksekliğini koruyan
  bir butonda (`circle`, `text`'i ya da children'ı olmayan bir buton, ya da `style`'ı veya prop'ları
  yüksekliğini yukarıda sayıldığı gibi sabitleyen bir buton) sığmayan satırların kesildiği, çünkü
  buton taşanı gizliyor. Bu sürümde değişmeyen bilinen sınırlar: `Header`, `TabWidget` ve
  `BottomMenu` label'ları ile bir `CommonItem`'ın trailing text'i sığmadığında önceki sürümlerdeki
  gibi hâlâ "..." ile biter ve bu bar'lar büyümez.
- Henüz kontrol edilmedi: gerçek cihazlarda her şey; Android'de paketlenmiş görseller, default empty
  state'ler ve `secondary` ile `warning` yüzeylerdeki okunaklı renkler; iOS'ta eski `Alert` dışındaki
  `info` yüzeylerde okunaklı renkler.
- Henüz kontrol edilmedi, iOS'ta ve Android'de, çünkü Jest layout çizmez ve klavye göstermez:
  yüksekliğinden kısa tutulan bir listede (`height`, `itemsToShow` ya da bir `maxHeight` ile) yerleşik
  `List` empty state'inin görselini küçültüp başlığını bütün gösterdiği, 390 point'ten geniş ve dar
  birer telefonda; klavye açıkken kaydırılabilir bir `Content` içindeki bir button ya da chip'e tek
  dokunuşun çalıştığı, boş bir alana dokunuşun klavyeyi kapattığı ve böyle bir button'dan açılan bir
  sheet'in, uygulama klavyeyi kapatmadıkça klavye açıkken göründüğü.
- Büyütülmüş sistem yazı boyutunda bar label'ları bir iPhone simulator'ında (iOS 27.3) accessibility
  boyutlarında, kapalı iPhone Duo simulator'ında (side bar) ve font scale 2.0'da bir Android
  emulator'ında (API 35) görüldü; orada boşta duran uygulama CPU kullanmadı. Henüz kontrol
  edilmedi: gerçek bir telefon.
- Multiline text area'lar, label inset'leri ve `Content` `scrollViewProps` iOS simulator'da ve
  Android emulator'da (Debug) kontrol edildi: satır sayısı, büyüme, `maxHeight`, icon'lar, label
  inset'leri, `onScroll` ve `scrollTo`. Bunlar için henüz kontrol edilmeyenler: Release build'ler,
  gerçek cihazlar, tabletler ve büyük sistem font boyutları.

## 0.16.1 {#0161}

**OTP input her dokunuşta focus alıyor.** Bir düzeltme release'i; API değişikliği yok.

### Düzeltmeler {#fixed-2}

- **`Input type="otp"` artık hücrelerinin herhangi bir yerine, aralarına da dokunulduğunda klavyeyi
  açar.** Bir parent input'u içeriğine göre daralttığında (örneğin `alignItemsCenter`) ve
  `cellWidth` verilmediğinde satır ve gizli field dar bir şeride iniyor, hücreler ise tam genişlikte
  çiziliyordu; bu yüzden iOS'ta ve Android'de yalnız satırın ortasına yapılan dokunuşlar field'a
  ulaşıyordu. Satır artık tüm hücrelerin ve aralıklarının toplamı kadar minimum genişlik tutar
  (`length × 44 + aralıklar`), böylece field her hücreyi kaplar. Kontrol: daraltan bir parent'ta
  input artık gerçek genişliğini layout'a bildirir, yanına konan öğeler yer açmak için kayar; tam
  genişlikteki layout'lar ve `cellWidth` değişmedi.

### Cihazda kontrol edilmesi gerekenler {#needs-a-device-check-2}

- iOS simulator'da (Debug ve Release) ve Android emulator'da (Debug) kontrol edildi. Android
  Release build ve gerçek cihaz kontrolü henüz yapılmadı.

## 0.16.0 {#0160}

**Açık modal ve dialog'lar üzerinde daha fazla kontrol.** `Modal` açıkken kapanış ayarlarını
değiştirebiliyor, stack'ten çıktığını bildirebiliyor ve içeriğine göre boyutlanabiliyor;
`AlertDialog` buton metinlerini çevirmeden gösterebiliyor ve dismiss'i bildirebiliyor;
`DateInput` bir picker `modalId`'si alıyor. İki varsayılan davranış da düzeltildi; bunlar en
başta, neyin kontrol edileceğiyle birlikte listeleniyor.

### Düzeltmeler {#fixed-3}

- **`slideToClose` swipe'ı artık `onClose`'u çağırıp ardından modal'ı gizler**, dışarı dokunma
  gibi. Önceden `onClose` varken swipe yalnız `onClose`'u çağırıyordu; gizlemeyen bir `onClose`
  stack'te görünmez bir sheet bırakıp dokunmaları engelliyordu. Kontrol: `id` ile zaten gizleyen
  bir `onClose` çalışmaya devam eder (ikinci hide bir şey bulmaz); swipe sonrası sheet'i bilerek
  açık tutan bir `onClose` artık sheet'in kapandığını görür; bunun için `slideToClose`'u vermeyin.
- **`Modal.updateModal`, yeni bir `children` referansı olmadan `height` ve `header`'ı uygular.**
  Önceden aynı children ile yapılan güncelleme sessizce yok sayılıyordu. Kontrol: yok sayılmaya
  güvenen çağrılar (örneğin her render'da değişmeyen bir `height` ile güncelleme) artık etki eder.
- `Modal.updateModal(modal, id)` `id`'yi iletir; ikinci argüman önceden düşüyordu.
- Kapanmakta olan bir `slide-fade` sheet dokunmaları yok sayar; çıkış sırasındaki ek dışarı
  dokunma ya da back basışları `onClose`'u yeniden çağırmaz.

### Eklenenler {#added-1}

- **`updateModal`, `slideToClose`, `disableOutsideClick`, `onClose`, `sheetAnimation` ve `onDismissed`'ı** key
  object'te varsa uygular (`undefined` temizler). `children`, `header` ve `height`
  `undefined` ise eski değerini korur.
- **`Modal`'da `onDismissed`**: modal stack'ten çıktıktan sonra, neyin kapattığından bağımsız
  olarak bir kez çağrılır (`slide-fade`'de çıkıştan sonra). Aynı `id`'nin yeniden gösterilmesiyle
  değiştirilen kapanmakta olan sheet dismissed sayılmaz. Varsayılan `animationType: 'fade'` ile
  native fade hâlâ sürüyor olabilir.
- **`SHEET_ANIMATION_DURATION`** (250) paket kökünden export ediliyor.
- **`Modal`'da `height: 'auto'`**: içeriğe göre boyutlanır, en çok cihaz yüksekliğinin %90'ı;
  sınırda kaydırılır. `sticksToKeyboard` ile çalışır; keyboard açıkken üst sınırı küçülür, böylece
  sheet üst safe area'nın altında kalır. `height` artık `number | 'auto'` olarak type'lanıyor;
  `ModalProps['height']`'ı number olarak okuyan kodda bir narrowing gerekebilir.
- **`AlertDialog`'da `translate: false`**: buton metinleri olduğu gibi gösterilir; `text` her
  string'i kabul eder. `buttons: null` type'lanır (buton yok, `Promise<boolean>`).
- **`AlertDialog`'da `onDismiss`**: dialog bir butona basılmadan kapanmaya başladığında bir kez
  çağrılır (dışarı dokunma, back, swipe, escape, `autoClose`, `hide(id)`, `hide()`).
- **`DateInput`'ta `modalId`**: picker modal'ının id'sini show ve hide'da değiştirir.
- Stack bir `slide-fade` root sheet'ten sonra boşaldığında native modal kendi fade'i olmadan
  kapanır.

### Cihazda kontrol edilmesi gerekenler {#needs-a-device-check-3}

- Stack boşalırken native fade olmadan kapanış (iOS ve Android).
- `height: 'auto'` yerleşimi ve `sticksToKeyboard` ile keyboard sınırı (Android'de sheet keyboard
  tam çıkınca küçülür).

### Dokümantasyon {#documentation}

- `Modal`, `AlertDialog` ve `DateInput` sayfaları: açık modal'ı güncellemek, `onDismissed`, auto
  height, `translate`, `buttons: null`, `onDismiss` ve `modalId`, İngilizce ve Türkçe.
- Örnek uygulama: `updateModal` ile dismiss edilebilirlik, `onDismissed`, input'lu `height: 'auto'`
  ve `AlertDialog` `translate: false` ile `onDismiss` senaryoları.

## 0.15.0 {#0150}

**Kartın kaydığı, scrim'in fade olduğu bir sheet animasyonu.** `Modal` ve `AlertDialog`
sheet'leri artık platform sheet'leri gibi açılabiliyor: kart alt kenardan yukarı kayarken
karartılmış arka plan fade ile gelir; kapanışta tersi. Seçenek opt-in; vermeyen modal ve
dialog'larda hiçbir şey değişmez.

### Eklenenler {#added-2}

- **`Modal`'da `sheetAnimation: 'slide-fade'`.** Scrim opacity 0 → 1 ve kartın yukarı kayması
  birlikte (250 ms); `Modal.hideModal(id)` dahil her kapanış tersini oynatır. `slideToClose`
  sürüklemesi scrim'i kartla birlikte soluklaştırır. Reduce motion açıksa sheet yalnız fade
  olur. `fullScreen`'de yok sayılır; verildiğinde `animationType` yok sayılır. Kapanan sheet
  çıkışı bitene kadar (yaklaşık 250 ms) `modals`'ta kalır; bu sırada `hasModalById` zaten
  `false`'tur ve `onClose` kapanış başlarken çalışır.
- **`AlertDialog` sheet'lerinde `sheetAnimation: 'slide-fade'`** (`presentation: 'sheet'`;
  `'dialog'`'da yok sayılır). Aynı animasyon; butona basınca Promise yine basıldığı anda
  resolve olur, diğer kapanışlar kapanış değerini çıkıştan sonra resolve eder.
- **`SheetAnimation` type'ı** paket kökünden export ediliyor.

### Dokümantasyon {#documentation-1}

- `Modal` ve `AlertDialog` sayfaları: "Sheet animation" bölümü, İngilizce ve Türkçe.
- Örnek uygulama: Modal ve AlertDialog senaryo ekranlarına `slide-fade` örnekleri.

## 0.14.0 {#0140}

**Yeni bileşenler ve mevcut bileşenlerin davranışında bir düzenleme.** `Badge` (yapılandırılabilir
theme tone'larıyla), `Avatar`, `Chip` / `ChipGroup`, `ToggleRow` ve OTP `Input` yeni. `EmptyState`,
`CommonItem`, `AlertDialog`, `TabWidget`, `Alert`, `Toggle`, `ToggleInput` ve `Modal` yeni prop'lar
kazandı. Prop'ların type'larının vaat ettiğini yapması için bazı mevcut davranışlar değişti;
bunlar migration adımıyla birlikte en başta listeleniyor.

### Breaking change'ler {#breaking-changes-1}

- **`TabWidgetProps` artık renk `variant`'ı kabul etmiyor.** Artık `Omit<CommonUiProps, 'variant'>`
  extend ediyor, çünkü `variant` artık `'underline' | 'segmented'`. `TabWidget` eski renk
  `variant`'ını hiç okumuyordu, bu yüzden runtime'da bir şey değişmez. Migration: `TabWidget`'tan
  renk `variant`'ını kaldırın; type check her birini gösterir.
- **`react-native-tab-view` artık opsiyonel bir peer dependency.** Paket yoksa `TabWidget` düz
  moda (swipe edilebilir sayfa olmadan) düşer ve bir kez `__DEV__` uyarısı loglar;
  `TabWidgetItem`'ı paketsiz kullanmak hata fırlatır. Migration: swipe edilebilir sayfa
  istiyorsanız paketi kurulu tutun. Metro'nun `transformer.allowOptionalDependencies` ayarı
  gerekir (`@react-native/metro-config`'te açıktır); Expo'da bu ayarı açın veya paketi kurun.
- **`Toggle` üç şekilde farklı davranıyor.**
  - Disabled bir `Toggle` soluk görünür (opacity 0.4); eskiden enabled olandan farksızdı.
  - Controlled bir `Toggle` (`isOn` verilmiş) parent `isOn`'u değiştirene kadar basınca
    hareket etmez. Migration: `isOn`'u `onToggleChange` içinden güncelleyin (iyimser olarak,
    hata olursa geri alarak).
  - Uncontrolled bir `Toggle` (`isOn` yok) artık tekrar kapanır; her basış eskiden `true`
    bildiriyordu.
- **`ToggleInput` değişiklikleri.**
  - Üst satırın tamamı artık toggle ediyor (`pressableRow` default'u `true`); eskiden yalnızca
    string label ediyordu. Migration: eski basma alanı için `pressableRow={false}` verin.
  - `InputLabelProps` nesnesi olan bir `label` artık `text`'ini render ediyor; eskiden hiçbir
    şey render etmiyordu.
  - Satır ikonları (`leftIcon` / `rightIcon`), beyaz satırda görünmeyen beyaz `Icon`
    default'u yerine `grey-800` olur. Açıkça verilen `variant` veya `color` yine geçerlidir.
- **Header'sız `Modal` sheet'lerinin üst köşeleri artık yuvarlak** (24, ya da `sheetRadius`).
  Container'ın radius'u eskiden style'a ulaşmıyordu. `fullScreen` köşeli kalır. Migration:
  köşeli köşelere güveniyorsanız `sheetRadius={0}` verin.
- **Modal stack'i ve `AlertDialog` değişiklikleri.**
  - `AlertDialog.show()` artık `void` yerine Promise döndürüyor. `no-floating-promises` kullanan
    kod ve `AlertDialogContextModel`'in type'lı mock'ları güncelleme gerektirebilir.
  - `hideModal` / `hideAllModal` en güncel stack üzerinde çalışır; bu yüzden aynı tick'teki iki
    id'siz `hideModal()` iki modal kapatır, ve bir `showModal` ile aynı tick'teki id'siz hide,
    az önce gösterilen modal'ı kaldırır. Migration: sıranın önemli olduğu yerde id ile hide edin.
  - Otomatik verilen modal id'leri `max(stack id'leri) + 1` olur ve stack boşalınca 1'den
    yeniden başlar; `ModalContext`'e yeni `reserveModalId()` üyesi eklendi.
  - Array formundaki `AlertDialog` butonları eskiden görünmez ve dokunulamazdı; artık tam
    genişlikte render ediliyor ve `variant`'sız bir buton `danger` kullanıyor.
- **`Alert` layout prop'ları artık root'a ulaşıyor.** `marginTop`, `marginBottom`, `marginLeft`,
  `marginRight`, `marginVertical`, `marginHorizontal`, `flex` ve `position` type'larda kabul
  ediliyordu ama yok sayılıyordu. Migration: uygulanmasını istemediğiniz yerlerde `Alert`'ten
  kaldırın.
- **`CommonItem` değişiklikleri.**
  - Düz string `title` / `subTitle` artık metnin altına loading skeleton çubuğu çizmez; skeleton
    yalnızca boş title veya `text`'siz bir `LabelProps` nesnesinde görünür.
  - Sol veya sağ ikona dokunmak artık satıra dokunmak gibi `onPress(value)` çağırıyor;
    eskiden hiçbir şey geçirmiyordu.
  - Sabit yükseklikli bir parent içindeki satırlar artık boşalıp çökmüyor.
  - Check seçim kutuları artık çökmüyor ve kırpılmıyor: sağdaki kutu satırın padding'i içinde
    kalıyor, soldaki kutu title ile üst üste binmiyor.
- **`EmptyState` değişiklikleri.** `title` / `description` olarak verilen React element'leri
  default stilli `Label` içine sarılmak yerine verildiği gibi render ediliyor. `ResultScreen`
  bunları spacer element'ler olmadan geçiriyor; bu yüzden yalnız title'lı veya yalnız
  description'lı result ekranları biraz daha kısa. `EmptyStateProps['size']` artık `'inline'`
  kabul ediyor; bu yüzden `EmptyStateProps`, generic kodda artık `CommonUiProps`'a atanamaz.

### Eklenenler {#added-3}

- **Badge ve theme tone'ları:** `Badge`, `rott.config` ve `RottProvider config` içinde
  `tones` bölümü ve export edilen `resolveTone`. 15 yeni palette anahtarı (`-100`, `-700`,
  `-800`); mevcut hiçbir renk değişmedi.
- **EmptyState:** tone ile renklendirilen bir daire içinde `icon` (bir anahtar veya render
  function), `tone`, `iconSize`, `action`, `secondaryAction` ve `inline` boyut.
- **Avatar:** tone ile renklendirilen dairede fotoğraf, baş harfler veya placeholder ikon;
  `xs`'ten `xxl`'e boyutlar ya da bir sayı.
- **CommonItem:** `badge`, `badgePosition`, `trailingText` ve `showChevron`; ayrıca yeni
  `CommonItemGroup` (title, `inset` kart, ayırıcılar).
- **AlertDialog:** `show()` sonuçla resolve olur (`true` / `false`, array formunda buton
  index'i); ayrıca `buttonLayout`, `presentation: 'sheet'`, `dismissible`, `content` ve
  `closeOnPress`.
- **Input:** `type="otp"`; `length`, `characters`, `onComplete`, `blurOnComplete`, hata
  durumu, maskeli mod, boyut ve renk prop'ları ve SMS autofill. Yeni i18n anahtarları
  `INPUT.OTP_LABEL` ve `INPUT.OTP_PROGRESS`.
- **Chip ve ChipGroup:** tekli veya çoklu seçim, `outline` / `soft` / `solid` görünümleri,
  `count`, `onRemove`, `icon` / `leading`. Yeni i18n anahtarı `CHIP.REMOVE`.
- **TabWidget:** `appearance`, `tone` ve `fit` ile `variant="segmented"`; pager'ı opsiyonel
  yapan `pager`; controlled `index`; `animationDuration`.
- **Alert:** `title`, `action`, `onClose`, `autoDismissMs`, `appearance="soft"`, `tone`,
  `announce` ve `closeAccessibilityLabel`. Yeni i18n anahtarı `COMMON.CLOSE`. `variant`
  artık opsiyonel.
- **ToggleRow:** `description`, `locked`, `lockedLabel`, `pressableRow` ve `bottomSeparator`
  olan tam genişlikte ayarlar satırı. `Toggle` `size="sm"`, switch accessibility prop'ları ve
  `hitSlop` kazandı; `ToggleInput` `description`, `locked`, `lockedLabel`, `pressableRow` ve
  `accessibilityLabel` kazandı.
- **Modal:** `sheetRadius`, `showHandle` ve `handleVariant` (`'strip'` veya `'pill'`); uygulama
  genelindeki default'lar yeni `rott.config` `modal` bölümünde.
- **Örnek uygulama:** bir senaryo menüsüyle açılır; `yarn typecheck:examples` ve bir CI adımı
  onu type check eder.

### Düzeltmeler {#fixed-4}

- `Modal`: aynı anda yapılan `hideModal` / `showModal` çağrıları artık birbirinin üzerine
  yazmıyor. Başka bir dialog'un butonundan açılan dialog artık görünüyor, ve bir dialog ile
  düz bir modal artık aynı id'yi alamaz.
- `dismissible` olan `AlertDialog` dışarı dokunuşla kapanabiliyor; dialog eskiden Modal'ın
  kendi backdrop'unu örtüyordu.
- `Toggle`: yarıda kesilen bir animasyon artık thumb sağdayken gri bir track bırakmıyor.
- `ToggleInput`: `accessibilityLabel`'ı olmayan, basılabilir bir sağ ikon artık
  "input-left-icon" olarak okunmuyor.
- `Alert`: mevcut dokümanda yanlış bir `variant` default'u, var olmayan bir `size` default'u
  ve var olmayan ikon adları vardı.
- `EmptyState`: title `testID` fallback'i `description.testID`'yi okuyordu.
- `Avatar`: consumer `rott.config` theme'iyle type check'ten geçiyor.
- `Chip`: basış sırasında disabled olan chip artık soluk kalmıyor; bir theme rengi adını
  taşıyan bilinmeyen tone neutral olarak render ediliyor; sırası değişen multi-select değeri
  artık satırı scroll ettirmiyor; `backgroundColor`, `borderColor` ve `borderWidth` görünen
  pill'e uygulanıyor.

### Dokümantasyon {#documentation-2}

- Badge, Avatar, Chip, ToggleRow ve OTP input için yeni sayfalar; EmptyState sayfası yeniden
  yazıldı (hiç var olmamış prop'ları anlatıyordu).
- Modal sayfasında "Closing Modals" bölümü ve `rott.config` rehberinde `modal` bölümü.

## 0.13.0 {#0130}

**Scroll eden bir `Content`'te layout prop'ları artık child'lara ulaşıyor.**
`scrollEnabled` veya `keyboardAvoidingView` ile `gap`, `alignItems*`, `justifyContent*`,
`row` ve `flexWrap` gibi prop'lar, tek child'ı scroll view olan dış view'a uygulanıyordu.
Artık child'ları, scroll olmayan durumdaki gibi yerleştiriyorlar.

### Breaking change'ler {#breaking-changes-2}

- **Layout prop'ları artık scroll eden bir `Content`'e uygulanıyor.** `scrollEnabled` veya
  `keyboardAvoidingView` ile `gap`, `alignItems*`, `justifyContent*`, `row` ve `flexWrap`,
  tek child'ı scroll view olan dış view'a düşüyordu. Artık scroll view'ın content
  container'ına gidiyorlar; dış view bir column olarak kalıyor. Görünen etkiler:
  - `gap`, `justifyContent*`, `row` ve `flexWrap` daha önce hiçbir şey yapmıyordu, artık
    uygulanıyor.
  - `alignItemsCenter` scroll view'ı içeriğinin genişliğine küçültüp ortalıyordu; child'lar
    sola yaslı tek bir blok gibi okunuyordu. Artık scroll view tam genişlikte ve her child
    kendi başına ortalanıyor.
  - `Footer` her prop'u `Content`'e geçirir; bu yüzden scroll eden bir `Footer` da aynı
    şekilde değişir.
  - Migration: bir ekran bu prop'ları istemeden veriyorsa onları kaldırın. Ham layout
    style'ları için `contentContainerStyle` kullanın; prop'ları geçersiz kılar. `style`
    üzerinden verilen bir layout anahtarı yine dış view'da kalır.

### Düzeltmeler {#fixed-5}

- Scroll modundaki `Content`, child'larını scroll olmayan durumdakiyle aynı şekilde
  yerleştirir ([#27](https://github.com/Tans-uk/rott-ui/issues/27)).

### Dokümantasyon {#documentation-3}

- Content sayfasında "Layout in Scroll Mode" bölümü var.
- "Horizontal Layout" örneği artık scroll etmiyor.
- Temel kullanım ve Pull to Refresh örnekleri artık `scrollEnabled` veriyor; o olmadan hiç
  scroll etmiyor veya refresh olmuyorlardı.
- Prop tablosundaki `scrollEnabled` default'u `false` olarak düzeltildi.

## 0.12.0 {#0120}

**Hiç çizilmeyen border'lar ve Input label seçenekleri.** `Item`'a ve aynı style'ları
kullanan bileşenlere verilen border prop'ları sessizce düşüyordu; artık render ediliyorlar
ve renkleri theme renk adlarını kabul ediyor. `Button`, border ve dolgu renginde theme renk
adlarını çözüyor. `Input` label'ları büyük/küçük harfini koruyabiliyor ve kendi boşluklarını
ayarlayabiliyor.

### Breaking change'ler {#breaking-changes-3}

- **Border prop'ları artık render ediliyor.** `borderWidth` ve `borderColor`, `Item`'ın ve
  ortak UI prop'larını alan diğer bileşenlerin style'ına hiç ulaşmıyordu; `Item` ayrıca
  `borderRadius`'u ve köşe radius prop'larını da düşürüyordu. Bu border'lar artık görünüyor;
  kütüphanenin kendi bileşenlerinin istedikleri de dahil: `CheckBoxInput` kutusu,
  `CommonItem` ve `DateInput`'taki radio halkaları, `Input`'un `border` prop'u ve
  `ActionMenu`, `Alert`, `AlertDialog`, `Modal`, `Notification` ve `Skeleton`'daki köşe
  radius'ları. Bir ekran bu prop'ları border istemeden veriyorsa onları kaldırın.

### Eklenenler {#added-4}

- Nesne biçimindeki `label` için `Input` label seçenekleri: `uppercase` (default `true`;
  `false` metni ve `description`'ı yazıldığı gibi bırakır), `gap` (default `0`, label ile
  alanı arasındaki boşluk) ve `marginTop` (default `16`, label'ın üstündeki boşluk).
  Default'lar bugünkü görünümü korur.

### Düzeltmeler {#fixed-6}

- `Button`, `borderColor` ve `backgroundColor`'da theme renk adlarını çözer. Bunları
  olduğu gibi iletiyordu; bu yüzden `"surface"` gibi bir ad React Native'e geçersiz bir renk
  olarak ulaşıyordu. Literal renkler yine olduğu gibi geçer.
- `borderColor`, ortak UI prop'larının kabul edildiği her yerde, `backgroundColor` gibi
  theme renk adlarını kabul eder.

### Dokümantasyon {#documentation-4}

- Button sayfası `backgroundColor`'ı listeliyor ve iki rengin de theme renk adı aldığını
  söylüyor; Item sayfasında border'lı bir örnek var; Colors sayfası theme rengiyle
  `borderColor` gösteriyor; Input sayfası label seçeneklerini listeliyor.

## 0.11.0 {#0110}

**FlashList 2.x desteği.** `List`, `@shopify/flash-list` 1.x (1.8.0'dan itibaren) ve 2.x ile
çalışır; ikisi de her değişiklikte tip kontrolünden ve testlerden geçer. FlashList 2.x
yalnızca New Architecture'da çalışır; eski mimarideki uygulamalar 1.x'te kalır. Peer
aralığı değişmedi (`>=1.8.0`).

### Breaking change'ler {#breaking-changes-4}

- **`headerSeparator` ve `footerSeparator` kendi header ve footer'ınızın yanında çizilir.**
  `ListHeaderComponent`'i `headerSeparator` ile birlikte verdiğinizde header'ınız
  ayırıcının yerini alıyordu. Artık ikisi de render edilir; sıra header, ayırıcı, öğeler,
  ayırıcı, footer olur. Aynısı `ListFooterComponent` ve `footerSeparator` için de geçerli.
  Header'ınız render'lar arasında state'ini korur. Yalnızca header'ınızı istiyorsanız
  `headerSeparator`'ı kaldırın.

### Eklenenler {#added-5}

- `List`'te 1.x'in yanında FlashList 2.x desteği.
- `List`'teki `skeletonCount`, `isLoading` iken kaç skeleton satırı render edileceğini
  belirler. Verilmezse sayı yine `estimatedItemSize`'a, o da yoksa 1'e düşer; mevcut
  ekranlar aynı görünür. `estimatedItemSize` verdiğiniz her yerde bunu da verin. Yüklenen
  bir liste her zaman en az bir satır çizer; bu yüzden 0 değeri artık empty state göstermez.

### Düzeltmeler {#fixed-7}

- `List`'teki `estimatedItemSize` FlashList 2.x ile tip kontrolünden geçer. FlashList 2.x
  onu prop'larından kaldırdığı için TS2322 veriyordu. FlashList 1.x onu layout için
  kullanır; 2.x öğeleri kendisi ölçer ve onu yok sayar.

### Dokümantasyon {#documentation-5}

- List sayfası `estimatedItemSize`'ı artık zorunlu olarak göstermiyor ve `itemsToShow`'u
  skeleton sayısı olarak değil, belirlediği liste yüksekliği olarak anlatıyor. Yükleme
  örnekleri `estimatedItemSize`'ın her pikseli için bir skeleton satırı çiziyordu; artık
  `skeletonCount` kullanıyorlar. Header ve footer ayırıcıları ile FlashList 1.x ve 2.x
  için yeni bölümler eklendi.

### Tooling {#tooling}

- Geliştirme FlashList 2.3.3 ile yapılıyor; 1.8.3 `@shopify/flash-list-v1` olarak kurulu
  kalıyor. `yarn typecheck` iki sürümü de kontrol ediyor; `yarn test:flashlist-v1`,
  liste render eden suite'leri kendi snapshot'larıyla 1.x'e karşı koşuyor, CI'da da.

## 0.10.0 {#0100}

**Correctness fix'leri.** 0.9.0'ın bir review'unda bulunan crash'ler, para ile ilgili
bug'lar ve birkaç sessiz hata. Her fix bir regression test ile gelir ve test setup'ı
artık crash'leri gizleyen `React.useContext` mock'unu yapmıyor. Bazı fix'ler bir
uygulamanın güvendiği davranışı değiştirdiği için bu bir minor release'tir.

### Breaking change'ler {#breaking-changes-5}

- **Bildirimler artık uygulamayı bloklamıyor.** Bir toast görünürken uygulamadaki her
  touch yok sayılıyordu. Uygulama artık default olarak etkileşimli kalıyor. Eski
  davranışı korumak için `RottProvider`'a `blockTouchesWhileNotificationVisible` verin.
  Default modda toast artık touch'a tepki verir: dokunmak onu kapatır ve `onPress`'ini
  çalıştırır, yana kaydırmak kapatır. Önceden ona dokunulamıyordu.
- **Loading durumundaki `Button` basmaları yok sayar.** `isLoading` iken bir butona
  basmak artık `onPress`'i çağırmıyor; böylece yavaş bir request iki kez gönderilemez.
  Görünüşü aynı. Loading durumundaki bir buton aynı zamanda iptal kontrolü olarak
  kullanılıyorsa, bunun için ayrı bir kontrol render edin.
- **`EmailInput` `value` prop'unu takip eder.** `value` verdiğinizde alan onu gösterir,
  dolayısıyla form reset'leri çalışır. `onChangeText` olmadan verilen bir `value`, her
  controlled React input'unda olduğu gibi alanı artık read-only yapar. `value`'yu yalnızca
  initial value olarak verip `onChangeText` ile başka bir state'i güncelleyen bir
  uygulamada alan artık yazmayı kabul etmez. Yazılan metni `value` üzerinden geri
  besleyin ya da `value`'yu set etmeyin. `value`'yu tekrar `undefined` yapmak alanı
  temizler.
- **Eksik bir `rott.config` default asset'leri korur.** `rott.config` runtime'da
  çözümlenemediğinde built-in ikonlar ve görseller kaybolmak yerine kullanılır.
  Açıkça boş bırakılmış bir config ise hâlâ yalnızca consumer'ın taranan asset'leri
  anlamına gelir.
- **`AmountInput` artık para birimi ikonunu gösteriyor.** 0.9.0'da ikon, büyük harfli
  para birimi koduyla (`'TL'`) aranıyordu; bu hiçbir built-in ikonla eşleşmediği için
  glif çizilmiyordu. Artık built-in `tl`, `usd` ve `euro` key'leriyle aranıyor; böylece
  bir `AmountInput` glifini gösterir: default olarak `TL`, ya da `currencyType` ile `USD`
  veya `EUR`. Uygulamanızın para birimi koduyla (`TL`) kaydettiği bir ikon hâlâ öncelikli.
  `rott.config`'i built-in ikonları dışarıda bırakan ve böyle bir ikon kaydetmeyen bir
  uygulamada glif gösterilmez. Glifi gizlemek için `currencyType={null}` verin.
- **`AmountInput` değersiz mount olduğunda hiçbir şey bildirmez.** Kullanıcı bir şey
  yazmadan önce `onChangeText` üzerinden `"0.00"` bildiriyordu. Form'unuz bu bildirime
  güveniyorsa, initial tutarı kendiniz set edin.
- **`Header` geri basıldığında `goBackFunction`'ı çağırır.** Önceden `goBackFunction`
  yok sayılıyor ve her zaman theme'in `goBack`'i çalışıyordu. Artık `goBackFunction`
  verildiğinde theme'in `goBack`'i yerine o çalışır. Theme navigasyonunu korumak için
  prop'u kaldırın ya da fonksiyonun içinden navigate edin.
- **`formatMessage` dil değiştiğinde çağıranını artık yeniden render etmez.** Aktif dili
  çağrıldığı anda okur. Kütüphanenin kendi component'leri runtime dil değişikliğini
  hâlâ takip eder, ancak component'lerinizde `formatMessage` ile render ettiğiniz metin,
  o component başka bir nedenle yeniden render edilene kadar eski dilde kalır. Runtime
  dil değişikliğini takip etmesi gereken component'ler `useTranslator` kullanmalı.

### Eklenenler {#added-6}

- **`Footer` paket root'undan export ediliyor.** Bir ekranın alt aksiyonları için, bir
  `Content` render eden container'dır; bu yüzden her `Content` prop'unu alır.
  Hepsi override edilebilen default'ları `minHeight` 128, `paddingTop` 24, `gap` 16 ve
  cihazın alt safe-area inset'ini ayıran `useBottomInset` açık. Kendi arka planı yoktur.
  Bkz. [Footer](./components/footer.md) sayfası.

### Düzeltmeler {#fixed-8}

- CVC bilgi butonu ve `DateInput`'un her `modal-*` modu "Invalid hook call" ile
  crash oluyordu. `formatMessage` artık bir hook değil ve her yerde çalışır.
- `AmountInput`, kendi ürettiği bir değerle mount olduğunda değerini 100 ile çarpıyordu
  (`"1234.50"` `"123450.00"` oluyordu). Artık herhangi sayıda ondalığa sahip nokta
  ondalığı (`"1234.5000"` 1234.50'dir; ikinci ondalıktan sonrası kesilir), Türkçe formatı
  (`"1.234,50"`), virgülle gruplanmış binlikleri (`"1,234.50"`) ve etrafında boşluk olan
  değerleri okuyor. Okuyamadığı bir değer başka bir tutara dönüşmek yerine alanı boş
  bırakır.
- Bir `AmountInput`'u temizlemek `"0.00"`'ı güncel `onChangeText` üzerinden bildirir;
  önceden ilk render'daki handler'ı kullanıyordu.
- Bir ekrandaki iki `DateInput` artık birbirinin tarihini ezmiyor.
- Mount olduktan sonra `value`'su değişen bir `DateInput` yeni değeri onaylar; kaydırmadan
  onaylamak mount anındaki tarihi commit ediyordu.
- `"2026-01-10"` gibi yalnızca tarih içeren bir `DateInput` değeri her saat diliminde
  o takvim günüdür. UTC'nin gerisinde bir önceki güne dönüşüyordu ve input mount'ta o
  günü bildiriyordu.
- `viewType="button"` olan disabled bir `DateInput` artık picker'ı açmıyor.
- `value`'su tekrar `undefined` olan bir `EmailInput` temizlenir; eski metni
  gösteriyordu.
- `Notification.hideAll()` toast'ları gizler; önceden hiçbir şey yapmıyordu.
- `Notification` çağrıları bir component'in ilk mount effect'inden çalışır; önceden
  `TypeError` fırlatıyordu. `blockTouchesWhileNotificationVisible` ile engelleme ekrandaki
  toast'ları takip eder; böylece hiç görünmeyen ya da iki kez kapanan bir toast artık
  uygulamayı bloklu bırakmaz ya da başka bir toast görünürken blokajı kaldırmaz.
- `Notification.success`, `warning`, `danger` ve `info`'ya, ya da bu variant'lardan
  biriyle `Notification.show`'a verilen `onPress`, toast'a dokunulduğunda çalışır.
- `Button` `fontFamily` prop'unu uygular.
- `Image` local `require()` source'larını ve source dizilerini render eder. Remote bir
  source'un set ettiği `cache` policy'sini korur ve `file://` ya da `data:` uri'lerine
  artık `cache: 'reload'` eklemez.
- `List`, `isLoading` kesirli bir `estimatedItemSize` ile set edildiğinde artık
  `RangeError` fırlatmıyor.
- `TabWidget` tab içeriğini yeniden render'lar boyunca mount'lu tutar.
- `RottProvider config` ile eklenen renkler variant olarak çözümlenir. `config`'i
  değiştirmek ya da kaldırmak artık önceki config'in değerlerini geçerli bırakmaz.
- Kütüphanenin `Array` ve `String` helper'ları artık enumerable değil; böylece
  array'leriniz ve string'leriniz üzerindeki `for...in` onları listelemeyi bırakır.

### Dokümantasyon {#documentation-6}

- Notification sayfası var olmayan `Notification.error` ve `Notification.custom`'ı
  belgeliyordu; artık gerçek method'ları listeliyor. Pakette gelen Notification
  README'si de `error` ve `custom`'ı listeliyordu ve düzeltildi.
- Container sayfası `showStatusBar`'ın default'unu `true` olarak listeliyordu; status
  bar, siz set etmedikçe gizlidir.
- Internationalization guide'ı `const { t } = useTranslator()` gösteriyordu; hook
  `translator` döndürür.
- Button, Amount input, Email input, Image, Header, Configuration, Installation,
  Notification ve rott.config sayfaları yukarıdaki davranışı anlatıyor.

### Tooling {#tooling-1}

- `publish` script'i artık `release:npm`. npm, bir paketin `publish` script'ini her
  `npm publish`'ten sonra, `--dry-run` dahil, çalıştırır; bu yüzden eski ad ikinci,
  iç içe bir publish başlatıyordu.

## 0.9.0 {#090}

**Button prop sözleşmesi.** Public yüzeyde tanımlı olduğu halde renderer'ın yok
saydığı iki prop ve iddia ettiği boyutta olmayan bir boyut token'ı. Her iki hata
da sessizdi: kod type-check'ten geçiyor, render ediliyor ve hiçbir uyarı
vermiyordu, ama yanlış style üretiyordu.

### Breaking change'ler {#breaking-changes-6}

**`size="full"` artık sabit bir genişlik değil, container'ına göre belirleniyor.**

Daha önce 390pt'lik bir referans cihazdan ölçeklenen sabit bir `342px` değerine
çözümleniyordu ve bu hesabın hiçbir aşamasında parent genişliği yer almıyordu —
dolayısıyla container'ı değil ekranı takip ediyor ve referans içerik kutusundan dar
olan her parent'tan taşıyordu. Artık parent genişliğinin `100%` değerine çözümleniyor.

Tam genişlikteki bir sayfada ikisi aynı piksel değerine karşılık gelir, bu yüzden
sayfa seviyesindeki butonlar değişmez. Yalnızca iç içe kullanımlar değişir — zaten
bozuk olanlar da bunlardı.

```tsx
// Önceden: sabit 342, kartın padding'inden taşıyordu.
// Şimdi: kartın içerik kutusunu dolduruyor.
<Item paddingHorizontal={24}>
  <Button size="full">Continue</Button>
</Item>
```

Bir call site `full` değerinin sabit bir genişlik olmasına bilerek dayanıyorsa,
genişliği açıkça verin:

```tsx
<Button size="full" width={342}>Continue</Button>
```

**`xl` ve `xxl` birbirinden ayrı boyutlardır.**

Daha önce `full` ve default ile aynı branch'i paylaşıyorlardı; bu da dördünü
birbirinden ayırt edilemez hale getiriyordu. Artık genişliklerini, diğer tüm
component'lerin kullandığı tablo olan `sizeToPercentage` üzerinden çözümlüyor ve
kendi yüksekliklerini taşıyorlar.

| Boyut | Genişlik | Yükseklik |
|------|-------|--------|
| `xs` | 85.5 | 36 |
| `sm` | 114 | 40 |
| `md` | 171 | 48 |
| `lg` | 228 | 56 |
| `xl` | parent'ın %85'i | 64 |
| `xxl` | parent'ın %92.5'i | 72 |
| `full` | parent'ın %100'ü | 56 |

`xs` ile `lg` arasındaki boyutlar sabit genişlik olarak kalır; 390pt'lik bir referans
cihaza göre ifade edilir ve gerçek ekran genişliğine ölçeklenir.

:::note
Yüzdelik genişlikler, genişliği çözümlenmiş bir parent gerektirir. Boyutunu
içeriğine göre alan bir parent içinde — örneğin `alignItems: center` olan ve
genişliği verilmemiş bir sütunda — yüzde değeri o küçülmüş kutuya göre çözümlenir.
Eski sabit genişlik bundan etkilenmiyordu; yenisi etkileniyor.
:::

**`size` prop'u verilmeyen bir buton artık tam genişliktedir.**

Default değer `{height: 'lg'}` olup daha önce aynı sabit `342px` değerine
düşüyordu. Artık parent genişliğinin `100%` değerine çözümleniyor; yükseklik ise
değişmeden `56` olarak kalıyor.

### Düzeltmeler {#fixed-9}

- **`borderWidth` ve `borderColor` her variant'ta dikkate alınır.**
  ([#8](https://github.com/Tans-uk/rott-ui/issues/8))
  Her iki prop da public yüzeyde tanımlıydı ama hiç okunmuyordu — border yalnızca
  variant adından türetiliyordu, bu yüzden bunları veren çağıran taraf ne bir uyarı
  alıyor ne de bir etki görüyordu. Artık açıkça verilen prop'lar kazanıyor; ikisi de
  verilmediğinde `*-outline` border'ı fallback olarak korunuyor.

  Bu, dolgu rengi bir marka kılavuzuyla sabitlenmiş kontroller için önemlidir. Bu
  durumda kontrolü sayfadan ayıran tek şey border'dır ve
  [WCAG 2.1 SC 1.4.11](https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast)
  bu sınırda en az 3:1 kontrast ister. Beyaza yakın bir sayfadaki beyaz bir buton
  daha önce hiç border olmadan yayına çıkıyordu.

  ```tsx
  <Button backgroundColor="#FFFFFF" color="#1F1F1F" borderWidth={1} borderColor="#747775">
    Sign in with Google
  </Button>
  ```

- **Outline olmayan variant'lar artık hardcoded beyaz bir border rengi taşımıyor.**
  ([#8](https://github.com/Tans-uk/rott-ui/issues/8))
  `borderColor`, outline olmayan her variant'ta default olarak `'white'` değerini
  alıyordu. Yalnızca `borderWidth` tesadüfen undefined olduğu için görünmüyordu ve
  çağıran tarafın verdiği her rengi sessizce eziyordu. Artık default bir değer atanmıyor.

  Yalnızca `borderWidth` vererek o beyaz kenara güveniyorsanız,
  `borderColor="white"` değerini açıkça verin — değer atanmamış bir renk React
  Native'in default rengi olan siyahla render edilir.

- **`size="full"` artık padding'li parent'lardan taşmıyor.**
  ([#9](https://github.com/Tans-uk/rott-ui/issues/9))
  Yukarıdaki breaking change notuna bakın.

### Dokümantasyon {#documentation-7}

- Button sayfası border prop'larını, eksiksiz boyut tablosunu ve hangi
  genişliklerin sabit, hangilerinin parent'a göreli olduğunu belgeliyor.
- Düzeltildi: props tablosu `size` için default değeri `'md'` olarak veriyordu;
  doğrusu `{height: 'lg'}`. `xxl` ise belgelenen boyutlar arasında hiç yer almıyordu.
- Bu release notes sayfası.

### Hâlâ açık olanlar {#still-open}

Her iki issue da bu release ile **kapatılmamış** daha geniş eksiklikleri ortaya koyuyor:

- `commonUiStyleProperties` yalnızca beş `border*Radius` prop'unu eşliyor.
  `CommonUiProps` üzerinde tanımlı kalan 14 border prop'unun — genişlikler ve
  renkler — Button dışındaki component'lerde hâlâ bir style'a ulaşan yolu yok.
- Sabit `342` referans cihaz genişliği `Notification`, `ActionMenu`,
  `ActionMenuHeader` ve `ToggleInput` içinde hâlâ hardcoded durumda.

## Önceki release'ler {#earlier-releases}

`0.8.0` dahil olmak üzere o sürüme kadarki release'ler bu sayfadan önceye aittir
ve yalnızca `v0.6.0`, `v0.5.2` ve `v0.4.1` git tag'i taşır — `0.7.0` ve `0.8.0`
npm'e tag'siz publish edildi, bu yüzden onlar için bağlantı verilecek bir commit
aralığı yok. Yayımlanan tüm sürümler
[npm](https://www.npmjs.com/package/@tansuk/rott-ui?activeTab=versions) üzerinde listelenir.

Her sürüm artışını taşıyan commit'lerden özetlenmiştir:

- **`0.8.0`** — tüm input tiplerinde (`amountInput`, `ibanInput`, `dateInput`,
  `selectInput`, `checkBoxInput`, `toggleInput`) `leftIcon` / `rightIcon`
  slot'ları; opsiyonel callback guard'ları sayesinde `DateInput`, `SelectInput` ve
  `ToggleInput` artık handler'ları verilmediğinde hata fırlatmıyor.
- **`0.7.0`** — `rott.config` ve `Icon` runtime çözümleme düzeltmeleri;
  `RottProvider` config'i her render'da deterministik olarak `themeConfig` ile merge ediyor.
- **`0.6.0` ve öncesi** — [tag'lere](https://github.com/Tans-uk/rott-ui/tags)
  bakın.

Tag'leme bu release ile yeniden başlıyor.
