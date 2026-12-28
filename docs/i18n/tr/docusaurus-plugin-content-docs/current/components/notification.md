---
sidebar_position: 5
title: Notification
description: "Notification, ekranın üstünde success, warning, danger ve info variant'larıyla React Native toast mesajları gösterir."
---

# Notification

Notification, ekranın üstünde ([iPhone Duo](/docs/guides/iphone-duo)'da açık ekranın bir yarısının üstünde ya da şeridin yanında) kısa toast mesajları gösterir. Kurulumunu `RottProvider`
yapar; render edildikten sonra static method'ları uygulamanın her yerinden çağırabilirsiniz,
bir component'in ilk mount effect'i dahil.

Toast pencerenin üstünden 30 point aşağıda başlar; status bar gerektirdiğinde daha aşağıda: iOS'ta
üst inset'te (Dynamic Island'lı bir telefonda 62 point), Android'de uygulama status bar'ın altına da
çiziyorsa (edge to edge) status bar'ın 8 point altında. iPhone Duo'da 30 point, toast'ların göründüğü alanın üstünden sayılır: telefon açık ve dikken bu alan alt yarıdır.

## Özellikler {#features}

- 🎨 Dört variant: success, warning, danger ve info
- ⏱️ Üç saniye sonra otomatik kapanma
- 👆 Dokunarak aksiyon: bir `onPress` callback'i verin
- 🧹 Kapatmak için yukarı, sola ya da sağa kaydırma
- 🖐️ Toast görünürken opsiyonel touch engelleme

## Temel Kullanım {#basic-usage}

```tsx
import { Notification } from '@tansuk/rott-ui';

Notification.success('Changes saved');
Notification.warning('Please verify your email');
Notification.danger('Something went wrong');
Notification.info('New update available');
```

:::note
`RottProvider` render edilmeden önce yapılan bir çağrı hiçbir şey yapmaz.
:::

Bu method'ları bir component render olurken değil, event handler'larda ve effect'lerde çağırın;
render sırasında React uyarı verir.

## Açıklama ve Aksiyon ile {#with-a-description-and-an-action}

```tsx
Notification.info('New message', 'You have a new message from John', () =>
  navigation.navigate('Inbox')
);
```

Kullanıcı toast'a dokunduğunda toast `onPress`'i çalıştırır, ardından kapanır.

## Toast Nasıl Davranır {#how-a-toast-behaves}

- 3 saniye sonra kapanır. Üzerinde parmak varken süre durur, sonra kaldığı yerden devam eder.
- Dokunmak `onPress`'i çalıştırır ve toast'u kapatır; `onPress` yoksa yalnız kapatır. Hızlı iki
  dokunuş `onPress`'i bir kez çalıştırır.
- Yukarı, sola ya da sağa kaydırmak `onPress`'i çalıştırmadan kapatır. Aşağı çekmek ya da erken
  bırakmak toast'u yerine döndürür.
- En çok üç toast açık olur; en yenisi en üsttedir. Dördüncüsü en eskisini kapatır.
- Sistemde reduced motion açıkken toast kaymadan, yalnız fade ile girer ve çıkar.

## Static Method'lar {#static-methods}

| Method | Parametreler | Açıklama |
|--------|------------|-------------|
| `success` | `(title: string, description?: string, onPress?: () => void)` | Başarı toast'u gösterir |
| `warning` | `(title: string, description?: string, onPress?: () => void)` | Uyarı toast'u gösterir |
| `danger` | `(title: string, description?: string, onPress?: () => void)` | Hata toast'u gösterir |
| `info` | `(title: string, description?: string, onPress?: () => void)` | Bilgi toast'u gösterir |
| `show` | `({ title, description?, variant, onPress? })` | Toast gösterir; `variant` `'success'`, `'warning'`, `'danger'`, `'info'` ya da paletinizdeki başka bir renk olur |
| `hide` | `(id: string)` | Tek bir toast'u gizler; yukarıdaki method'lar id'sini döndürür |
| `hideAll` | `()` | Görünen tüm toast'ları gizler |

`variant` olarak paletinizdeki başka bir renk verilirse `show` aynı kartı o renkte, `info` ikonuyla
gösterir; `description` ve `onPress` her zamanki gibi çalışır. Dört türden biri de paletteki bir renk
de olmayan bir `variant`, `info` gibi görünür.

## Görünürken Touch'ları Engelleme {#blocking-touches-while-visible}

Default olarak bir toast ekrandayken uygulama etkileşimli kalır. Son toast kapanana kadar
tüm uygulamanın touch'ları yok saymasını istiyorsanız — 0.10.0 öncesindeki davranış —
provider üzerinden opt-in yapın:

```tsx
<RottProvider blockTouchesWhileNotificationVisible>
  <App />
</RottProvider>
```

Engelleme açıkken toast'a dokunulamaz ya da kaydırılamaz ve `onPress` çalışmaz. Toast
kendi timer'ı ile ya da `Notification.hide` veya `Notification.hideAll` ile kapanır.

## Örnekler {#examples}

### Form Gönderiminden Sonra {#after-form-submit}

```tsx
const handleSubmit = async (values) => {
  try {
    await submitForm(values);
    Notification.success('Form submitted successfully');
    navigation.goBack();
  } catch (error) {
    Notification.danger('Failed to submit form');
  }
};
```

### Silme İşleminden Sonra {#after-delete}

```tsx
const handleDelete = async (id) => {
  try {
    await deleteItem(id);
    Notification.success('Item deleted');
  } catch (error) {
    Notification.danger('Failed to delete item');
  }
};
```

### Ağ Durumu {#network-status}

Rott UI'ın `@react-native-community/netinfo` paketine ihtiyacı yok. Bu örneği kullanmak için paketi
uygulamanıza kurun.

```tsx
import NetInfo from '@react-native-community/netinfo';

NetInfo.addEventListener(state => {
  if (!state.isConnected) {
    Notification.warning('No internet connection');
  } else {
    Notification.success('Connected to internet');
  }
});
```
