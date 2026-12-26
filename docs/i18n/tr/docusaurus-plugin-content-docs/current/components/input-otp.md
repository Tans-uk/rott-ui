---
title: OTP Input
description: "OTP Input, her karaktere bir hücre ayıran React Native doğrulama kodu input'udur; SMS autofill, paste ve maskeli mod sunar."
---

# OTP Input

Her karakter için bir hücre gösteren doğrulama kodu input'u. Hücrelerin altında tek bir gizli text field
bulunur; bu yüzden SMS autofill, paste ve sistem klavyesi diğer input'lardaki gibi çalışır.
Satırın herhangi bir yerine dokunmak field'a focus verir ve klavyeyi açar; input `disabled` ya da
`editable={false}` ise açmaz.

## Özellikler {#features}

- Her karakter için bir hücre, varsayılan olarak 6 hücre
- Varsayılan olarak yalnızca rakam, istenirse harf ve rakam
- Karakter yerine ● gösteren maskeli mod
- SMS autofill (iOS `oneTimeCode`, Android `sms-otp`)
- Son hücre dolunca çalışan `onComplete` callback'i
- İsteğe bağlı mesajlı hata durumu
- Light ve dark theme

## Temel Kullanım {#basic-usage}

```tsx
import {Input} from '@tansuk/rott-ui'

<Input
  name='otp'
  type='otp'
  label='Verification code'
  onComplete={(code) => verify(code)}
/>
```

`value` vermediğiniz sürece input uncontrolled çalışır. Kontrol etmek için `value` ile `onChangeText`'i birlikte
kullanın:

```tsx
const [code, setCode] = useState('')

<Input name='otp' type='otp' value={code} onChangeText={setCode} onComplete={verify} />
```

`onComplete`, kullanıcı girdisi (yazma, paste veya autofill) öncekinden farklı tam bir kod her ürettiğinde çalışır.
Parent'ın tam bir `value` set etmesi durumunda çalışmaz.
Parent bir değişikliği yok sayıp `value`'yu olduğu gibi bırakırsa, sonraki her tam girdi yeni bir tamamlanma
sayılır ve `onComplete` tekrar çalışır.

Yarım yazılmış bir kodun üzerine paste veya autofill ile kod gelirse, gelen kod öncekinin yerini alır:
input, eklenen metnin ilk `length` karakterini tutar. Bu, yapıştırılan metin bir seçimin veya tamamlanmış bir
kodun yerine geçtiğinde de geçerlidir; tamamlanmış kodun yerine geçen farklı bir tam kod `onComplete` çalıştırır.

## Harf ve rakam {#letters-and-digits}

```tsx
<Input name='otp' type='otp' length={8} characters='alphanumeric' />
```

`characters='alphanumeric'` ile alan `A-Z`, `a-z` ve `0-9` kabul eder. Harfler büyük harfe çevrilir, diğer tüm
karakterler atılır; böylece boşluk veya tire içeren yapıştırılmış bir kod da sığar.

## Maskeli {#masked}

```tsx
<Input name='otp' type='otp' secureTextEntry />
```

Hücreler girilen her karakter için ● gösterir. Görebilen kullanıcılar için gizli field'ın kendisi secure
değildir, bu yüzden sistem kodu yine autofill edebilir. Screen reader (VoiceOver veya TalkBack) çalışırken gizli
field de `secureTextEntry` olur; böylece yazma geri bildirimi rakamları sesli okumaz.

## Boyutlandırma {#sizing}

```tsx
<Input name='otp' type='otp' cellWidth={48} cellHeight={56} cellGap={12} cellAlign='start' />
```

`cellWidth` verilmezse hücreler satırı doldurmak için uzar, ancak 44'ten dar olmaz. Varsayılan olarak yükseklik
52, aralık 8'dir; bu yüzden 6 hücreli bir satır en az 304px genişlik ister. Daha dar bir container'da satır taşar.
Alan dar olduğunda `cellWidth` ve `cellGap` değerlerini küçültün ya da daha az hücre kullanın.

`cellAlign` (`'start'`, `'center'` veya `'end'`) hücreler satırı doldurmadığında satırın konumunu belirler.

## Hatalar {#errors}

```tsx
const [error, setError] = useState<string>()

<Input
  name='otp'
  type='otp'
  errorMessage={error}
  onChangeText={() => setError(undefined)}
  onComplete={async (code) => {
    if (!(await verify(code))) setError('Wrong code')
  }}
/>
```

- `errorMessage` mesajı hücrelerin altında hemen gösterir ve hücreleri hata renginde boyar. Diğer input
  type'larından farklı olarak `touched` veya `onBlur` gerektirmez.
- `hasError` yalnızca hücreleri boyar. Mesaj başka bir yerde gösteriliyorsa kullanın.
- İkisi de kendiliğinden temizlenmez. Caller tarafından sıfırlayın, örneğin kullanıcı kodu düzenlediğinde.

## Timer ile tekrar gönderme {#resend-with-a-timer}

```tsx
import {useEffect} from 'react'
import {Button, Input, Label, useTimer} from '@tansuk/rott-ui'

function VerifyScreen() {
  const {time, restart, start, finished} = useTimer(60)

  useEffect(() => {
    start()
  }, [])

  return (
    <>
      <Input name='otp' type='otp' onComplete={verify} />

      {finished ? (
        <Button
          variant='primary-outline'
          onPress={() => {
            resendCode()
            restart()
          }}>
          Resend code
        </Button>
      ) : (
        <Label>{`Resend code in ${time}s`}</Label>
      )}
    </>
  )
}
```

