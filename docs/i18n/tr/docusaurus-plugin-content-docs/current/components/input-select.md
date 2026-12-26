---
title: Select Input
description: "Select Input, önceden tanımlı seçenekler arasından tekli ya da çoklu seçim yapılan bir React Native dropdown input'udur."
---

# Select Input

Önceden tanımlanmış seçenekler arasından seçim yapmak için dropdown seçim input'u.

## Temel Kullanım {#basic-usage}

```tsx
<Input
  name='country'
  type='select'
  placeholder='Select country'
  list={[
    {label: 'United States', value: 'us'},
    {label: 'Turkey', value: 'tr'},
    {label: 'United Kingdom', value: 'uk'},
  ]}
  value={country}
  onSelectChange={setCountry}
/>
```

## Label ile {#with-label}

```tsx
<Input
  name='category'
  type='select'
  label='Category'
  list={categories}
  searchable
  onSelectChange={handleSelect}
/>
```

## Çoklu Seçim {#multiple-selection}

`type='multiSelect'`, kullanıcının birden fazla seçenek seçmesini sağlar. İlk seçimi `defaultValue` ile verin.

```tsx
<Input
  name='cities'
  type='multiSelect'
  label='Cities'
  list={[
    {label: 'Istanbul', value: 'ist'},
    {label: 'Ankara', value: 'ank'},
    {label: 'Izmir', value: 'izm'},
  ]}
  defaultValue={['ist']}
  onSelectChange={(values) => setCities(values)}
/>
```

## Props {#props}

| Prop | Tip | Açıklama |
|------|------|-------------|
| `list` | `SelectProps[]` | Seçenek listesi |
| `onSelectChange` | `(value: string) => void`, `(value: string[]) => void` | Seçim handler'ı; `'select'` için tek değer, `'multiSelect'` için seçili tüm değerleri alır |
| `value` | `string` | `'select'` için seçili değer |
| `defaultValue` | `string`, `string[]` | Başlangıçta seçili değer, `'multiSelect'` için değerler |
| `searchable` | `boolean` | Seçeneklerin üstünde arama alanı gösterir. Varsayılan `false` |
| `modalId` | `number` | Seçenekleri gösteren modal'ın id'si. Varsayılan `50` |
| `emptyState` | `EmptyStateProps` | Aramayla hiçbir seçenek eşleşmediğinde gösterilir. Default: paketle gelen `rott-curious` görseli. [Boş `rott.config`](/docs/theming/rott-config#empty-config) ile paketle gelen görsel kayıtlı olmadığından kendi `name`'inizi ya da bir `icon` verin |

### SelectProps {#selectprops}

| Prop | Tip | Açıklama |
|------|------|-------------|
| `label` | `string` | **Zorunlu** - Seçeneğin metni |
| `value` | `string` | **Zorunlu** - Seçeneğin değeri |
| `description` | `string` | İkinci satır; listede `showDescription` ile gösterilir |
| `disabled` | `boolean` | Seçenek seçilemez |

## Erişilebilirlik {#accessibility}

Select alanı kendi metnini okuyan bir butondur. Sheet'te geri butonu "Back" / "Geri", aramanın
temizleme butonu "Clear" / "Temizle" adını taşır. Alanın `accessibilityLabel`'ı olan basılabilir bir
ikonu, alan devre dışı değilse, alanın accessibility action'ı olarak sunulur.

`modalId`'si olmayan select'ler aynı sheet id'sini paylaşır. Sheet'i yalnız sheet'i açık olan select
günceller.
Bir sheet açıkken mount edilen select, sheet kendi id'sini ve `name`'ini taşıyorsa ve onu açan select
artık mount edilmiş değilse sheet'i devralır; örneğin alanın yerine bir süre loader gösterildiğinde.
Aynı `name` ile tekrarlanan select'lere, örneğin bir listenin her satırındakilere, ayrı birer
`modalId` verin: devralma `name`'e göre yapılır.

## İlgili Sayfalar {#related}

- **[Input](/docs/components/input)**
