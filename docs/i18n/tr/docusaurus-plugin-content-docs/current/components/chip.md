---
sidebar_position: 8
title: Chip
description: "React Native Chip ve ChipGroup: seçilebilir pill ile tekli ya da çoklu seçimli chip satırı; count ve remove butonu sunar."
---

# Chip

`Chip`; isteğe bağlı icon, count ve remove butonu olan, seçilebilir bir pill'dir. `ChipGroup`, chip'leri tek satırlık yatay scroll'lanan bir düzende (ya da alt satıra saran bir düzende) dizer ve tekli veya çoklu seçimi yönetir. Seçili renkler bir tema **tone**'undan gelir; bkz. [`rott.config`](/docs/theming/rott-config#tones).

## Import {#import}

```tsx
import { Chip, ChipGroup } from '@tansuk/rott-ui';
```

## Tekli Seçim {#single-selection}

"Tümü" chip'i olan bir filtre satırı. `null` sıradan bir değerdir; yani "Tümü", `value`'su `null` olan item'dır. Tekli modda seçili chip'e tekrar dokunmak seçimi korur ve `onChange` çağrılmaz.

```tsx
const [filter, setFilter] = useState<string | null>(null);

<ChipGroup
  accessibilityLabel="Pet filter"
  contentPaddingHorizontal={16}
  items={[
    { value: null, label: 'All', count: 24 },
    { value: 'cat', label: 'Cats', count: 9 },
    { value: 'dog', label: 'Dogs', count: 12 },
    { value: 'bird', label: 'Birds', count: 0 },
  ]}
  value={filter}
  onChange={setFilter}
/>
```

## Çoklu Seçim {#multiple-selection}

`multiple` ile `value` bir array olur ve `onChange` yeni array'i alır. Sonuç `items` sırasını izler; `items` içinde olmayan seçili değerler, önceki sıralarıyla bunların arkasında korunur. Böylece geç yüklenen ya da bir item'ı kaybeden bir filtre listesi, state'inizin hâlâ tuttuğu değerleri düşürmez. Değerler `===` ile karşılaştırılır; yani `1` ve `'1'` farklı değerlerdir.

```tsx
const [tags, setTags] = useState<string[]>(['cat']);

<ChipGroup
  multiple
  showCheckmark
  items={[
    { value: 'cat', label: 'Cats' },
    { value: 'dog', label: 'Dogs' },
    { value: 'bird', label: 'Birds' },
  ]}
  value={tags}
  onChange={setTags}
/>
```

## Appearance ve Tone'lar {#appearances-and-tones}

Seçili olmayan chip her appearance'ta aynı görünür: beyaz arka plan, 1px `neutral-alpha-200` border, `grey-900` regular metin. Appearance yalnızca seçili görünümü değiştirir; seçili metin her zaman bold'dur (700).

| `appearance` | Seçili fill | Seçili border | Seçili metin |
|---|---|---|---|
| `outline` (varsayılan) | tone `background` | tone accent | tone `foreground` |
| `soft` | tone `background` | tone `background` | tone `foreground` |
| `solid` | tone `solidBackground` | tone `solidBackground` | tone `solidForeground` |

```tsx
<ChipGroup appearance="outline" items={items} value="cat" onChange={setValue} />
<ChipGroup appearance="soft" tone="success" items={items} value="cat" onChange={setValue} />
<ChipGroup appearance="solid" tone="danger" items={items} value="cat" onChange={setValue} />
```

`tone` her built-in tone'u ya da `rott.config` içindeki özel bir tone'u kabul eder; varsayılanı `primary`'dir.

## Boyutlar {#sizes}

| | `sm` | `md` (varsayılan) |
|---|---|---|
| Yükseklik | 32 | 40 |

Köşe yarıçapı yüksekliğin yarısıdır (pill). Chip 44pt yüksekliğinde bir touch area kaplar: görünen pill (32 ya da 40) bu alanın içinde ortalanarak çizilir; böylece gövde gerçekten 44pt yüksekliğinde bir hedeftir, × ise gövdenin bittiği yerden başlayan 44×44'lük bir hedeftir ve label'ın üzerine taşmaz. `ChipGroup` wrap modunda satırlar bu yüzden 44pt artı `gap` kadar aralıklıdır. Basılı tutulan chip gövdesi ya da × opacity 0.7'ye düşer.

Sistem yazı boyutu büyütüldüğünde bu yükseklikler birer minimumdur: touch area, pill'in kenarlarına olan uzaklığı kadar padding alarak label ile birlikte büyür ve hiçbir zaman bir `minHeight` prop'unun altına inmez; pill bu uzaklığı ve tamamen yuvarlak uçlarını korur, böylece label'ın tamamını sarar. Sayısal bir `height` ya da bir `maxHeight` prop'u, ya da yüzde bir `minHeight` verilen bir chip varsayılan boyuttaki kutusunu korur. Label değişmez: tek satırda kalır ve satır ona dar geldiğinde "..." ile biter. Varsayılan yazı boyutunda chip tam olarak yukarıda anlatıldığı gibidir.

```tsx
<ChipGroup size="sm" items={items} value="cat" onChange={setValue} />
```

## Count {#count}

`count` label'dan sonra gösterilir. `0` gösterilir, `undefined` gizler; `maxCount`'u (varsayılan `99`) aşan bir count `${maxCount}+` olarak görünür. Sonlu olmayan bir count (`NaN`, `Infinity`) gizlenir. Negatif ya da kesirli count'lar en az `0` olan tam sayıya çekilir. Sonlu olmayan ya da `1`'in altındaki bir `maxCount`, `99`'a geri döner; kesirli bir `maxCount` aşağı yuvarlanır (`50.9`, `50` gibi davranır).

```tsx
<ChipGroup
  maxCount={50}
  items={[
    { value: 'a', label: 'Zero', count: 0 },
    { value: 'b', label: 'Many', count: 120 }, // "50+" gösterir
  ]}
  value="a"
  onChange={setValue}
/>
```

## Kaldırılabilir Chip'ler {#removable-chips}

Group'a `onRemove` vermek her chip'te bir × butonu gösterir. Butona basmak `onRemove(value)` çağırır ve seçimi değiştirmez; item'ı `items`'tan kendiniz çıkarırsınız. Tek bir chip'te butonu `removable: false` ile gizleyin. Disabled chip'lerde × hiç görünmez.

```tsx
<ChipGroup
  onRemove={(value) => setItems((prev) => prev.filter((item) => item.value !== value))}
  items={[
    { value: 'cat', label: 'Cats' },
    { value: 'dog', label: 'Dogs', removable: false },
  ]}
  value="cat"
  onChange={setValue}
/>
```

## Checkmark ve Icon'lar {#checkmark-and-icons}

`showCheckmark`, chip seçiliyken leading alanında bir check mark gösterir. Aksi halde leading alanı `icon`'u (built-in icon adı) ya da `icon` verilmemişse `leading`'i (özel element) gösterir.

```tsx
<ChipGroup
  showCheckmark
  items={[{ value: 'cat', label: 'Cats', icon: 'search' }]}
  value="cat"
  onChange={setValue}
/>
```

## Scroll ve Wrap {#scrolling-and-wrapping}

Varsayılan olarak chip'ler scroll'lanan tek bir yatay satırdadır. Group, ilk layout'ta ve `value` dışarıdan değiştiğinde (örneğin değeri koddan set eden bir buton) seçili chip'e scroll eder; kullanıcının kendi dokunuşundan sonra scroll etmez. Dokunulan değeri asenkron uygulayan bir parent (örneğin bir istekten sonra) bir sonraki `value` değişikliğine kadar yine group'un kendi değişikliği sayılır, yani scroll olmaz. `multiple` modda birden fazla seçili değer varsa `items` sırasındaki ilk seçili chip'e scroll eder. `contentPaddingHorizontal` satırın iki ucundaki padding'dir ve scroll hedefinden çıkarılır; böylece chip içeriğinizin kenarıyla hizalanır.

Chip'leri birden çok satıra sarmak için `scrollable={false}` verin. Bu modda scroll olmaz.

```tsx
<ChipGroup scrollable={false} gap={8} items={items} value={value} onChange={setValue} />
```

## Tek Başına Chip {#standalone-chip}

`Chip` tek başına da kullanılabilir; örneğin kaldırılabilir bir tag olarak.

```tsx
<Chip label="Cats" selected={selected} onPress={() => setSelected((s) => !s)} />
<Chip label="Cats" onRemove={() => removeTag('cat')} />
```

## ChipGroup Prop'ları {#chipgroup-props}

| Prop | Tip | Varsayılan | Açıklama |
|------|------|---------|-------------|
| `items` | `ChipGroupItem<T>[]` | - | Gösterilecek chip'ler |
| `value` | `T` veya `T[]` | - | Seçili değer; `multiple` ile değerler |
| `onChange` | `(value: T) => void` veya `(value: T[]) => void` | - | Yeni değerle çağrılır; `multiple` ile değerlerle |
| `multiple` | `boolean` | `false` | Birden fazla chip seçilebilir |
| `onRemove` | `(value: T) => void` | - | `removable: false` olmayan her chip'te × gösterir |
| `scrollable` | `boolean` | `true` | Scroll'lanan tek satır; `false` sarar |
| `gap` | `number` | `8` | Chip'ler arası boşluk |
| `contentPaddingHorizontal` | `number` | `0` | İçeriğin yatay padding'i |
| `appearance` | `'outline' \| 'soft' \| 'solid'` | `'outline'` | Her chip'e iletilir |
| `tone` | `TThemeTone` | `'primary'` | Her chip'e iletilir |
| `size` | `'sm' \| 'md'` | `'md'` | Her chip'e iletilir |
| `showCheckmark` | `boolean` | `false` | Her chip'e iletilir |
| `maxCount` | `number` | `99` | Her chip'e iletilir |
| `accessibilityLabel` | `string` | - | Group'un erişilebilir adı |
| `testID` | `string` | `'chip-group'` | Test tanımlayıcısı; chip'ler `<testID>-item-<index>` kullanır |

`T`, `string | number | null`'dır.

### ChipGroupItem {#chipgroupitem}

| Alan | Tip | Varsayılan | Açıklama |
|-------|------|---------|-------------|
| `value` | `T` | - | Chip'in temsil ettiği değer |
| `label` | `string` | - | Chip'te gösterilen metin |
| `icon` | `IconKeys` | - | Label'dan önce built-in icon |
| `leading` | `ReactNode` | - | Özel leading element; `icon` verilmemişse kullanılır |
| `count` | `number` | - | Label'dan sonra gösterilen count |
| `disabled` | `boolean` | `false` | Chip'i soluklaştırır ve dokunuşları engeller |
| `removable` | `boolean` | `true` | Yalnızca group'ta `onRemove` varsa anlamlıdır |
| `testID` | `string` | - | Bu chip'in test tanımlayıcısı |

## Chip Prop'ları {#chip-props}

| Prop | Tip | Varsayılan | Açıklama |
|------|------|---------|-------------|
| `label` | `string` | - | Chip'te gösterilen metin |
| `selected` | `boolean` | `false` | Chip'in seçili olup olmadığı |
| `onPress` | `() => void` | - | Chip gövdesine basılınca çağrılır |
| `disabled` | `boolean` | `false` | Opacity 0.3, dokunuşları engeller ve × gizler |
| `appearance` | `'outline' \| 'soft' \| 'solid'` | `'outline'` | Seçili görünüm |
| `tone` | `TThemeTone` | `'primary'` | Seçiliyken kullanılan tema tone'u |
| `size` | `'sm' \| 'md'` | `'md'` | Chip boyutu |
| `icon` | `IconKeys` | - | Label'dan önce built-in icon |
| `leading` | `ReactNode` | - | Özel leading element |
| `showCheckmark` | `boolean` | `false` | Seçiliyken leading alanı yerine check mark |
| `count` | `number` | - | Label'dan sonra gösterilen count |
| `maxCount` | `number` | `99` | Bunu aşan count'lar `${maxCount}+` görünür |
| `onRemove` | `() => void` | - | × butonunu gösterir |
| `removeAccessibilityLabel` | `string` | `Remove {label}` | × butonunun erişilebilir adı |
| `accessibilityRole` | `'button' \| 'radio' \| 'checkbox'` | `'button'` | Chip gövdesinin rolü |
| `accessibilityLabel` | `string` | `label` | Chip gövdesinin erişilebilir adı |
| `testID` | `string` | `'chip'` | Test tanımlayıcısı; parçalar `-body`, `-remove`, `-count`, `-check`, `-icon` kullanır |

`backgroundColor`, `borderColor` ve `borderWidth` görünen pill'i (44pt touch row'u değil) stilize eder ve her state'te hesaplanan renklerin üzerine yazar; `primary` gibi theme color isimleri çalışır. Label, count, check mark ve remove button chip'in state'ine ait text rengini korur (selected değilken koyu, selected iken tone'un foreground'u); bu yüzden bu renkle kontrast oluşturan bir background seç.

