---
sidebar_position: 1
title: Button
description: Variant, boyut, ikon ve yükleme state'leri destekleyen etkileşimli buton component'i
---

# Button

Button component'i; birden çok variant'ı, boyutu, ikonu, görseli ve yükleme state'lerini destekleyen, çok yönlü ve etkileşimli bir öğedir.

## Özellikler {#features}

- 🎨 Birden çok renk variant'ı
- 📏 Esnek boyutlandırma
- 🖼️ Sol/sağ ikonlar ve görseller
- ⏳ Yükleme state'leri
- 🔘 Yuvarlak buton variant'ı
- 🎯 Outline variant'lar
- ♿ Erişilebilirlik desteği

## Temel Kullanım {#basic-usage}

```tsx
import { Button } from '@tansuk/rott-ui';

<Button variant="primary" onPress={() => console.log('Pressed!')}>
  Click Me
</Button>
```

## Variant'lar {#variants}

```tsx
<Button variant="primary">Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="danger">Danger</Button>
<Button variant="success">Success</Button>
<Button variant="primary-outline">Primary Outline</Button>
```

### Özel Border'lar {#custom-borders}

`borderWidth` ve `borderColor` yalnızca `*-outline` variant'larında değil, tüm variant'larda dikkate alınır.
Açıkça verilen değerler her zaman önceliklidir; ikisini de vermediğinizde fallback olarak `*-outline` border'ı kullanılır.
`borderColor` ve `backgroundColor`, theme'inizdeki bir renk adını (örneğin
`borderColor="oauth-google-border"`) ya da literal bir rengi kabul eder.

Bu, dolgu rengi bir marka kılavuzuyla sabitlenmiş kontroller için önemlidir: bu durumda kontrolü sayfadan
ayıran tek şey border'dır ve WCAG 2.1 SC 1.4.11 bu sınırda en az 3:1 kontrast ister.

```tsx
<Button backgroundColor="#FFFFFF" color="#1F1F1F" borderWidth={1} borderColor="#747775">
  Sign in with Google
</Button>
```

### Label, İkon ve Spinner Rengi {#label-icon-and-spinner-colour}

Label, ikonlar ve yükleme spinner'ı tek bir rengi paylaşır; böylece her variant'ta okunaklı kalırlar:

- `secondary`, `warning` ve `white` üzerinde renk `grey-900`, diğer solid variant'larda `white` olur. `*-outline` variant'larında variant rengidir.
- Outline olmayan bir variant'ta, solid built-in bir `backgroundColor` (`primary`, `secondary`, `danger`, `success`, `warning`, `info`, `mint` veya `white`) o arka plan için rengi belirler; yani `<Button backgroundColor="secondary">` koyu içerik alır.
- Açıkça verilen `color` ya da ikon üzerindeki `variant` her zaman kazanır.

## Boyutlar {#sizes}

```tsx
<Button size="xs">Extra Small</Button>
<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>
<Button size="xl">Extra Large</Button>
<Button size="xxl">Extra Extra Large</Button>
<Button size="full">Full Width</Button>
```

| Boyut | Genişlik | Yükseklik |
|------|-------|--------|
| `xs` | 85.5 | 36 |
| `sm` | 114 | 40 |
| `md` | 171 | 48 |
| `lg` | 228 | 56 |
| `xl` | Parent'ın %85'i | 64 |
| `xxl` | Parent'ın %92.5'i | 72 |
| `full` | Parent'ın %100'ü | 56 |

`xs`'ten `lg`'ye kadar olan boyutlar sabit genişliklerdir; 390pt'lik bir referans cihaza göre tanımlanır ve
gerçek ekran genişliğine göre ölçeklenir (iPhone Duo'da, açıkken de, 390pt genişliğinde bir iPhone'daki gibi). `xl`, `xxl` ve `full` ise **parent container'a görelidir**; bu yüzden
padding'li bir kartın içindeki `size="full"` buton, kartın dışına taşmak yerine kartın content box'ını doldurur.

`size`, genişlik ve yüksekliği birbirinden bağımsız seçebilmeniz için bir object de kabul eder:

```tsx
<Button size={{ width: 'md', height: 'lg' }}>Medium wide, large tall</Button>
```

`width` ve `height`'in her biri yukarıdaki tablodan bir boyut (`xl` ve `xxl` dahil) ya da sabit boyutlar
gibi ölçeklenen bir point sayısı alır: `size={{ width: 'xl', height: 48 }}`.

`size` verilmediğinde buton default olarak `{ height: 'lg' }` kullanır: tam genişlik, 56 yükseklik.
Yüksekliğini içeriğinden alan bir parent'ta (örneğin `Content`, `Item` ya da bir kart) da 56
yüksekliğindedir; sabit yükseklikli bir parent'ı ise doldurur. `size="full"` ya da `flex={0}` ile
orada da 56 kalır. Kendiniz verdiğiniz bir `flex={1}`, yüksekliğini içeriğinden alan bir parent'ta
butonu yüksekliksiz bırakır. Yalnız içeriği kadar geniş bir parent'ta (örneğin `alignItemsCenter`
altında) default buton yine eldeki bütün yüksekliği alır; `flex={0}` bunu çözer.

