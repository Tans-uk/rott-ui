---
sidebar_position: 3
title: AlertDialog
description: "AlertDialog, özel buton ve içerikli React Native onay dialog'ları gösterir; sheet görünümü ve Promise ile sonuç sunar."
---

# AlertDialog

AlertDialog, butonları ve içeriği özelleştirilebilen basit onay dialog'ları sunar.

## Özellikler {#features}

- ✅ Basit API
- 🎨 Özelleştirilebilir butonlar
- 📝 Başlık ve metin desteği
- 🖼️ İkon desteği
- 🎯 Empty state entegrasyonu

## Temel Kullanım {#basic-usage}

```tsx
import { AlertDialog } from '@tansuk/rott-ui';

AlertDialog.show({
  title: 'Confirm Action',
  text: 'Are you sure you want to continue?',
  buttons: [
    {
      text: 'Cancel',
      variant: 'secondary',
      onPress: () => AlertDialog.hide(),
    },
    {
      text: 'Confirm',
      variant: 'primary',
      onPress: () => {
        handleConfirm();
        AlertDialog.hide();
      },
    },
  ],
});
```

## İkon ile {#with-icon}

```tsx
AlertDialog.show({
  title: 'Success',
  text: 'Your changes have been saved',
  icon: {
    name: 'check-circle',
    variant: 'success',
    width: 48,
    height: 48,
  },
  buttons: [
    {
      text: 'OK',
      variant: 'primary',
      onPress: () => AlertDialog.hide(),
    },
  ],
});
```

## Yıkıcı Aksiyon {#destructive-action}

```tsx
AlertDialog.show({
  title: 'Delete Account',
  text: 'This action cannot be undone. Are you sure?',
  icon: {
    name: 'warning-circle',
    variant: 'danger',
    width: 48,
    height: 48,
  },
  buttons: [
    {
      text: 'Cancel',
      variant: 'secondary-outline',
      onPress: () => AlertDialog.hide(),
    },
    {
      text: 'Delete',
      variant: 'danger',
      onPress: handleDelete,
    },
  ],
});
```

## Sonucu Bekleme {#waiting-for-the-result}

`AlertDialog.show()` bir Promise döndürür; yalnızca bir kez resolve olur: bir butona basıldığında, basılmazsa dialog kapandığında. Object form'da confirm basışı, dialog açık kalsa bile `true` ile resolve eder.

```tsx
const ok = await AlertDialog.show({
  title: 'Delete item',
  text: 'This cannot be undone.',
  buttons: {
    cancelButton: { text: 'COMMON.CANCEL', variant: 'secondary-outline' },
    confirmButton: { text: 'COMMON.OK', variant: 'danger', closeOnPress: true },
  },
});

if (ok) {
  await deleteItem();
}
```

**Object form** (`buttons` verilmez ya da `{ cancelButton, confirmButton }` verilir) boolean ile resolve olur:

- Confirm butonuna basılırsa `true`.
- Diğer tüm kapanmalarda `false`: cancel butonu, Android back, dışarı dokunma, aşağı swipe, `AlertDialog.hide()`, `autoClose` ya da aynı `id` ile açılan başka bir dialog'un yerini alması.

**Array form** (`buttons` bir array) basılan butonun, array'e verdiğin haliyle index'i ile resolve olur (`null` girdiler sayılır); başka bir şekilde kapanırsa `undefined`.

```tsx
const index = await AlertDialog.show({
  title: 'Save changes?',
  buttons: [
    { text: 'COMMON.CANCEL', variant: 'secondary-outline' },
    null,
    { text: 'COMMON.CONTINUE', variant: 'primary' },
  ],
});
// cancel için 0, continue için 2, dialog başka şekilde kapandıysa undefined
```

Array butonları tam genişlikte, aralarında ayırıcı olan satırlar olarak render edilir. `variant` verilmeyen buton, her form ve layout'ta `danger` kullanır.

Object form'daki confirm butonu `closeOnPress: true` değilse dialog'u açık bırakır; böylece iş sürerken dialog açık kalır ve `AlertDialog.hide()` çağrısını kendin yaparsın. Cancel butonu ve array butonları dialog'u her zaman kapatır.

AlertDialog provider mount edilmemişse `show()` hemen kapalı değerle resolve olur (`false`, array form için `undefined`).

