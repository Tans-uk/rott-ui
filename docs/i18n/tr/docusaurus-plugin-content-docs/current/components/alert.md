---
sidebar_position: 2
title: Alert
description: "Alert, kısa mesajlar için React Native banner'ıdır; isteğe bağlı başlık, aksiyon, kapatma butonu ve otomatik kapanma sunar."
---

# Alert

`Alert`, kısa mesajlar için bir banner'dır. Temel halinde mesaj ve isteğe bağlı ikonlar içeren renkli bir çubuktur. Başlık, aksiyon butonu, kapatma butonu, otomatik kapanma ya da soft appearance ile tam bir bildirim banner'ına dönüşür.

## Özellikler {#features}

- Theme tone ile renklenen solid veya soft appearance
- Mesajın üstünde isteğe bağlı kalın başlık
- Mesajın altında isteğe bağlı aksiyon butonu
- Parent'ın yönettiği kapatma butonu ve süreli otomatik kapanma
- İstek üzerine screen reader duyurusu
- Sol ve sağ ikonlar

## Import {#import}

```tsx
import { Alert } from '@tansuk/rott-ui';
```

## Temel Kullanım {#basic-usage}

[Yeni layout'a geçiş](#new-layout) bölümündeki prop'ların hiçbiri verilmezse `Alert` eskisi gibi render edilir: arka planı variant rengi, köşeleri köşeli, metin ve ikonları üzerinde okunaklı renkte (çoğu variant'ta beyaz, `secondary` ve `warning`'de koyu) bir çubuk. Metinde ya da ikonda verdiğiniz `variant` veya `color` kazanır.

```tsx
<Alert size="full" text="This is an alert message" variant="info" />
```

`variant` bir theme renk adıdır (ya da literal bir renk). Verilmezse `primary` rengi kullanılır. `size` type'ta zorunludur ve container'a genişlik preset'i olarak iletilir; `'full'` parent'ı doldurur.

```tsx
<Alert size="full" text="Success message" variant="success" />
<Alert size="full" text="Warning message" variant="warning" />
<Alert size="full" text="Error message" variant="danger" />
```

## İkonlarla {#with-icons}

İkon adları theme `icons` map'inin key'leridir.

```tsx
<Alert
  size="full"
  text="Please verify your email address"
  variant="warning"
  leftIcon={{ name: 'warning-circle' }}
/>

<Alert
  size="full"
  text="Failed to load data. Please try again."
  variant="danger"
  leftIcon={{ name: 'warning-error' }}
/>
```

## Yeni layout'a geçiş {#new-layout}

Boş olmayan bir `title`, `action`, `onClose`, 0'dan büyük bir `autoDismissMs`, `appearance` veya `announce={true}` prop'larından herhangi biri verilirse banner yeni layout'a geçer: başlık, aksiyon ve kapatma butonu, 12 pt dikey padding ve parçalar arası 12 pt boşluk. `appearance` de verilene kadar renkler eskisi gibi kalır (`variant` rengi ve okunaklı metin); `appearance` tone tabanlı renklere ve varsayılan 12 köşe yarıçapına geçirir. Tek başına `tone` layout'u değiştirmez ve yalnız `appearance` ile birlikte etkilidir. Falsy değerler layout'u değiştirmez: `title=""`, `announce={false}` ve `autoDismissMs={0}` (ya da sonlu ve 0'dan büyük olmayan herhangi bir değer) eski layout'u korur. Bunların hiçbirini vermeyen Alert'ler değişmez.

## Appearance ve tone {#appearance-and-tone}