Kalan süreyi `Label` yerine [Timer](/docs/components/timer) component'i ile de gösterebilirsiniz.

## Autofill {#autofill}

Gizli field iOS'ta `textContentType='oneTimeCode'`, Android'de `autoComplete='sms-otp'` ayarlar; böylece klavye gelen
SMS'teki kodu önerir. Caret her zaman kodun sonunda kalır ve düzenleme sondan siler.

## Yerelleştirme {#localization}

Accessibility label ve ilerleme metni, `IntlProvider` mesajlarınız aşağıdaki iki key'i içeriyorsa uygulamanızın
çevirilerini kullanır; içermiyorsa eksik çeviri logu yazmadan İngilizce metne döner. Yerelleştirmek için bunları
kendi mesajlarınıza ekleyin:

```json
{
  "INPUT.OTP_LABEL": "Verification code",
  "INPUT.OTP_PROGRESS": "{entered} of {length} entered"
}
```

Türkçe değerler:

```json
{
  "INPUT.OTP_LABEL": "Doğrulama kodu",
  "INPUT.OTP_PROGRESS": "{length} haneden {entered} hane girildi"
}
```

## Props {#props}

`OtpInput` ayrıca `name`, `theme`, `disabled`, `editable` ve `placeholderTextColor` gibi input prop'larını da
kabul eder. Label, `errorMessage` metni, `renderSeparator` ve margin prop'larını `type='otp'` ile `Input`
çizer; tek başına kullanılan `OtpInput` `label`'ı yalnızca accessibility label olarak, `errorMessage`'ı ise yalnızca
hata durumunu boyamak için kullanır. `size`, `border`, `touched`, `leftIcon`, `rightIcon`, `maxLength` ve
`isLoading` bu type'ta etkisizdir; hücreleri `cellWidth`, `cellHeight`, `cellGap` ve `cellRadius` ile boyutlandır.
Accessibility label ve ilerleme metni yerelleştirilir, bkz. [Yerelleştirme](#localization).

| Prop             | Type                            | Default               | Açıklama                                                                 |
| ---------------- | ------------------------------- | --------------------- | ------------------------------------------------------------------------ |
| `name`           | `string`                        | **Zorunlu**           | Field adı                                                                |
| `length`         | `number`                        | `6`                   | Hücre sayısı (aşağı yuvarlanır, en az 1)                                 |
| `characters`     | `'numeric' \| 'alphanumeric'`   | `'numeric'`           | Kabul edilen karakterler                                                 |
| `value`          | `string`                        | -                     | Controlled değer                                                         |
| `defaultValue`   | `string`                        | -                     | Uncontrolled başlangıç değeri (temizlenir, `onComplete` çağrılmaz)       |
| `placeholderTextColor` | `string`                  | grey-500              | Boş hücrelerdeki placeholder karakterinin rengi                          |
| `onChangeText`   | `(text: string) => void`        | -                     | Her değişimde temizlenmiş değerle çağrılır                               |
| `onComplete`     | `(value: string) => void`       | -                     | Kullanıcı girdisi tüm hücreleri doldurduğunda çağrılır                   |
| `blurOnComplete` | `boolean`                       | `false`               | Kod tamamlanınca field'ı blur eder                                       |
| `secureTextEntry`| `boolean`                       | -                     | Karakter yerine ● gösterir; screen reader için field'ı da secure yapar   |
| `placeholder`    | `string`                        | -                     | Boş her hücrede ilk karakter gösterilir                                  |
| `hasError`       | `boolean`                       | `false`               | Hücreleri hata durumunda boyar                                           |
| `errorMessage`   | `string`                        | -                     | Hücrelerin altındaki mesaj; hata durumunu da boyar                       |
| `disabled`       | `boolean`                       | -                     | Field'ı devre dışı bırakır ve soluklaştırır                              |
| `cellWidth`      | `number`                        | stretch (min 44)      | Hücre genişliği (px)                                                     |
| `cellHeight`     | `number`                        | `52`                  | Hücre yüksekliği (px)                                                    |
| `cellGap`        | `number`                        | `8`                   | Hücreler arası boşluk (px)                                               |
| `cellRadius`     | `number`                        | `8`                   | Hücre köşe yarıçapı (px)                                                 |
| `cellAlign`      | `'start' \| 'center' \| 'end'`  | `'center'`            | Satırın yatay hizası                                                     |
| `cellVariant`    | `Variant`                       | `'neutral-alpha-200'` | Boştaki hücrenin kenarlığı                                               |
| `focusedVariant` | `Variant`                       | `'primary'`           | Odaktaki hücrenin kenarlığı                                              |
| `errorVariant`   | `Variant`                       | `'danger'`            | Hata durumundaki hücrelerin kenarlığı                                    |
| `theme`          | `'light' \| 'dark'`             | `'light'`             | Hücre arka planı ve metin renkleri                                       |
| `renderSeparator`| `boolean`                       | `false`               | Yalnızca `Input`: ayırıcı çizgiyi gösterir (bu type'ta varsayılan kapalı) |

## İlgili Sayfalar {#related}

- **[PIN Input](/docs/components/input-pin)**
- **[Timer](/docs/components/timer)**