## Dismissible {#dismissible}

Varsayılan olarak dialog yalnızca butonları, `autoClose` ya da `AlertDialog.hide()` ile kapanır. `dismissible: true` verirsen kartın dışına dokunma ve Android back butonu da dialog'u kapatır. Bu iki `presentation` için de geçerlidir; sheet ayrıca handle'dan aşağı swipe ile kapanır. Promise bu durumda kapalı değerle resolve olur.

```tsx
const ok = await AlertDialog.show({
  title: 'Heads up',
  text: 'You can tap outside to dismiss this.',
  dismissible: true,
  buttons: { confirmButton: { text: 'COMMON.OK', closeOnPress: true } },
});
```

## Buton Düzeni {#button-layout}

`buttonLayout` object form'u etkiler. `'horizontal'` (varsayılan) butonları yan yana koyar. `'vertical'` butonları tam genişlikte üst üste dizer; confirm üstte, cancel altta. Array butonlarında yok sayılır.

```tsx
AlertDialog.show({
  title: 'Sign out',
  text: 'Do you want to sign out of this device?',
  buttonLayout: 'vertical',
  buttons: {
    cancelButton: { text: 'COMMON.CANCEL', variant: 'secondary-outline' },
    confirmButton: { text: 'COMMON.OK', variant: 'primary', closeOnPress: true },
  },
});
```

## İçerik {#content}

`content` metin ile butonlar arasına herhangi bir React node render eder. Etkileşimli kalır ve kart soft keyboard'un üstüne çıkar; bu yüzden input için uygundur.

```tsx
// Reads the ref when it renders, so a remount shows the text typed so far.
const ReasonInput = ({ textRef }: { textRef: MutableRefObject<string> }) => (
  <Input
    name='reason'
    type='default'
    placeholder='Reason'
    defaultValue={textRef.current}
    onChangeText={(text) => {
      textRef.current = text;
    }}
  />
);

const reasonRef = useRef('');

reasonRef.current = '';

const ok = await AlertDialog.show({
  title: 'Cancel order',
  content: <ReasonInput textRef={reasonRef} />,
  buttons: {
    cancelButton: { text: 'COMMON.BACK' },
    confirmButton: { text: 'COMMON.OK', variant: 'danger', closeOnPress: true },
  },
});

if (ok) {
  await cancelOrder(reasonRef.current);
}
```

:::note
`content`, `show()` çağrıldığı anda alınır: component'inin state'i sonradan değişince yeniden render edilmez. Controlled bir input (`value={state}`) donmuş kalır ve `await` sonrasında okuduğun state kullanıcının gördüğü değer olmaz; bu yüzden input'u uncontrolled bırak ve metnini yukarıdaki gibi bir ref'e yaz. Dialog açık kalırken `content`'i yeniden mount edebilir (örneğin altındaki bir modal kapandığında); bu, component state'ini sıfırlar. Metnin korunması için input'u yukarıdaki gibi ref'i okuyan bir component'ten, `defaultValue` ile render et. Bir element ver: tek başına string ya da number render edilmez (metni bir `Label` içine sar).
:::

## Sheet {#sheet}

`presentation: 'sheet'` kartı alt kenara sabitler: tam genişlik, üst köşeler yuvarlak, yükseklik içeriğe göre ve aşağıdan yukarı kayarak açılır (reduce motion açıksa kayma yok). `content` gibi sheet de keyboard'un üstüne çıkar. [iPhone Duo](/docs/guides/iphone-duo)'da tam genişlik, dialog'ların yerleştirildiği alanın, örneğin açık ekranın bir yarısının genişliğidir.

```tsx
const ok = await AlertDialog.show({
  title: 'Share report',
  text: 'Send the report to your team?',
  presentation: 'sheet',
  dismissible: true,
  buttonLayout: 'vertical',
  buttons: {
    cancelButton: { text: 'COMMON.CANCEL' },
    confirmButton: { text: 'COMMON.CONTINUE', variant: 'primary', closeOnPress: true },
  },
});
```

Drag handle ve aşağı swipe hareketi yalnızca `dismissible` `true` iken görünür. Aksi halde sheet sadece butonlarıyla kapanır.

### Sheet animasyonu {#sheet-animation}

