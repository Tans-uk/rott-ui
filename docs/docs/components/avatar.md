---
sidebar_position: 2
title: Avatar
description: "Avatar shows a person as a round React Native photo, falling back to initials or an icon, with tone-based soft colors."
---

# Avatar

Avatar is a round, display-only picture of a person. It shows a photo when you have one, the person's initials when you have only a name, and an icon when you have neither. Its soft colours come from a theme **tone**, so every avatar in your app uses the same colour pairs, see [`rott.config`](/docs/theming/rott-config#tones).

## Import

```tsx
import { Avatar } from '@tansuk/rott-ui';
```

## Basic Usage

```tsx
<Avatar source={{ uri: 'https://example.com/photo.jpg' }} name="Ayşe Demir" />
<Avatar name="Ayşe Nur Demir" />
<Avatar />
```

With no configuration an avatar uses the `md` size and the `primary` tone.

## Fallback Order

Avatar picks what to show in this order:

1. `source`: the photo.
2. `name`: the initials of the name.
3. `icon`: a placeholder icon, `user` by default.

If the photo fails to load, the avatar falls back to the initials, or to the icon when there is no name. A failed photo stays on the fallback until the photo's `uri` (or `source`) actually changes, so an inline `{ uri }` object that is re-created on every render does not retry the same failing address. A `name` that is empty or only whitespace counts as no name.

```tsx
<Avatar source={{ uri: 'https://example.com/photo.jpg' }} name="Ayşe Demir" />
<Avatar name="Ayşe Demir" />
<Avatar icon="user" />
```

## Initials

The initials are the first letter of the first word and of the last word of `name` that have a letter; emoji, digits and punctuation are skipped. A name with one such word gives one letter, and a name without letters shows the icon. The letters are uppercased using the RottProvider language, so a Turkish locale handles `i` and `ı` correctly. The language is `config.options.language` passed to `RottProvider` (the way apps switch language at runtime) or `options.language` in [`rott.config`](/docs/theming/rott-config); `config` wins when both are set.

| `name` | Initials |
|---|---|
| `Ayşe Nur Demir` | `AD` |
| `Ayşe Demir` | `AD` |
| `Ayşe` | `A` |

## Sizes

`size` takes a preset or a number. A number is the diameter in design pixels, used as given. The diameter is scaled to the device like other sizes in the library.

| `size` | Diameter |
|---|---|
| `xs` | 24 |
| `sm` | 32 |
| `md` (default) | 44 |
| `lg` | 64 |
| `xl` | 88 |
| `xxl` | 120 |
| `full` | 120 |

The initials and the icon are 40% of the diameter.

```tsx
<Avatar name="Ayşe Demir" size="xs" />
<Avatar name="Ayşe Demir" size="lg" />
<Avatar name="Ayşe Demir" size={72} />
```

## Tones and Colors

`tone` sets the soft background and the colour of the initials or icon. Any built-in tone or a custom tone from `rott.config` is valid, for example `primary` or `success`. An unknown tone renders as `neutral` and logs one warning in development.

```tsx
<Avatar name="Ayşe Demir" tone="primary" />
<Avatar name="Ayşe Demir" tone="success" />
<Avatar icon="user" tone="danger" />
```

The shared `backgroundColor` and `color` props win over the tone. Both accept a theme colour name or a colour value.

```tsx
<Avatar name="Ayşe Demir" backgroundColor="grey-900" color="white" />
```

## Border

Avatar has no ring prop. Use the shared `borderWidth` and `borderColor` props; `borderColor` accepts a theme colour name. A white ring is useful when avatars overlap or sit on a coloured surface.

```tsx
<Avatar
  source={{ uri: 'https://example.com/photo.jpg' }}
  size="lg"
  borderWidth={2}
  borderColor="white"
/>
<Avatar name="Ayşe Demir" borderWidth={1} borderColor="grey-200" />
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `source` | `ImageSourcePropType` | - | Photo. On failure the initials or the icon are shown; a new source is tried again |
| `name` | `string` | - | Person name; its initials are shown without a photo |
| `size` | `Size \| number` | `'md'` | Preset or diameter in design pixels |
| `tone` | `TThemeTone` | `'primary'` | Built-in tone or a custom tone from `rott.config` |
| `icon` | `IconKeys` | `'user'` | Placeholder icon without a photo and a name |
| `testID` | `string` | - | Test identifier |
| `accessibilityLabel` | `string` | `name` | Accessible name; the `name` default applies only when the name is not blank |

Spacing, border, `backgroundColor`, `color` and other layout [common props](/docs/components/item) apply to the avatar; `backgroundColor` and `color` win over the tone. The size is set only through `size`: the avatar sets `width`, `height` and `borderRadius` itself. Typography props (`fontSize`, `fontFamily`, `variant`) have no effect, the initials are sized from the diameter. Avatar is display-only and has no `onPress`.

## Accessibility

The avatar has `accessible` and `accessibilityRole="image"`. Its accessible name is `accessibilityLabel` when set, otherwise `name`; with neither, the avatar has no accessible name. The placeholder icon inside is hidden from screen readers. The initials ignore the system text size, they are sized from the diameter.
