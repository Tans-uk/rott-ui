---
title: Date Input
description: "Date Input; platformun native tarih, saat ya da tarih-saat picker'ını açan, min/max tarih destekli React Native input'udur."
---

# Date Input

Platformun native UI'ını kullanan tarih ve tarih-saat picker'ı.

:::info Gerekli paket
Picker, Rott UI'ın bir peer dependency'si olan `@react-native-community/datetimepicker` paketinden gelir (8.0.0 veya üstü). Uygulamanıza kurun; bkz. [Kurulum](/docs/getting-started/installation#install-peer-dependencies).
:::

## Özellikler {#features}

- 📅 Tarih picker'ı
- ⏰ Saat picker'ı
- 🗓️ Tarih-saat picker'ı
- 🎨 Platforma özgü native UI
- 🌍 Locale desteği

## Temel Kullanım {#basic-usage}

```tsx
import {format} from 'date-fns'
import {Input} from '@tansuk/rott-ui'

const [date, setDate] = useState<Date>()

<Input
  name='birthdate'
  type='date'
  mode='date'
  value={date && format(date, 'yyyy-MM-dd')}
  onDateChange={setDate}
/>
```

Bu sayfadaki örnekler tarihleri `date-fns` paketinin `format` fonksiyonuyla biçimlendirir. Rott UI'ın
artık bu pakete ihtiyacı yok: onu uygulamanıza kurun ya da başka bir biçimlendirici kullanın. `value`,
`2026-01-05` gibi JavaScript'in parse edebileceği bir yerel tarih ister; `toISOString` ve
`toLocaleDateString` bunu her saat diliminde ve dilde vermez.

`value` bir string'dir, `onDateChange` ise size bir `Date` verir:

- Alan, `value`'yu verdiğiniz gibi gösterir; bu yüzden okunmasını istediğiniz biçimde formatlayın.
- Picker aynı string'i `new Date(value)` ile okur; JavaScript'in parse edebildiği bir tarih olmalıdır. `yyyy-MM-dd` değeri cihazın saat diliminde yorumlanır.
- `value` ile mount olan bir input, `onDateChange`'i bir kez çağırır; tarih önce `minimumDate` ve `maximumDate` arasına çekilir, `date` modunda da bir sonraki maddedeki gibi bildirilir. Bu yüzden bildirilen tarih `value`'dan farklı olabilir: saati olan bir `minimumDate`'in gününde `minimumDate`'in kendisidir.
- `date` modunda bir tarih bir takvim günüdür. `onDateChange`, seçilen günün uygulama saatine göre gece yarısını verir; o gece yarısı daha erken kalacaksa (saati olan bir minimumun kendi gününde) `minimumDate`'in kendisini verir. Picker her tarihi (değeri, açılış gününü, `minimumDate`'i, `maximumDate`'i) gününün öğle saatinde alır; bu yüzden telefon ile JavaScript motoru geçmiş bir tarihin saat dilimi farkında bir iki saat ayrıştığında gösterdiği gün kaymaz. `time` ve `datetime` modları saatleri değiştirmeden iletir.

## Tarih Modları {#date-modes}

### Yalnızca Tarih {#date-only}

```tsx
<Input
  name='birthdate'
  type='date'
  mode='date'
  label='Birth Date'
  value={date && format(date, 'yyyy-MM-dd')}
  onDateChange={setDate}
/>
```

### Yalnızca Saat {#time-only}

```tsx
<Input
  name='appointmentTime'
  type='date'
  mode='time'
  label='Appointment Time'
  value={time && format(time, "yyyy-MM-dd'T'HH:mm")}
  onDateChange={setTime}
/>
```

### Tarih ve Saat {#date-and-time}

```tsx
<Input
  name='appointment'
  type='date'
  mode='datetime'
  label='Appointment'
  value={datetime && format(datetime, "yyyy-MM-dd'T'HH:mm")}
  onDateChange={setDatetime}
/>
```

## Erişilebilirlik {#accessibility}

Alan, ekran okuyucular için bir butondur ve kendi metnini okur: gösterilen tarihi ya da
placeholder'ı. Input'un görünen `label`'ı, text input'larda olduğu gibi, ondan önce ayrı okunur; bu
yüzden alan bir kez daha onunla adlandırılmaz. Alanı kendiniz adlandırmak için `accessibilityLabel`
verin; gösterilen tarih o zaman değeridir. `disabled` bir alan disabled olarak okunur ve takvim
ikonu o zaman buton değildir. Takvim ikonu "Select Date" / "Tarih Seç" adını taşır (`rightIcon`'a
verilen `accessibilityLabel` onun yerine geçer), tarih sheet'inin geri butonu da "Back" / "Geri".

## Props {#props}

| Prop | Tip | Açıklama |
|------|------|-------------|
| `name` | `string` | **Zorunlu** - Input tanımlayıcısı |
| `type` | `'date'` | **Zorunlu** - 'date' olmalıdır |
| `mode` | `'date' \| 'time' \| 'datetime' \| 'modal-date' \| 'modal-time' \| 'modal-datetime'` | Picker modu. `modal-*` modları önce `data`'daki hızlı seçenekleri gösterir |
| `value` | `string` | Mevcut değer, verildiği gibi gösterilir |
| `data` | `DataModel[]` | `modal-*` modları için hızlı seçenekler (`{ label, value }`) |
| `onDateChange` | `(date: Date) => void` | Tarih değişikliği handler'ı |
| `minimumDate` | `Date` | Seçilebilecek en erken tarih. `onDateChange` hiçbir zaman daha erken bir an vermez |
| `maximumDate` | `Date` | Seçilebilecek en geç tarih. `onDateChange` hiçbir zaman daha geç bir an vermez |
| `date` | `Date` | Alan boşken picker'ın açıldığı gün. Kişi onaylayana kadar hiçbir şey doldurmaz; `value` ondan önce gelir, `minimumDate`/`maximumDate` dışındaki bir gün en yakın izinli güne çekilir. Verilmezse boş alan şimdiki zamanda açılır |
| `label` | `string \| InputLabelProps` | Input label'ı |
| `placeholder` | `string` | Değer yokken gösterilir. Default olarak aktif dilde "Lütfen bir tarih seçiniz" (İngilizcede "Select a date") |
| `modalId` | `number` | Input'un gösterip gizlediği picker modal'ının id'sini değiştirir. Bkz. [Picker modal id'si](#modal-id) |

## Platformlar {#platforms}

**iOS**'ta picker, Tamam butonlu (ve `allowClear` ile Temizle butonlu) bir sheet içindeki çarktır.

**Android**'de picker, etrafında sheet olmadan sistem dialog'udur:

- Tamam butonu alanı iOS'takiyle aynı biçimde doldurur. İptal, geri tuşu ve dışarıya dokunmak hiçbir şeyi değiştirmez.
- `allowClear` ve bir değer varken üçüncü butonu alanı temizler.
- `datetime` önce günü, sonra saati sorar; saati iptal etmek hiçbir şeyi değiştirmez.
- Butonlar kütüphanenin dilinde Tamam, İptal ve Temizle yazar. Değiştirmek için `positiveButton`, `negativeButton` ya da `neutralButton` (`{label, textColor}`) verin.
- `display` görünümü seçer: günler için `spinner` (default; çarklar, doğum tarihi gibi uzak bir yıla hızlı ulaşır) ya da `calendar`, saatler için `spinner` ya da `clock`. Bir görünüm yalnız uyduğu dialog'da kullanılır; uymadığı dialog `spinner` kullanır. `datetime`'da `calendar` güne, `clock` saate uygulanır. Bu seçenekler de dialog'a ulaşır: `is24Hour`, `minuteInterval`, `firstDayOfWeek`, `design`, `title`, `initialInputMode`, `fullscreen`, `onError`.
- Dialog, uygulamanın Android temasını izler, açık ya da koyu.
- Açıkken ikinci bir dokunuş başka dialog açmaz; alan unmount olduğunda ya da `disabled` olduğunda kapanır.
- Dialog açılamazsa (package bir seçeneği reddederse ya da uygulamanın activity'si yoksa) alan kullanılabilir kalır ve hata `onError`'ınıza, yoksa `console.error`'a gider.

`@react-native-community/datetimepicker` sürümleri (8.0.0 ya da sonrası): buton nesneleri her 8.x'te çalışır. `firstDayOfWeek` Android dialog'una 8.1.0'dan, `design: 'material'` ile `title`, `initialInputMode` ve `fullscreen` 8.3.0'dan itibaren ulaşır; önceki sürümlerde yok sayılırlar ve default dialog açılır. Bu seçeneklerin tiplerini Rott UI kendisi tanımlar, bu yüzden her 8.x ile type check'ten geçerler.

### Android'de test {#testing-on-android}

Android'de sheet yoktur; bu yüzden `date-input-modal`, `date-input-confirm-button`, `date-input-clear-button` ve picker'ın `date-input-test-id`'si element değildir. `date-input-value-container`'a dokunun, `DateTimePickerAndroid.open`'ı izleyin (spy) ve aldığı `onChange` ile cevap verin. Jest, React Native testlerini default olarak iOS gibi koşar; bu yüzden böyle bir testte `Platform.OS = 'android'` verin ve sonra geri alın:

```tsx
import {DateTimePickerAndroid} from '@react-native-community/datetimepicker'

const open = jest.spyOn(DateTimePickerAndroid, 'open').mockImplementation(() => {})
fireEvent.press(screen.getByTestId('date-input-value-container'))

const dialog = open.mock.calls[0][0]
act(() => dialog.onChange?.({type: 'set', nativeEvent: {timestamp: 0, utcOffset: 0}}, new Date(1990, 11, 17)))
```

`modal-*` modları iki platformda da kütüphanenin hızlı seçim listesini gösterir; "Tarih Seç" sonra platformun picker'ını açar.

## Picker modal id'si {#modal-id}

Picker, sabit id'li bir `Modal`'da gösterilir. `SelectInput`'taki gibi kendi id'nizi vermek için `modalId` kullanın. Platformun kullandığı picker modal'ının id'sini, show'da ve her hide'da değiştirir; varsayılan id'ler aynı kalır. Android'de yalnız `modal-*` modlarının listesi bir modal'dır; tarihin kendisi sistem dialog'udur.

Modal, bir modal'ı yalnızca daha küçük id'li modal'ların altına yerleştirir; bu yüzden daha büyük id'li bir sheet'in içinden açılan picker çizilmez. Sheet'inkinden büyük bir id verin.

```tsx
<Input
  name='birthdate'
  type='date'
  mode='date'
  modalId={FORM_MODAL_ID + 1}
  value={date && format(date, 'yyyy-MM-dd')}
  onDateChange={setDate}
/>
```

## Min/Max Tarih ile {#with-minmax-dates}

```tsx
const today = new Date()
const maxDate = new Date()
maxDate.setFullYear(maxDate.getFullYear() + 1)

<Input
  name='eventDate'
  type='date'
  mode='date'
  label='Event Date'
  value={eventDate && format(eventDate, 'yyyy-MM-dd')}
  onDateChange={setEventDate}
  minimumDate={today}
  maximumDate={maxDate}
/>
```

## Gösterimi Biçimlendirme {#formatting-display}

```tsx
import {format} from 'date-fns'

const [date, setDate] = useState(new Date())

<>
  <Input
    name='date'
    type='date'
    mode='date'
    value={format(date, 'yyyy-MM-dd')}
    onDateChange={setDate}
  />
  
  <Label 
    text={`Selected: ${format(date, 'MMM dd, yyyy')}`}
    marginTop={8}
  />
</>
```

## Validation Örneği {#validation-example}

```tsx
import {format} from 'date-fns'
import {Formik} from 'formik'
import * as Yup from 'yup'

const DateSchema = Yup.object().shape({
  birthdate: Yup.date()
    .max(new Date(), 'Cannot be in future')
    .required('Required'),
})

<Formik
  initialValues={{birthdate: new Date()}}
  validationSchema={DateSchema}
  onSubmit={handleSubmit}>
  {({setFieldValue, handleBlur, values, errors, touched}) => (
    <Input
      name='birthdate'
      type='date'
      mode='date'
      label='Birth Date'
      value={format(values.birthdate, 'yyyy-MM-dd')}
      onDateChange={(date) => setFieldValue('birthdate', date)}
      errorMessage={touched.birthdate ? errors.birthdate : ''}
      touched={touched.birthdate}
      onBlur={handleBlur('birthdate')}
    />
  )}
</Formik>
```

## Yaş Kısıtlaması {#age-restriction}

```tsx
const eighteenYearsAgo = new Date()
eighteenYearsAgo.setFullYear(eighteenYearsAgo.getFullYear() - 18)

<Input
  name='birthdate'
  type='date'
  mode='date'
  label='Birth Date (18+ only)'
  maximumDate={eighteenYearsAgo}
  value={birthdate && format(birthdate, 'yyyy-MM-dd')}
  onDateChange={setBirthdate}
/>
```

## İlgili Sayfalar {#related}

- **[Input](/docs/components/input)** - Ana input dokümantasyonu
- **[Expire Date Input](/docs/components/input-expire-date)** - Kart son kullanma tarihi
