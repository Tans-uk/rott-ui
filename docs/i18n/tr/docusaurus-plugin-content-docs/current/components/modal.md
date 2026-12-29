---
sidebar_position: 1
title: Modal
description: "React Native Modal: tam ekran ve kısmi modal'lar, kaydırarak kapatma, klavye yönetimi ve üst üste modal açma."
---

# Modal

Modal component'i; tam ekran ve kısmi modal'ları, kaydırarak kapatma gesture'larını ve klavye yönetimini destekleyen esnek bir modal sistemi sunar.

## Özellikler {#features}

- 📱 Tam ekran ve kısmi modal'lar
- 👆 Kaydırarak kapatma gesture'ı
- ⌨️ Klavye yönetimi
- 🎨 Özelleştirilebilir arka planlar
- 📏 Ayarlanabilir yükseklik (%0-100)
- 🔒 Birden fazla modal'ı üst üste açabilme
- 🔘 Ayarlanabilir sheet radius'u ve handle (`strip` ya da `pill`)

## Temel Kullanım {#basic-usage}

```tsx
import { Modal } from '@tansuk/rott-ui';

const MY_MODAL_ID = 1;

// Modal'ı göster
Modal.showModal({
  id: MY_MODAL_ID,
  height: 50,
  children: <MyModalContent />,
});

// Modal'ı gizle
Modal.hideModal(MY_MODAL_ID);
```

Partial modal'a `height` verin; verilmezse yüksekliği olmaz.

:::note
0.18.0 öncesinde bir modal yalnızca `visible: true` verildiğinde çizilirdi.
:::

### Modal id'leri {#modal-ids}

Id'ler sayıdır. Sıradaki boş id'yi almak için `id` vermeyin; modal'ı sonradan gizlemek ya da güncellemek için verin.

Başka bir modal'ın üstünde açılan modal'ın id'si alttakinden büyük olmalıdır. Date input'lar picker'larını `40` ya da `41`, select input'lar listelerini `50` id'siyle açar; bu yüzden onları içeren modal'a daha küçük bir id verin ya da input'a `modalId` geçin.

## Kısmi Modal {#partial-modal}

Bottom sheet tarzı modal:

```tsx
Modal.showModal({
  id: 2,
  height: 70, // Ekran yüksekliğinin %70'i; iPhone Duo için Auto height'a bakın
  slideToClose: true,
  children: <SettingsContent />,
});
```