Sistem yazı boyutu büyütüldüğünde label'ı olan bir butonun yüksekliği bir minimumdur: buton label'ı
ile birlikte büyür ve hiçbir zaman bir `minHeight` prop'unun altına inmez. `circle` bir buton,
label'ı olmayan bir buton, `maxHeight` prop'u ya da yüzde bir `minHeight` verilen bir buton ve
`style`'ı `height`, `minHeight` ya da `maxHeight` veren bir buton kendi yüksekliğini korur.
Yüksekliğini içeriğinden alan bir parent'taki default buton büyümez; `flex={0}` büyümesini sağlar.
Label değişmez: tek satırda kalır ve butondan geniş bir label "..." ile biter. Bir `loadingText` tek
satıra tutulmaz: alt satıra geçer; büyüyen bir buton onunla birlikte büyür, yüksekliğini koruyan bir
butonda ise sığmayan satırlar kesilir. Varsayılan yazı boyutunda her buton tam olarak tablodaki
gibidir.

## İkonlarla {#with-icons}

```tsx
<Button 
  variant="primary"
  leftIcon={{ name: 'plus', width: 20, height: 20 }}
>
  Add Item
</Button>

<Button 
  variant="primary"
  rightIcon={{ name: 'arrow-right', width: 20, height: 20 }}
>
  Continue
</Button>
```

## Yükleme State'leri {#loading-states}

```tsx
<Button
  variant="primary"
  isLoading={true}
  loadingText="Processing..."
  onPress={handleSubmit}
>
  Submit
</Button>
```

`isLoading` true olduğu sürece buton label'ı yerine bir spinner gösterir ve basmaları
yok sayar; böylece yavaş bir request iki kez gönderilemez.

## Erişilebilirlik {#accessibility}

Ekran okuyucu butonu buton olarak, metniyle adlandırarak okur. `disabled` verildiğinde accessibility
state'i `disabled`, `isLoading` true olduğu sürece `busy` bildirir (basmalar yok sayıldığı için
`disabled` da). Kendi verdiğiniz `accessibilityRole`, `accessibilityLabel` ve `accessibilityState`
kazanır; verdiğiniz state butonun kendi state'iyle birleştirilir, `disabled` ise her zaman butonun
basılabilir olup olmadığını izler. `loadingText`'siz yüklenen bir buton, ad olarak label metnini
korur.

Yalnız ikon ya da görsel içeren bir butonun okunacak metni yoktur; ona `accessibilityLabel` verin:

```tsx
<Button circle leftIcon={{ name: 'remove' }} accessibilityLabel="Kaldır" onPress={handleRemove} />
```

Development'ta `text`'i, children'ı ve `accessibilityLabel`'ı olmayan bir buton `[rott-ui] Button:`
uyarısı yazar. Element children uyarmaz: ekran okuyucu onların metnini okur.

## Props {#props}

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `variant` | `Variant` | `'primary'` | Renk variant'ı |
| `size` | `Size \| { width?: Size \| number, height?: Size \| number }` | `{ height: 'lg' }` | Buton boyutu |
| `borderWidth` | `number` | `*-outline` için `2`, diğerlerinde yok | Border genişliği; tüm variant'larda dikkate alınır |
| `borderColor` | `string` | `*-outline` için variant rengi, diğerlerinde yok | Border rengi: theme renk adı ya da literal renk; tüm variant'larda dikkate alınır |
| `backgroundColor` | `string` | variant rengi | Dolgu rengi: theme renk adı ya da literal renk |
| `isLoading` | `boolean` | `false` | Spinner gösterir ve basmaları yok sayar |
| `loadingText` | `string` | - | Yükleme metni |
| `color` | `string` | yüzeyde okunaklı renk | Label, ikon ve spinner rengi: bir theme renk adı ya da literal renk |
| `fontFamily` | `FontFamily` | `fontWeight` verilmediyse `'bold'` | Label font [rolü](/docs/theming/typography#font-roles) ya da font adı |
| `disabled` | `boolean` | `false` | Devre dışı state'i |
| `circle` | `boolean` | `false` | Yuvarlak buton |
| `leftIcon` | `ButtonIconProps` | - | Sol ikon |
| `rightIcon` | `ButtonIconProps` | - | Sağ ikon |
| `leftImage` | `ButtonImageProps` | - | Sol görsel |
| `rightImage` | `ButtonImageProps` | - | Sağ görsel |
| `onPress` | `() => void` | - | Basma handler'ı |
| `accessibilityRole` | `AccessibilityRole` | `'button'` | Ekran okuyucunun okuduğu rol |
| `accessibilityLabel` | `string` | metin | Ekran okuyucunun okuduğu ad; butonda metin yoksa gerekir |
| `accessibilityState` | `AccessibilityState` | prop'lardan `disabled`, `busy` | Butonun kendi state'iyle birleştirilir |

## Örnekler {#examples}

### Giriş Butonu {#login-button}

```tsx
<Button
  size="full"
  variant="primary"
  fontSize="lg"
  leftIcon={{ name: 'user', width: 20, height: 20 }}
  onPress={handleLogin}
>
  Sign In
</Button>
```

### Onaylı Silme {#delete-with-confirmation}

```tsx
<Button
  variant="danger"
  leftIcon={{ name: 'remove', width: 20, height: 20 }}
  onPress={() => {
    AlertDialog.show({
      title: 'Confirm Delete',
      text: 'Are you sure?',
      buttons: [
        { text: 'Cancel', variant: 'secondary' },
        { text: 'Delete', variant: 'danger', onPress: handleDelete },
      ],
    });
  }}
>
  Delete
</Button>
```