Varsayılan olarak sheet kartı yukarı kayar, ama scrim (karartılmış arka plan) ilk kareden itibaren tam yoğunluktadır ve kapanırken her şey bir anda kaybolur. Platform tarzı hareket için `sheetAnimation: 'slide-fade'` verin: kart yukarı kayarken scrim 250 ms boyunca fade ile belirir, kapanırken tersi olur.

```tsx
const ok = await AlertDialog.show({
  title: 'Share report',
  text: 'Send the report to your team?',
  presentation: 'sheet',
  sheetAnimation: 'slide-fade',
  dismissible: true,
  buttons: {
    cancelButton: { text: 'COMMON.CANCEL' },
    confirmButton: { text: 'COMMON.CONTINUE', variant: 'primary', closeOnPress: true },
  },
});
```

- **Her kapanış animasyonludur.** Butonlar, `closeOnPress`, `autoClose`, dışarı dokunma, Android back, `AlertDialog.hide(id)` ve `Modal.hideModal(id)` çıkış animasyonunu oynatır.
- **Promise ne zaman resolve olur.** Bir butona basılınca Promise, seçenek yokken olduğu gibi basıldığı anda resolve olur; sheet ardından animasyonla kapanır. Diğer tüm kapanışlar (`AlertDialog.hide`, `autoClose`, arka plana dokunma, geri, kaydırma, escape) kapanış değerini çıkış bitip dialog modal stack'inden ayrıldığında, yani kapanış başladıktan yaklaşık 250 ms sonra resolve eder. Kapanırken `Modal.hasModalById(id)` zaten `false`'tur, ama `modals` onu hâlâ listeler.
- **Swipe-to-close, `slideToClose` ile bir `Modal`'dan farklıdır.** `dismissible` bir sheet aşağı swipe edildiğinde önce kart dışarı kayar, sonra scrim 250 ms boyunca fade olur. `slideToClose` ile bir `Modal`'da scrim drag ile birlikte fade olur.
- **Reduce motion:** kart kaymaz; kart ve scrim yalnızca fade olur.
- **`presentation: 'dialog'` için yok sayılır.** Ortadaki dialog mevcut davranışını korur.
- **Yer değiştirmede değişiklik:** açık bir dialog'un `id`'siyle ve farklı bir `sheetAnimation` ile `show()` çağırmak, `dismissible` değişikliğinde olduğu gibi dialog'u gizleyip yeniden ekler. Ekranda kalan bir sheet, seçenek kaldırıldığında yeniden kayarak girmez; seçenek eklendiğinde ise slide-fade girişi baştan oynar.

## Çevrilmeyen buton metinleri {#translate}

Buton `text`'i varsayılan olarak bir çeviri key'idir. Metinleri çeviri araması yapmadan olduğu gibi göstermek için `translate: false` verin. Bu, her buton biçimi (object ve array) için geçerlidir ve `text` bu durumda her string'i kabul eder.

```tsx
const ok = await AlertDialog.show({
  title: 'Delete item',
  text: 'This cannot be undone.',
  translate: false,
  buttons: {
    cancelButton: { text: 'Keep it' },
    confirmButton: { text: 'Delete', variant: 'danger', closeOnPress: true },
  },
});
```

## Butonsuz {#no-buttons}

`buttons: null` butonsuz bir dialog gösterir. `dismissible`, `autoClose` ya da `AlertDialog.hide()` ile kapatın; Promise boolean ile (`false`) resolve olur.

```tsx
AlertDialog.show({
  title: 'Saved',
  buttons: null,
  autoClose: 1500,
});
```

## `onDismiss` {#on-dismiss}

