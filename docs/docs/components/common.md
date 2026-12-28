---
sidebar_position: 4
title: Common
description: "Common React Native UI patterns in Rott UI: CommonItem list rows, CommonItemGroup with separators and CommonItemContainer."
---

# Common

Common provides reusable UI patterns like CommonItem, CommonItemGroup and CommonItemContainer.

## CommonItem

A versatile list item with icon, title, subtitle, and actions.

### Features

- 🖼️ Left/right icons
- 📝 Title, subtitle, description
- ☑️ Selection states
- 💀 Skeleton support
- 🏷️ Badges, trailing text and a chevron

### Basic Usage

A plain string is the simplest form for `title` and `subTitle`. Pass a `LabelProps` object to style the text; the loading skeleton only appears for an empty title or a `LabelProps` object without `text`.

```tsx
import { CommonItem } from '@tansuk/rott-ui';

<CommonItem
  title="Item Title"
  subTitle="Item subtitle"
  leftIcon="user"
  showChevron
  onPress={() => {}}
/>
```

### With Selection

```tsx
<CommonItem
  title="Option 1"
  showSelected
  selectedPosition="right"
  selected={selectedOption === 'option1'}
  selectedIconType="check"
  onPress={() => setSelectedOption('option1')}
/>
```

### Trailing Text and Badges

`trailingText` shows a value on the right, such as an amount or a date. It accepts a string or a `LabelProps` object, and any `LabelProps` you pass override the defaults (`grey-900`, `md`, weight 600, one line).

`badge` takes one `BadgeProps` object or an array of them. `badgePosition` decides where they go:

- `below` (default): a wrapping row under the last line of text.
- `right`: a row on the right, before the trailing text.

```tsx
<CommonItem
  title="Invoice #1042"
  subTitle="Due 12 Dec"
  trailingText="$240.00"
  badge={[
    { label: 'Pending', tone: 'warning' },
    { label: 'Overdue', tone: 'danger' },
  ]}
/>

<CommonItem
  title="Ayşe Demir"
  badge={{ label: 'Paid', tone: 'success' }}
  badgePosition="right"
  trailingText={{ text: '$120.00', variant: 'success' }}
/>
```

The right side is laid out left to right as: right badges, `trailingText`, then the right icon, chevron or right selection indicator.

### Chevron

Set `showChevron` to draw a `chevron-right` in the right slot. It is opt-in and defaults to `false`.

- The default chevron colour is `neutral-alpha-400`.
- An explicit `rightIcon` wins over the chevron.
- The chevron is hidden when `showSelected` is on with `selectedPosition="right"`.

Tapping the left or right icon, including the chevron, calls `onPress(value)` just like tapping the row (unless the icon has its own `onPress`).

```tsx
<CommonItem title="Account" leftIcon="user" showChevron onPress={() => {}} />
```

### Height and Flex

A row keeps its natural height (padding plus content), also inside a parent with a fixed height, so stacked rows don't stretch or collapse. Pass `flex` to make the row fill its parent instead: `flex` applies to the row's outer container, so `flex={1}` fills a fixed-height box or takes the remaining width beside other elements in a horizontal (`row`) parent. In a `row` parent, give the row `flex={1}` (or a `width`); without it the row sizes to its content.

```tsx
<Item row>
  <Avatar name="Ada Lovelace" />
  <CommonItem title="Ada Lovelace" flex={1} showChevron />
</Item>
```

### Avatar on the Left

Any React element works as `leftIcon`, so you can put an [Avatar](/docs/components/avatar) there.

```tsx
import { Avatar, CommonItem } from '@tansuk/rott-ui';

<CommonItem
  leftIcon={<Avatar name="Ayşe Nur Demir" size="sm" />}
  title="Ayşe Nur Demir"
  subTitle="Designer"
  showChevron
/>
```

### With Favorite

```tsx
<CommonItem
  title="Favorite Item"
  rightIcon={{
    name: isFavorite ? 'star-fill' : 'star',
    variant: 'secondary',
    onPress: () => setIsFavorite(!isFavorite),
  }}
/>
```

### Trailing text with large system text {#trailing-text-large-system-text}