`appearance`, **soft** (açık tone arka planı, koyu tone metni) ve **solid** (güçlü tone arka planı, kontrast metin) banner arasında seçim yapar. Renkler bir [theme tone](/docs/theming/rott-config#tones)'dan gelir.

Tone, verilmişse `tone`; yoksa bir tone adı olan `variant` (`neutral`, `primary`, `success`, `warning`, `danger`, `info` ya da `rott.config`'inizdeki bir tone); o da yoksa `neutral`'dır.

```tsx
<Alert size="full" appearance="soft" tone="success" text="Your changes have been saved" />
<Alert size="full" appearance="soft" tone="warning" text="Please verify your email address" />
<Alert size="full" appearance="solid" tone="danger" title="Payment failed" text="Your card was declined." />
```

`appearance` ile köşe yarıçapı varsayılan 12'dir, olmadan 0'dır. İkisini de `borderRadius` ile değiştirebilirsiniz.

## Başlık ve aksiyon {#title-and-action}

```tsx
<Alert
  size="full"
  appearance="soft"
  tone="info"
  leftIcon={{ name: 'information-circle' }}
  title="Update available"
  text="A new version is ready to install."
  action={{ text: 'Update now', onPress: startUpdate }}
/>
```

Aksiyon, mesajın altında 44 pt dokunma alanına sahip bir butondur. testID'si default `alert-action`'dır; `action.testID` ile değiştirilir. Basılması `onClose`'u **çağırmaz**.

## Kapatma butonu ve kapanma {#dismissal}

`Alert` kendini asla kaldırmaz. `onClose` verilince bir kapatma butonu çizer (`remove-big` ikonu, testID `alert-close`) ve ne yapılacağına parent karar verir; genellikle banner'ı render etmeyi bırakır:

```tsx
const [visible, setVisible] = useState(true);

{visible && (
  <Alert
    size="full"
    appearance="soft"
    tone="success"
    text="Profile saved"
    onClose={() => setVisible(false)}
    autoDismissMs={4000}
  />
)}
```

- Kapatma butonunun accessibility label'ı çevrilmiş "Close" / "Kapat"'tır. Değiştirmek için `closeAccessibilityLabel` verin.
- `onClose` verilince `rightIcon` **çizilmez**, çünkü yerini kapatma butonu alır. Development'ta bir kez uyarı loglanır.
- Çıkış animasyonu, Alert elementinin kendisi unmount edildiğinde oynar. Alert'i doğrudan ve koşullu render edin (`{visible && <Alert ... />}`); onunla birlikte kaldırılan bir wrapper'ın içine koymayın.
- Yalnız `onClose` olan banner'lar animasyonlanır: 200 ms fade ve kayarak giriş, parent kaldırınca 200 ms fade out. OS'un "reduce motion" ayarı dikkate alınır.

### Otomatik kapanma {#auto-dismiss}

`autoDismissMs`, o kadar milisaniye sonra `onClose`'u çağırır.

- Zamanlayıcı yalnızca 0'dan büyük, sonlu bir `autoDismissMs` ile çalışır; başka değerleri zamanlayıcı yok sayar.
- `onClose` gerektirir. Yoksa hiçbir şey olmaz ve development'ta uyarı loglanır.
- **Screen reader açıkken beklemeye geçer.** Süreli bir banner kullanıcı okuyamadan kaybolurdu. VoiceOver ya da TalkBack aktifken, ayrıca uygulama bunun açık olup olmadığını öğrenmeden önce, zamanlayıcı başlamaz. Screen reader kapatılırsa tam süre sıfırdan yeniden başlar. Kontrol `AccessibilityInfo.isScreenReaderEnabled` ile yapılır ve yalnızca otomatik kapanabilen banner'lar için çalışır (geçerli bir `autoDismissMs` ve `onClose`). Kontrol hiç sonuçlanmazsa zamanlayıcı bilerek başlamaz; böylece banner screen reader açıkken asla kapatılmaz. `isScreenReaderEnabled`'ı stub'layan bir test kurulumu resolve olan bir promise döndürmelidir.

## Duyuru {#announce}

Banner göründüğünde sesli okunması için `announce` verin. "başlık. mesaj" metni, iOS ve Android'de `AccessibilityInfo.announceForAccessibility` ile mount'ta bir kez duyurulur. Sonraki metin değişiklikleri duyurulmaz. `announce` olmadan açık bir duyuru yapılmaz (banner yine de `alert` rolüne sahiptir).

## Dış layout prop'ları {#layout-props}

`Alert` ayrıca `marginTop`, `marginBottom`, `marginLeft`, `marginRight`, `marginVertical`, `marginHorizontal`, `flex` ve `position` dış layout prop'larını kabul eder. Bunlar banner'ın kendisine uygulanır; hem eski hem yeni layout'ta geçerlidir.

```tsx
<Alert size="full" text="Kaydedildi" variant="success" marginBottom={16} />
```

## Props {#props}

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `text` | `string \| LabelProps` | - | Mesaj. `LabelProps` nesnesi mesaj `Label`'ına iletilir. |
| `variant` | `Variant` | `primary` rengi | Legacy çubuğun theme rengi. Tone adıysa ve `tone` yoksa tone olarak da kullanılır. |
| `size` | `Size` | zorunlu | Container'a iletilen genişlik preset'i; `'full'` parent'ı doldurur. |
| `leftIcon` | `IconProps` | - | Metnin önündeki ikon. |
| `rightIcon` | `IconProps` | - | Metnin sonundaki ikon. `onClose` verilince çizilmez. |
| `title` | `string` | - | Mesajın üstünde kalın satır. |
| `action` | `{ text, onPress, testID? }` | - | Mesajın altında buton. testID default `alert-action`. |
| `onClose` | `() => void` | - | Kapatma butonunu (`alert-close`) gösterir ve animasyonları açar. |
| `autoDismissMs` | `number` | - | Bu süre sonra `onClose`'u çağırır. Screen reader açıkken bekler. |
| `appearance` | `'solid' \| 'soft'` | - | Tone tabanlı renkler. Yarıçap 12 olur. |
| `tone` | `TThemeTone` | `variant` bir tone adıysa o, değilse `'neutral'` | `appearance` ile kullanılan tone. |
| `announce` | `boolean` | `false` | Banner'ı screen reader'lara duyurur. |
| `closeAccessibilityLabel` | `string` | "Close" / "Kapat" | Kapatma butonunun accessibility label'ı. |
| `borderRadius` | `number` | `appearance` ile `12`, olmadan `0` | Köşe yarıçapı. |
| `testID` | `string` | `'alert-test-id'` | Root testID. |