## Erişilebilirlik {#accessibility}

- Chip gövdesi ve × aynı çerçeveli satırın içinde kardeş pressable'lardır; böylece VoiceOver ikisine de ulaşabilir. Chip gövdesi tek başınayken `button`, tekli group içinde `radio`, `multiple` group içinde `checkbox` rolündedir ve seçili state'i set edilir.
- Tekli group `radiogroup` rolündedir. Group'u adlandırmak için `accessibilityLabel` verin. Group odaklanamayan bir container'dır; iOS'ta VoiceOver bu label'ı okumayabilir. Group bağlamı önemliyse her chip'e açıklayıcı bir label verin (örneğin `Pet: Cats`).
- Count varsa erişilebilir ad `label, N` biçimindedir (örneğin `Cats, 9`); görünen count ile aynı sınırlanmış metin kullanılır.
- × `Remove {label}` adlı bir `button`'dır. Metin `CHIP.REMOVE` i18n key'inden gelir: `en-US` için `Remove {label}`, `tr-TR` için `{label} kaldır`. Uygulamanızın mesajlarında key yoksa uyarı verilmeden İngilizce metin kullanılır. Yerelleştirmek için key'i mesajlarınıza ekleyin (ya da `removeAccessibilityLabel` verin).
- Icon'lar, check mark ve × glifi ekran okuyuculardan gizlenir.
