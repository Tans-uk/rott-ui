---
sidebar_position: 6
title: Result
description: "ResultScreen, işlem sonucunu görsel, başlık, açıklama ve aksiyon butonlarıyla gösteren tam ekran React Native component'i."
---

# Result

`ResultScreen`, bir işlemin sonucunu görsel, başlık, açıklama ve aksiyon butonlarıyla gösteren tam bir ekrandır.

## Özellikler {#features}

- ✅ Paketle gelen bir görsel ya da kendi görseliniz
- 📝 Başlık ve açıklama
- 🔘 Aksiyon butonları
- 🧭 Navigation ekranı olarak çalışır

## Temel Kullanım {#basic-usage}

```tsx
import { ResultScreen } from '@tansuk/rott-ui';

<ResultScreen
  route={{
    params: {
      state: 'rott-happy',
      header: 'Payment',
      title: 'Success',
      description: 'Your payment was processed successfully',
      actions: [
        {
          title: 'Done',
          variant: 'primary',
          action: () => navigation.navigate('Home'),
        },
      ],
    },
  }}
/>
```

`ResultScreen` her şeyi `route.params` içinden okur; başka prop almaz.

## Navigation Ekranı Olarak {#as-a-navigation-screen}

Navigator'ınıza kaydedin, ardından içeriği route param'ları olarak verin:

```tsx
import { ResultScreen } from '@tansuk/rott-ui';
import { createStackNavigator } from '@react-navigation/stack';

const Stack = createStackNavigator();

function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Result" component={ResultScreen} />
    </Stack.Navigator>
  );
}
```

```tsx
import type { ResultScreenParamModel } from '@tansuk/rott-ui';

const params: ResultScreenParamModel = {
  state: 'rott-happy',
  title: 'Payment Successful',
  description: 'Your order has been confirmed',
  actions: [
    { title: 'View Order', variant: 'primary', action: viewOrder },
    { title: 'Continue Shopping', variant: 'secondary-outline', action: continueShopping },
  ],
};

navigation.navigate('Result', params);
```

`actions` fonksiyon taşır; React Navigation bunları development'ta non-serializable param olarak bildirir. Bunu önlemek için `ResultScreen`'i kendi ekranınızdan render edin ve `route`'u [Temel Kullanım](#basic-usage) bölümündeki gibi orada oluşturun.

## State'ler {#states}

`state`, gösterilecek görselin adıdır. Paketle gelen dört [görselden](/docs/components/image#bundled-images) birini ya da [`rott.config`](/docs/theming/rott-config#asset-auto-discovery) ile eklediğiniz kendi görselinizi kullanın:

```tsx
<ResultScreen route={{ params: { state: 'rott-happy', title: 'Success', description: 'Operation completed' } }} />
<ResultScreen route={{ params: { state: 'rott-sad', title: 'Error', description: 'Something went wrong' } }} />
<ResultScreen route={{ params: { state: 'rott-curious', title: 'Warning', description: 'Please review' } }} />
<ResultScreen route={{ params: { state: 'rott-asleep', title: 'Nothing yet', description: 'Check back later' } }} />
```

Paketle gelen görseller [boş `rott.config`](/docs/theming/rott-config#empty-config) ile kayıtlı değildir; `Image` bu durumda development'ta uyarı loglar ve ekran resim göstermez.

## Props {#props}

| Prop | Tip | Açıklama |
|------|------|-------------|
| `route` | `{ params: ResultScreenParamModel }` | **Zorunlu** - Navigation route'u; yalnızca `params` okunur |

### ResultScreenParamModel {#resultscreenparammodel}

| Param | Tip | Açıklama |
|------|------|-------------|
| `state` | `ImageTypes` | **Zorunlu** - Görsel adı, örneğin `'rott-happy'` |
| `header` | `string` | Header bar'daki başlık |
| `title` | `string` | Sonuç başlığı |
| `description` | `string` | Sonuç açıklaması |
| `actions` | `ResultActionModel[]` | Altta alt alta dizilen aksiyon butonları |

### ResultActionModel {#resultactionmodel}

| Prop | Tip | Açıklama |
|------|------|-------------|
| `title` | `string` | **Zorunlu** - Buton metni |
| `action` | `() => void` | **Zorunlu** - Butona basıldığında çağrılır |
| `variant` | `Variant` | Buton variant'ı. Varsayılan `'primary'` |
| `name` | `string` | Tip kabul eder; `ResultScreen` bunu okumaz |
| `testID` | `string` | Butonun test tanımlayıcısı |

## Örnekler {#examples}

### Ödeme Başarılı {#payment-success}

```tsx
<ResultScreen
  route={{
    params: {
      state: 'rott-happy',
      title: 'Payment Successful',
      description: 'Your payment of $99.99 has been processed',
      actions: [
        {
          title: 'View Receipt',
          variant: 'primary',
          action: () => navigation.navigate('Receipt'),
        },
        {
          title: 'Back to Home',
          variant: 'secondary-outline',
          action: () => navigation.navigate('Home'),
        },
      ],
    },
  }}
/>
```

### Hata Ekranı {#error-screen}

```tsx
<ResultScreen
  route={{
    params: {
      state: 'rott-sad',
      title: 'Payment Failed',
      description: "We couldn't process your payment. Please try again.",
      actions: [
        {
          title: 'Retry',
          variant: 'primary',
          action: retryPayment,
        },
        {
          title: 'Cancel',
          variant: 'secondary-outline',
          action: () => navigation.goBack(),
        },
      ],
    },
  }}
/>
```

### Doğrulama Bekleniyor {#verification-pending}

```tsx
<ResultScreen
  route={{
    params: {
      state: 'rott-curious',
      title: 'Verification Pending',
      description: 'Please check your email to verify your account',
      actions: [
        {
          title: 'Resend Email',
          variant: 'primary',
          action: resendVerification,
        },
        {
          title: 'Change Email',
          variant: 'secondary-outline',
          action: changeEmail,
        },
      ],
    },
  }}
/>
```