[iPhone Duo](/docs/guides/iphone-duo#sheet-heights)'da `sticksToKeyboard: false` vermedikçe sheet
keyboard'u izler; çünkü keyboard, sheet'in içinde durduğu ekran yarısını kaplar.

## Header ile {#with-header}

```tsx
const PROFILE_MODAL_ID = 3;

Modal.showModal({
  id: PROFILE_MODAL_ID,
  height: 80,
  header: {
    title: 'Edit Profile',
    rightIcon: {
      name: 'remove-big',
      onPress: () => Modal.hideModal(PROFILE_MODAL_ID),
    },
  },
  children: <ProfileForm />,
});
```

## Tam Ekran Modal {#full-screen-modal}

```tsx
Modal.showModal({
  id: 4,
  fullScreen: true,
  closeButton: true,
  header: { title: 'Details' },
  children: <DetailsContent />,
});
```

### iPhone Duo'da {#full-screen-on-iphone-duo}

[iPhone Duo](/docs/guides/iphone-duo)'da `fullScreen` bir modal arka planıyla pencereyi doldurur;
header'ına ve içeriğine pencerenin inset'leri kadar boşluk verir. Başlık, kapatma butonu ve içerik,
modal açıkken telefon katlandığında ya da döndürüldüğünde de status alanından ve yandaki şeritten uzak
durur. Bu her duruş için amaçlanır; simulator'da kapalıyken, açık ve yatayken ve açık ve dikken
görüldü. Diğer cihazlarda bir şey değişmez.

- İçinde `useSafeArea()` üst ve yanlar için 0 döndürür; bu yüzden bir `Container` ya da kendi
  padding'iniz o boşluğu yeniden eklemez. Alt değer korunur.
- Boş bırakılan yerde içerideki `Container`'ın rengi görünmez. İçeriğin yanında modal'ın
  `backgroundColor`'ı (default `grey-900`) görünür. `header` varsa header'ın üstündeki ve yanındaki
  boşlukta `headerBackgroundColor` (default `grey-800`) görünür; yoksa üstteki boşlukta da
  `backgroundColor` görünür. `backgroundColor`'a içeriğinizin, `headerBackgroundColor`'a header'ınızın
  rengini verin.
- `presentationStyle` `'pageSheet'` ya da `'formSheet'` iken modal bir karttır. Telefon kapalıyken kart
  şeride kadar uzanır; library header'ı ve içeriği şeritten uzak tutar. Açık ve yatayken kart ortalanır,
  şeritten uzaktır ve yanlarda boşluk almaz. Kart status alanının altından başladığı için üst inset hiç
  eklenmez. Kartın yeri simulator'da görüldü; Split View'da görülmedi, orada kapalı telefon gibi ele
  alınır.
- Duo'da full-screen bir modal status alanının altına içerik çizemez. Orada kenardan kenara medya için
  React Native'in kendi `Modal`'ını kullanın. Bir `Container` içinde o modal'daki `Header`'a ya da
  `BottomMenu`'ye [`sideBar='off'`](./header.md#iphone-duo) verin.

## Modal'ı Kapatmak {#closing-modals}

- `Modal.hideModal(id)` o `id`'ye sahip modal'ı kapatır.
- `id` verilmeden çağrılan `Modal.hideModal()`, çağrının uygulandığı anda stack'in en üstündeki modal'ı kapatır. Aynı tick'te daha önce gösterilen bir modal da en üstteki modal sayılır.
- `Modal.hideAllModal(predicate)` yalnız `predicate`'in `true` döndürdüğü modal'ları tutar, diğerlerini kapatır.
- Aynı tick'te yapılan çağrılar sırayla, her biri bir öncekinin üstüne uygulanır. İki `Modal.hideModal()` çağrısı en üstteki iki modal'ı kapatır; `Modal.showModal(...)` ardından gelen `Modal.hideModal()` ise az önce gösterilen modal'ı kapatır.
- Aynı handler'da bir modal'ı kapatıp başka birini açmak için önce kapatın, sonra yenisini gösterin ya da `id` ile kapatın.

## Toast'lar {#toasts}

Bir modal açıkken gösterilen [toast](./notification.md#above-sheets-and-modals) onun üstünde görünür
ve modal'ın geri kalanı kullanılabilir kalır. Uygulamanızın React Native'den kendisinin render ettiği
bir `Modal` için bu geçerli değildir.

## Props {#props}

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `id` | `number` | sıradaki boş id | Modal ID'si. Bkz. [Modal id'leri](#modal-ids) |
| `visible` | `boolean` | `true` | `false`, modal'ı çizmeden stack'te tutar |
| `children` | `ReactNode` | **Zorunlu** | Modal içeriği |
| `fullScreen` | `boolean` | `false` | Tam ekran |
| `height` | `number \| 'auto'` | `0`; `fullScreen` iken `100` | Yükseklik yüzdesi (0-100) ya da sheet'i içeriğine göre boyutlayan `'auto'` (en çok cihaz yüksekliğinin %90'ı). iPhone Duo'da sayı da %90 üst sınırı da [sheet'in alanının](/docs/guides/iphone-duo#sheet-heights) yüzdesidir. Bkz. [Auto height](#auto-height) |
| `header` | `ReactNode \| HeaderProps` | - | Header |
| `closeButton` | `boolean` | `false` | `HeaderProps` ile verilen header'ın sağında kapatma ikonu gösterir |
| `slideToClose` | `boolean` | `false` | Kaydırma gesture'ı |
| `sheetRadius` | `number` | `rott.config` içindeki `modal.sheetRadius`, yoksa `24` | Sheet'in üst köşe radius'u. `fullScreen` modal kare köşelidir: radius her yerde `0`'dır. Diğer sheet'lerde radius artık content container'da görünür; daha önce köşeleri kare olan header'sız sheet'ler de buna dahildir. |
| `showHandle` | `boolean` | `slideToClose` | Handle'ı gösterir; `slideToClose`'dan bağımsızdır. |
| `handleVariant` | `'strip' \| 'pill'` | `rott.config` içindeki `modal.handleVariant`, yoksa `'strip'` | Handle'ın görünümü. |
| `sheetAnimation` | `'slide-fade'` | - | Opt-in sheet hareketi: kart yukarı kayarken scrim fade ile belirir, kapanırken tersi olur. `fullScreen` iken yok sayılır. Verildiğinde `animationType` yok sayılır. Bkz. [Sheet animasyonu](#sheet-animation). |
| `backgroundColor` | `string \| Variant` | `'neutral-alpha-100'`; `fullScreen` iken `'grey-900'` | Arka plan |
| `headerBackgroundColor` | `Variant` | `'grey-800'` | `header`'ın arkasındaki arka plan. `header` yoksa etkisi yoktur |
| `onClose` | `() => void` | - | Kullanıcı modal'ı kapatırken çağrılır (dışarı dokunma, Android back, swipe). Modal sonrasında gizlenir; `onClose`'un gizlemesi gerekmez. Dışarı dokunma, modal'ı yalnızca `onClose` verildiğinde kapatır. Bkz. [Açık modal'ı güncellemek](#update-modal) |
| `disableOutsideClick` | `boolean` | `false` | Dışarı dokunma modal'ı kapatmaz |
| `sticksToKeyboard` | `boolean` | - | Sheet'i soft keyboard'un üstünde tutar. Siz vermedikçe kapalıdır ve 50 ve üzeri sayısal `height` için yok sayılır; `'auto'` için her zaman geçerlidir. iPhone Duo'da `false` vermedikçe `fullScreen` olmayan her sheet, `height`'ı ne olursa olsun keyboard'u izler |
| `onDismissed` | `() => void` | - | Modal stack'ten çıktıktan sonra bir kez çağrılır. Bkz. [onDismissed](#on-dismissed) |

## Sheet radius'u ve handle {#sheet-radius-and-handle}

`sheetRadius`, `showHandle` ve `handleVariant` bir bottom sheet'i şekillendirir. `sheetRadius` ve `handleVariant` şu sırayla çözülür: modal'a verilen prop, sonra [`rott.config`](/docs/theming/rott-config#modal) içindeki `modal` bölümü ya da `RottProvider`'ın `config.modal` değeri (alan bazında `rott.config` kazanır), sonra library varsayılanı (`24` ve `'strip'`). Built-in varsayılana eşit bir `rott.config` değeri yok sayılır; bu yüzden `RottProvider` `config.modal` değeri onun önüne geçer (tone'larda olduğu gibi). `showHandle` ise prop, sonra `slideToClose` ile çözülür.

```tsx
Modal.showModal({
  id: 5,
  height: 50,
  sheetRadius: 16,
  handleVariant: 'pill',
  showHandle: true, // dekoratif handle, drag yok
  children: <SheetContent />,
});
```

### Handle görünümleri {#handle-looks}

- `'strip'` orijinal görünümdür: tam genişlikte koyu bir şerit (`panResponderBackgroundColor`, varsayılan `grey-800`) ve içinde `line` ikonu. `grey-800` varsayılanı yalnız handle bir header'ın içindeyken geçerlidir; header'sız sheet'te `panResponderBackgroundColor` vermedikçe strip band'ı transparent'tır.
- `'pill'`, 24pt yüksekliğinde şeffaf bir band'ın ortasında duran ince 40×4 bir pill'dir; sheet ya da header rengi arkadan görünür. `slideToClose` ile band drag alanıdır ve band 24pt yüksekliğindedir ve `hitSlop` üst üste binen bir şey olmayan yerlerde onu genişletir.

Handle'lar dekoratiftir. Pill ve görünmez band screen reader'lardan gizlidir; strip eskisi gibidir, değişmedi.

### Handle ne zaman görünür {#when-the-handle-shows}

`header`'ı olan bir sheet için:

| `slideToClose` | `showHandle` | Sonuç |
|---|---|---|
| kapalı | verilmemiş ya da `false` | Handle yok. |
| kapalı | `true` | Handle çizilir, yalnız görsel: drag'e tepki vermez. |
| açık | verilmemiş ya da `true` | Handle çizilir ve drag alanıdır. |
| açık | `false` | Hiçbir şey çizilmez, ama variant'ın yüksekliğinde görünmez bir band drag alanını korur. |

- `header` varsa handle header'ın içinde durur ve `showHandle` varsayılanı `slideToClose`'dur.
- `header` yoksa yukarıdaki tablo geçerli değildir. Handle ve `slideToClose` ile drag alanı yalnız `showHandle={true}` açıkça verildiğinde vardır. `slideToClose` açık, `showHandle` verilmemiş ya da `false` olan header'sız bir sheet'te ne handle ne de drag alanı olur.
- `fullScreen` modal'larda handle hiç çizilmez ve modal kare köşelidir (radius her yerde `0`).

### Uygulama genelinde varsayılanlar {#app-wide-defaults}

Radius'u ve handle görünümünü bir kez `rott.config` içinde belirleyin. `showHandle` modal başınadır, config'in parçası değildir.

```typescript title="rott.config.ts"
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({
  modal: {
    sheetRadius: 16,
    handleVariant: 'pill',
  },
});
```

## Sheet animasyonu {#sheet-animation}

Varsayılan olarak sheet, React Native `Modal`'ının native `animationType`'ını (`'fade'`) kullanır: scrim ve kart birlikte fade olur, kart açılırken kaymaz. Platform tarzı sheet hareketi için `sheetAnimation: 'slide-fade'` verin: kart alt kenardan yukarı kayarken scrim (karartılmış arka plan) 250 ms boyunca fade ile belirir, kapanırken tersi olur.

```tsx
Modal.showModal({
  id: 6,
  height: 50,
  sheetAnimation: 'slide-fade',
  slideToClose: true,
  children: <FiltersContent />,
});
```

- **Her kapanış animasyonludur.** Dışarı dokunma, Android back, kapatma ikonu, `slideToClose` drag'i ve `Modal.hideModal(id)` çıkış animasyonunu oynatır. `sheetAnimation` yokken `Modal.hideModal(id)` modal'ı eskisi gibi hemen kaldırır.
- **Modal, stack'ten çıkıştan sonra ayrılır.** Kapanırken `Modal.hasModalById(id)` zaten `false`'tur ve o modal için `Modal.hideModal(id)` bir şey yapmaz; ama `modals` onu yaklaşık 250 ms daha listeler. `id` verilmeden çağrılan `Modal.hideModal()` kapanmakta olan modal'ı atlar ve bir sonrakini kapatır. Buton dışında bir yolla kapanan `AlertDialog`, Promise'ini çıkış bittikten sonra resolve eder.
- **`onClose`, kapanış başladığında çalışır**, kayma bittikten sonra değil. Bu; dışarı dokunma, Android back ve kapatma ikonu için geçerlidir.
- **`slideToClose` scrim'i drag ile birlikte fade eder.** Kart aşağı çekildikçe scrim açılır; sheet'i kapatan bir bırakma için ayrıca çıkış animasyonu gerekmez.
- **Kapanırken yeniden göstermek** (aynı `id`) kapanan sheet'in yerini alır ve çıkışın kaldığı yerden geri animasyonla girer; giriş sıfırdan başlamaz.
- **`Modal.hideAllModal` hemen çalışır**: modal'ları çıkış animasyonu olmadan kaldırır.
- **Reduce motion:** cihaz reduce motion kullanıyorsa kart kaymaz. Kart ve scrim yalnızca fade olur.
- **`animationType` yok sayılır:** `sheetAnimation` verildiğinde native `Modal` animasyonsuz açılır ve yukarıdaki hareket onun yerini alır.
- **`fullScreen` için yok sayılır**: tam ekran modal seçenek yokmuş gibi davranır.

## Açık modal'ı güncellemek {#update-modal}

`Modal.updateModal(modal, id?)` zaten açık olan bir modal'ı değiştirir. Verdiğiniz object'te bulunan her alanı uygular:

- `children`, `header` ve `height` `undefined` ise eski değerini korur.
- `slideToClose`, `disableOutsideClick`, `onClose`, `sheetAnimation` ve `onDismissed` key'i object'te varsa uygulanır; yani `{ onClose: undefined }` callback'i temizler. Olmayan key'lere dokunulmaz.
- Güncelleme artık yeni bir `children` referansı gerektirmez: aynı children ile verilen `height` ya da `header` uygulanır.
- Object `id` taşımıyorsa modal'ın `id`'sini ikinci argüman olarak verin.

Tipik kullanım, bir istek sürerken sheet'i kilitlemektir:

```tsx
const setSubmitting = (submitting: boolean) =>
  Modal.updateModal(
    {
      slideToClose: !submitting,
      disableOutsideClick: submitting,
      onClose: submitting ? undefined : handleCancel,
    },
    FORM_MODAL_ID
  );
```

## `onDismissed` {#on-dismissed}

`onDismissed`, modal stack'ten çıktıktan sonra bir kez çağrılır; neyin kapattığı fark etmez: `hideModal`, dışarı dokunma, Android back, swipe ya da `hideAllModal`. `sheetAnimation: 'slide-fade'` ile çıkış animasyonu bittiğinde çalışır. Kapanmakta olan bir sheet aynı `id` ile yeni bir `showModal` tarafından değiştirilirse dismissed sayılmaz.

```tsx
Modal.showModal({
  id: 6,
  height: 50,
  onDismissed: () => refreshList(),
  children: <FiltersContent />,
});
```

:::note
`sheetAnimation` yoksa varsayılan `animationType` `'fade'` olduğundan, `onDismissed` çağrıldığında native fade hâlâ sürüyor olabilir.
:::

`SHEET_ANIMATION_DURATION` (250, milisaniye) paket kökünden export edilir; `slide-fade` çıkışından sonra yapılacak işi zamanlamak için kullanın.

## Auto height {#auto-height}

`height: 'auto'` sheet'i içeriğine göre boyutlar; üst sınır cihaz yüksekliğinin %90'ıdır (sayılardaki gibi Android alt inset'i eklenir; iPhone Duo'da sheet'in yerleştirildiği alanın %90'ı). İçerik bu sınıra ulaşınca kaydırılır. `fullScreen` modal'larda geçerli değildir.

```tsx
Modal.showModal({
  id: 7,
  height: 'auto',
  sticksToKeyboard: true,
  sheetAnimation: 'slide-fade',
  header: { title: 'Not ekle' },
  children: <NoteForm />,
});
```

- `sticksToKeyboard` `'auto'` ile çalışır. Keyboard açıkken sheet'in maksimum yüksekliği düşürülür; böylece yukarı kalkan sheet üst safe area'nın altında kalır. Android'de keyboard tam çıkınca küçülür.
- Slide-fade yolu ve slide-to-close mesafesi ölçülen yüksekliği kullanır; sheet ölçülene kadar üst sınırı kullanır.
- Sayısal height'lar iPhone Duo dışında eskisi gibi davranır: orada `height`, sheet'in yerleştirildiği alanın (açık ekranın bir yarısı ya da şeridin yanında kalan pencere) yüzdesidir; `'auto'` için %90 üst sınırı da öyle. Keyboard'u izleyen bir sheet (orada `sticksToKeyboard: false` verilmeyen her sheet), keyboard çok az yer bıraktığında ayrıca alçalır. Bkz. [iPhone Duo rehberi](/docs/guides/iphone-duo#sheet-heights).

## Kapanış davranışı notları {#closing-notes}

- Bir swipe (`slideToClose`) `onClose`'u çağırır ve ardından modal'ı gizler; dışarı dokunma gibi. Zaten `id` ile gizleyen bir `onClose` çalışmaya devam eder.
- Kapanmakta olan bir `slide-fade` sheet dokunmaları yok sayar; çıkış sırasındaki ek dışarı dokunma ya da back basışları `onClose`'u yeniden çağırmaz.
- Son `slide-fade` modal stack'ten çıkınca native modal kendi fade'i olmadan kapanır. Bunu cihazda kontrol edin.

## Erişilebilirlik {#accessibility}

Bir sheet ya da dialog'daki her başlık, alan ve buton ekran okuyucular için kendi başına bir
elementtir.

- Scrim, ona dokunmak sheet'i kapatıyorsa (`onClose` var ve `disableOutsideClick` verilmemiş) "Close" /
  "Kapat" adlı bir butondur. Aksi halde ekran okuyuculardan gizlenir.
- `closeButton` "Close" / "Kapat" adını taşır.

## Örnekler {#examples}

### Onay Modal'ı {#confirmation-modal}

```tsx
Modal.showModal({
  id: 8,
  height: 40,
  header: { title: 'Confirm Action' },
  children: (
    <Content paddingHorizontal={24}>
      <Label text="Are you sure?" marginBottom={24} />
      <Button variant="primary" size="full" onPress={handleConfirm}>
        Confirm
      </Button>
      <Button variant="secondary-outline" size="full" marginTop={12}>
        Cancel
      </Button>
    </Content>
  ),
});
```

### Filtre Modal'ı {#filter-modal}

```tsx
Modal.showModal({
  id: 6,
  height: 80,
  slideToClose: true,
  header: { title: 'Filters' },
  children: (
    <Content paddingHorizontal={24}>
      <Input name="minPrice" type="numeric" label="Min Price" />
      <Input name="maxPrice" type="numeric" label="Max Price" />
      <Button variant="primary" size="full" marginTop={24}>
        Apply Filters
      </Button>
    </Content>
  ),
});
```