The title, the subtitle and the description grow with the system text size, and the row grows with
them. The `trailingText` is one line beside them, so it grows up to 1.3 times its size and no
further. Change the limit for the whole app with
[`layout.barMaxFontSizeMultiplier`](/docs/theming/rott-config#layout), or for one row:

```tsx
<CommonItem title="Rent" trailingText={{ text: '$1,200.00', maxFontSizeMultiplier: 1.6 }} />
```

### Accessibility

A row is one element for screen readers. A `leftIcon` or `rightIcon` with `onPress` and an
`accessibilityLabel` is offered as an accessibility action of the row (the Actions rotor of
VoiceOver, the actions menu of TalkBack), named by the label; the row's press stays the default. A
disabled row offers none, and an icon with `disabled` is not offered. Two icons with the same label
are offered once, the left one. The check box of a selectable row is hidden from screen readers.

In development, a pressable icon without `accessibilityLabel` logs a `[rott-ui] CommonItem:`
warning.

```tsx
<CommonItem
  title="Savings"
  leftIcon="user"
  rightIcon={{ name: 'information-circle', accessibilityLabel: 'Details', onPress: showDetails }}
  onPress={openAccount}
/>
```

## CommonItemGroup

Groups CommonItem rows with separators and an optional title. Use it for settings screens and lists. `CommonItemContainer` is not meant for grouping; see below.

- `title`: shown above the rows, uppercased with the RottProvider language.
- `inset`: draws the group as a card (white background, radius 12, 1pt `grey-100` border). Defaults to `false`.
- Separators are drawn between rows only; falsy children (`false`, `null`) are skipped, so conditional rows work.
- Rows inside a group default to a transparent background, so the group (or the screen) shows through. An explicit `backgroundColor` on a row wins. Outside a group the default stays `grey-200`.
- The group accepts the shared `CommonUiProps`. Margin and layout/size props (`marginTop`, `marginBottom`, `marginLeft`, `marginRight`, `marginVertical`, `marginHorizontal`, `flex`, `flexGrow`, `flexShrink`, `width`, `height`, `maxWidth`, `minWidth`, `maxHeight`, `minHeight`, `position`, `top`, `bottom`, `left`, `right`, `zIndex`, `absolute`, `relative`) apply to the whole group (title and card); every other shared prop styles the card and overrides the card defaults. The card fills the group (`flex: 1`) when the group gets `flex`, `flexGrow` or a numeric `height`.
- Separators use `neutral-alpha-200`.
- A React fragment child counts as one row, so no separator is drawn inside it; pass rows directly or as an array.

### Plain List

```tsx
import { CommonItem, CommonItemGroup } from '@tansuk/rott-ui';

<CommonItemGroup title="Account">
  <CommonItem title="Profile" leftIcon="user" showChevron onPress={() => {}} />
  <CommonItem title="Password" leftIcon="lock" showChevron onPress={() => {}} />
</CommonItemGroup>
```

### Inset Card

```tsx
<CommonItemGroup title="Preferences" inset>
  <CommonItem title="Notifications" leftIcon="notification" showChevron />
  <CommonItem title="Favorites" leftIcon="star" trailingText="12" showChevron />
</CommonItemGroup>
```

## CommonItemContainer

Single-row wrapper used inside CommonItem. To group several rows, use [CommonItemGroup](#commonitemgroup).

## Props

### CommonItem Props

| Prop | Type | Description |
|------|------|-------------|
| `title` | `string \| LabelProps \| ReactNode` | Item title |
| `subTitle` | `string \| LabelProps \| ReactNode` | Subtitle |
| `description` | `string \| LabelProps \| ReactNode` | Description |
| `leftIcon` | `IconKeys \| IconProps \| ReactNode` | Left icon |
| `rightIcon` | `IconKeys \| IconProps \| ReactNode` | Right icon |
| `badge` | `BadgeProps \| BadgeProps[]` | One badge or a list of badges |
| `badgePosition` | `'below' \| 'right'` | Where badges go. Default `'below'` |
| `trailingText` | `string \| LabelProps` | Text on the right, before the right icon |
| `showChevron` | `boolean` | Shows `chevron-right` in the right slot unless `rightIcon` is set. Default `false` |
| `showSelected` | `boolean` | Show selection |
| `selected` | `boolean` | Selected state |
| `selectedPosition` | `'left' \| 'right'` | Where the selection indicator goes; without it none is drawn |
| `selectedIconType` | `'check' \| 'radio'` | Selection icon |
| `onPress` | `(value?) => unknown` | Called with the row's `value` when the row is pressed (and by an icon without its own `onPress`); what it returns is ignored |

### CommonItemGroup Props

| Prop | Type | Description |
|------|------|-------------|
| `children` | `ReactNode` | Rows of the group; falsy children are skipped |
| `title` | `string` | Title shown uppercased above the rows |
| `inset` | `boolean` | Draws the group as a bordered white card. Default `false` |
| `testID` | `string` | Test identifier |

It also accepts the shared `CommonUiProps`.

## Examples

### Settings List

```tsx
<CommonItemGroup inset>
  <CommonItem
    title="Account"
    subTitle="Manage your account"
    leftIcon="user"
    showChevron
    onPress={() => navigation.navigate('Account')}
  />
  <CommonItem
    title="Privacy"
    subTitle="Privacy settings"
    leftIcon="lock"
    showChevron
    onPress={() => navigation.navigate('Privacy')}
  />
  <CommonItem
    title="Notifications"
    subTitle="Notification preferences"
    leftIcon="notification"
    showChevron
    onPress={() => navigation.navigate('Notifications')}
  />
</CommonItemGroup>
```

### Selection List

```tsx
const [selected, setSelected] = useState('option1');

<CommonItemGroup>
  {options.map((option) => (
    <CommonItem
      key={option.id}
      title={option.title}
      subTitle={option.description}
      showSelected
      selected={selected === option.id}
      selectedIconType="radio"
      onPress={() => setSelected(option.id)}
    />
  ))}
</CommonItemGroup>
```
