---
sidebar_position: 8
title: Chip
description: "Chip is a selectable pill and ChipGroup a chip row for React Native, with single or multiple selection and counts."
---

# Chip

`Chip` is a selectable pill with an optional icon, count and remove button. `ChipGroup` lays chips out in one horizontally scrolling row (or wraps them) and manages single or multiple selection. Selected colours come from a theme **tone**, see [`rott.config`](/docs/theming/rott-config#tones).

## Import

```tsx
import { Chip, ChipGroup } from '@tansuk/rott-ui';
```

## Single Selection

A filter row with an "All" chip. `null` is an ordinary value, so "All" is the item whose `value` is `null`. In single mode, tapping the selected chip keeps it selected and does not call `onChange`.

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

## Multiple Selection

With `multiple`, `value` is an array and `onChange` receives the new array. The result follows the order of `items`; selected values that are not in `items` are kept after them in their previous order, so a filter list that loads late or loses an item never drops values your state still holds. Values are compared with `===`, so `1` and `'1'` are different values.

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

## Appearances and Tones

An unselected chip looks the same in every appearance: white background, 1px `neutral-alpha-200` border, `grey-900` regular text. The appearance changes the selected look, and the selected text is bold (700).

| `appearance` | Selected fill | Selected border | Selected text |
|---|---|---|---|
| `outline` (default) | tone `background` | tone accent | tone `foreground` |
| `soft` | tone `background` | tone `background` | tone `foreground` |
| `solid` | tone `solidBackground` | tone `solidBackground` | tone `solidForeground` |

```tsx
<ChipGroup appearance="outline" items={items} value="cat" onChange={setValue} />
<ChipGroup appearance="soft" tone="success" items={items} value="cat" onChange={setValue} />
<ChipGroup appearance="solid" tone="danger" items={items} value="cat" onChange={setValue} />
```

`tone` accepts any built-in tone or a custom tone from `rott.config`, and defaults to `primary`.

## Sizes

| | `sm` | `md` (default) |
|---|---|---|
| Height | 32 | 40 |

The corner radius is half the height (pill). The chip occupies a 44pt-tall touch area: the visible pill (32 or 40) is drawn centred inside it, so the body is a real 44pt-tall target and the × is a 44×44 target that starts where the body ends and never overlaps the label. In `ChipGroup` wrap mode, rows are therefore 44pt apart plus `gap`. A pressed chip body or × dims to opacity 0.7.

With a larger system text size these heights are minimums: the touch area grows with the label, padded by the pill's distance from its edges, and never below a `minHeight` prop; the pill keeps that distance and fully round ends, so it wraps the whole label. A chip given a numeric `height` or a `maxHeight` prop, or a percentage `minHeight`, keeps the box it has at the default size. The label is unchanged: it stays on one line and ends in "..." when the row is too narrow for it. At the default text size the chip is exactly as described above.

```tsx
<ChipGroup size="sm" items={items} value="cat" onChange={setValue} />
```

## Count

`count` shows after the label. `0` is shown, `undefined` hides it, and a count above `maxCount` (default `99`) shows as `${maxCount}+`. A count that is not finite (`NaN`, `Infinity`) is hidden. Negative or fractional counts are clamped to a whole number of at least `0`. A `maxCount` that is not finite or is below `1` falls back to `99`, and a fractional `maxCount` is floored (`50.9` behaves as `50`).

```tsx
<ChipGroup
  maxCount={50}
  items={[
    { value: 'a', label: 'Zero', count: 0 },
    { value: 'b', label: 'Many', count: 120 }, // shows "50+"
  ]}
  value="a"
  onChange={setValue}
/>
```

## Removable Chips

Passing `onRemove` to the group shows a × button on every chip. Pressing it calls `onRemove(value)` and does not change the selection; remove the item from `items` yourself. Hide the button on a single chip with `removable: false`. Disabled chips never show the ×.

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

## Checkmark and Icons

`showCheckmark` shows a check mark in place of the leading slot while the chip is selected. Otherwise the leading slot shows `icon` (a built-in icon name), or `leading` (a custom element) when `icon` is not set.

```tsx
<ChipGroup
  showCheckmark
  items={[{ value: 'cat', label: 'Cats', icon: 'search' }]}
  value="cat"
  onChange={setValue}
/>
```

## Scrolling and Wrapping

By default the chips sit in one horizontal row that scrolls. The group scrolls to the selected chip on first layout and when `value` changes from outside (for example a button that sets it from code), not after the user's own tap. A parent that applies the tapped value asynchronously (after a request, say) is still treated as the group's own change, so no scroll happens, until the next `value` change. With several selected values in `multiple` mode it scrolls to the first selected chip in `items` order. `contentPaddingHorizontal` is the padding at both ends of the row and is subtracted from the scroll target, so the chip lines up with the edge of your content.

Set `scrollable={false}` to wrap the chips onto several lines instead. No scrolling happens in this mode.

```tsx
<ChipGroup scrollable={false} gap={8} items={items} value={value} onChange={setValue} />
```

## Standalone Chip

`Chip` works on its own, for example as a removable tag.

```tsx
<Chip label="Cats" selected={selected} onPress={() => setSelected((s) => !s)} />
<Chip label="Cats" onRemove={() => removeTag('cat')} />
```

## ChipGroup Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `items` | `ChipGroupItem<T>[]` | - | Chips to render |
| `value` | `T` or `T[]` | - | Selected value, or values with `multiple` |
| `onChange` | `(value: T) => void` or `(value: T[]) => void` | - | Called with the new value, or values with `multiple` |
| `multiple` | `boolean` | `false` | Allows several chips to be selected |
| `onRemove` | `(value: T) => void` | - | Shows × on every chip not marked `removable: false` |
| `scrollable` | `boolean` | `true` | One scrolling row; `false` wraps |
| `gap` | `number` | `8` | Space between chips |
| `contentPaddingHorizontal` | `number` | `0` | Horizontal padding of the content |
| `appearance` | `'outline' \| 'soft' \| 'solid'` | `'outline'` | Passed to every chip |
| `tone` | `TThemeTone` | `'primary'` | Passed to every chip |
| `size` | `'sm' \| 'md'` | `'md'` | Passed to every chip |
| `showCheckmark` | `boolean` | `false` | Passed to every chip |
| `maxCount` | `number` | `99` | Passed to every chip |
| `accessibilityLabel` | `string` | - | Accessible name of the group |
| `testID` | `string` | `'chip-group'` | Test identifier; chips use `<testID>-item-<index>` |

`T` is `string | number | null`.

### ChipGroupItem

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `value` | `T` | - | Value the chip stands for |
| `label` | `string` | - | Text shown in the chip |
| `icon` | `IconKeys` | - | Built-in icon before the label |
| `leading` | `ReactNode` | - | Custom leading element, used when `icon` is not set |
| `count` | `number` | - | Count after the label |
| `disabled` | `boolean` | `false` | Dims the chip and blocks presses |
| `removable` | `boolean` | `true` | Only matters when the group has `onRemove` |
| `testID` | `string` | - | Test identifier of this chip |

## Chip Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` | `string` | - | Text shown in the chip |
| `selected` | `boolean` | `false` | Whether the chip is selected |
| `onPress` | `() => void` | - | Called when the chip body is pressed |
| `disabled` | `boolean` | `false` | Opacity 0.3, blocks presses and hides × |
| `appearance` | `'outline' \| 'soft' \| 'solid'` | `'outline'` | Selected look |
| `tone` | `TThemeTone` | `'primary'` | Theme tone used when selected |
| `size` | `'sm' \| 'md'` | `'md'` | Chip size |
| `icon` | `IconKeys` | - | Built-in icon before the label |
| `leading` | `ReactNode` | - | Custom leading element |
| `showCheckmark` | `boolean` | `false` | Check mark in place of the leading slot while selected |
| `count` | `number` | - | Count after the label |
| `maxCount` | `number` | `99` | Counts above this show as `${maxCount}+` |
| `onRemove` | `() => void` | - | Shows the × button |
| `removeAccessibilityLabel` | `string` | `Remove {label}` | Accessible name of the × button |
| `accessibilityRole` | `'button' \| 'radio' \| 'checkbox'` | `'button'` | Role of the chip body |
| `accessibilityLabel` | `string` | `label` | Accessible name of the chip body |
| `testID` | `string` | `'chip'` | Test identifier; parts use `-body`, `-remove`, `-count`, `-check`, `-icon` |

`backgroundColor`, `borderColor` and `borderWidth` style the visible pill (not the 44pt touch row) and override the computed colours in every state; theme colour names such as `primary` work. The label, count, check mark and remove button keep the text colour of the chip's state (dark when unselected, the tone's foreground when selected), so choose a background that contrasts with it.

## Accessibility

- The chip body and the × are sibling pressables inside one bordered row, so VoiceOver can reach both. The chip body is a `button` when used alone, a `radio` inside a single-select group and a `checkbox` inside a `multiple` group, with the selected state set.
- A single-select group has the `radiogroup` role. Set `accessibilityLabel` on the group to name it. The group is a non-focusable container, so VoiceOver on iOS may not read that label; give each chip a descriptive label (for example `Pet: Cats`) if the group context matters.
- With a count the accessible name is `label, N` (for example `Cats, 9`), using the same capped text as the visible count.
- The × is a `button` named `Remove {label}`. The text comes from the `CHIP.REMOVE` i18n key: `en-US` is `Remove {label}` and `tr-TR` is `{label} kaldır`. If your app's messages do not contain the key, the English text is used without a warning. Add the key to your messages (or pass `removeAccessibilityLabel`) to localise it.
- Icons, the check mark and the × glyph are hidden from screen readers.