`onDismiss`, dialog bir butona basılmadan kapanmaya başladığında bir kez çağrılır: dışarı dokunma, Android back, swipe, screen reader escape hareketi, `autoClose`, `AlertDialog.hide(id)` ve `AlertDialog.hide()` (`id` yoksa en üstteki bekleyen dialog'a uygulanır). Butona basıldıktan sonra, aynı `id` ile yapılan bir show dialog'u değiştirdiğinde ya da provider unmount olduğunda çağrılmaz. Promise sözleşmesi değişmez.

```tsx
await AlertDialog.show({
  title: 'Heads up',
  dismissible: true,
  onDismiss: () => track('alert_dismissed'),
  buttons: { confirmButton: { text: 'COMMON.OK', closeOnPress: true } },
});
```

## Sınırlamalar {#limitations}

- Aynı anda açılan dialog'lar üst üste biner; queue yoktur.
- Gösterildiği tick'te gizlenen bir dialog (`AlertDialog.hide()`, `Modal.hideModal()` ya da başka bir modal silme ile) hiç görünmez ve Promise'i kapalı değeriyle resolve olur. `id` verilmeden çağrılan `AlertDialog.hide()` çalıştığı anda en üstteki modal'ı kapatır; aynı tick'te iki çağrı iki modal kapatır.
- Açık bir dialog ile aynı `id` ile `show()` çağırmak onun yerini alır ve ilk Promise'i kapalı değeriyle resolve eder. Dialog en üstteki modal ise yeni çağrının `presentation` ve `dismissible` değerleri uygulanır; üstünde başka bir modal açıksa dialog yerini ve ilk çağrının değerlerini korur.

## Props {#props}

| Prop | Tip | Açıklama |
|------|------|-------------|
| `title` | `string` | Dialog başlığı |
| `text` | `string` | Dialog mesajı |
| `icon` | `IconProps` | Gösterilecek ikon |
| `buttons` | `AlertDialogButtonProps[]` \| `{ cancelButton?, confirmButton? }` \| `null` | Aksiyon butonları: array (sonuç basılan index) ya da object form (sonuç boolean). `null` buton göstermez (sonuç boolean). Bkz. [Butonsuz](#no-buttons) |
| `emptyState` | `EmptyStateProps` | Metnin üstünde çizilen empty state. `name` ya da `icon` verilmezse paketle gelen `rott-curious` görselini gösterir. Boyutu `width` ve `height`'tır (default 152; `height` verilmezse `width`'e düşer) |
| `id` | `number` | `hide(id)` ve yer değiştirme için dialog kimliği |
| `closeOnPress` | `boolean` | Yalnızca object form'un confirm butonu: basıldıktan sonra dialog kapanır (varsayılan `false`) |
| `dismissible` | `boolean` | Dışarı dokunma ve Android back dialog'u kapatır (varsayılan `false`) |
| `buttonLayout` | `'horizontal' \| 'vertical'` | Object form buton düzeni (varsayılan `'horizontal'`) |
| `presentation` | `'dialog' \| 'sheet'` | Ortada kart ya da alttan sheet (varsayılan `'dialog'`) |
| `sheetAnimation` | `'slide-fade'` | Yalnızca `presentation: 'sheet'` ile: kart yukarı kayarken scrim fade ile belirir, kapanırken tersi olur. `'dialog'` için yok sayılır. Bkz. [Sheet animasyonu](#sheet-animation) |
| `translate` | `boolean` | `false` buton metinlerini çeviri key'i olarak aramak yerine olduğu gibi gösterir (varsayılan `true`). Bkz. [Çevrilmeyen buton metinleri](#translate) |
| `onDismiss` | `() => void` | Dialog bir butona basılmadan kapanmaya başladığında bir kez çağrılır. Bkz. [onDismiss](#on-dismiss) |
| `content` | `ReactNode` | Metin ile butonlar arasındaki özel içerik |
| `autoClose` | `number` | Dialog'u bu kadar milisaniye sonra kapatır |

## Örnekler {#examples}

### Onay {#confirmation}

```tsx
const confirmDelete = () => {
  AlertDialog.show({
    title: 'Confirm Delete',
    text: 'Delete this item?',
    buttons: [
      { text: 'Cancel', variant: 'secondary' },
      { text: 'Delete', variant: 'danger', onPress: handleDelete },
    ],
  });
};
```

### Başarı Mesajı {#success-message}

```tsx
AlertDialog.show({
  title: 'Success',
  text: 'Your payment was processed successfully',
  icon: { name: 'check-circle', variant: 'success' },
  buttons: [{ text: 'OK', variant: 'primary' }],
});
```

### Hata Mesajı {#error-message}

```tsx
AlertDialog.show({
  title: 'Error',
  text: 'Something went wrong. Please try again.',
  icon: { name: 'warning-circle', variant: 'danger' },
  buttons: [{ text: 'Retry', variant: 'primary', onPress: retry }],
});
```
