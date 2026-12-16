---
sidebar_position: 4
title: EmptyState
description: Empty state screens with an image or a tone-tinted icon circle, plus optional actions
---

# EmptyState

EmptyState shows an empty or result screen: an image or a tone-tinted icon circle, a title, a description and optional actions. Use the `full` layout for whole screens and `size="inline"` for cards and lists.

## Basic Usage

```tsx
import { EmptyState } from '@tansuk/rott-ui';

<EmptyState
  name="rott-curious"
  title="No Results Found"
  description="Try adjusting your search criteria"
/>
```

`name` is a registered image: one of the four bundled images (`rott-happy`, `rott-sad`, `rott-curious`, `rott-asleep`) or one of your own (see [Image](./image.md)). `EmptyState` has no default image; `List`, `SelectInput` and `AlertDialog` pass their own. The image is drawn at 220 x 220 unless you pass `width` and `height`.

## Icon Circle

Pass `icon` to replace the image with a circle tinted by a theme tone. A key is drawn with the Rott-UI [Icon](./icon.md) component, coloured with the tone's foreground.

```tsx
<EmptyState
  icon="search"
  title="No Results"
  description="We couldn't find any matches for your search"
/>
```

`icon` can also be a function. It receives the tone's foreground colour and the glyph size, so any icon set can be tinted to match:

```tsx
import { MyIcon } from 'my-icon-library';

<EmptyState
  icon={({ color, size }) => <MyIcon name="inbox" color={color} size={size} />}
  title="Inbox is empty"
  description="New messages will show up here"
/>
```

The render function must be a plain function that returns an element, not a component that uses hooks.

The glyph size is `Math.round(iconSize * 0.4)`, so the default 72 circle gets a 29 glyph.

If both `icon` and `name` are set, `icon` wins and a warning is logged in development. Without `icon`, the image behaves as before.

## Tones

`tone` accepts any theme tone and defaults to `primary`. The circle uses the tone's soft background and the icon uses its foreground. See [Badge](./badge.md#tones) and the [rott.config Tones](/docs/theming/rott-config#tones) section for the built-in tones and how to add your own.

```tsx
<EmptyState icon="search" tone="neutral" title="Nothing here" />
<EmptyState icon="warning-circle" tone="danger" title="No Connection" />
<EmptyState icon="check-circle" tone="success" title="All caught up" />
```

Change the circle diameter with `iconSize` (default 72, or 56 when `size="inline"`):

```tsx
<EmptyState icon="search" iconSize={96} title="No Results" />
```

## Actions

`action` renders a Rott-UI [Button](./button.md) with a medium width and a centred label; long labels are truncated. `secondaryAction` renders a text link below it with the `button` role. Actions work with an icon circle and with an image.

The link is `secondary` (tan) when the empty state shows a title or description in white, by default or because you set `variant: 'white'`, since white text means a dark surface, and `primary` (rust) otherwise, for example on a white surface such as `AlertDialog`. Rust has about 2.2:1 contrast on the default dark `Container`, tan has more than 4.5:1. Pass `variant` in `secondaryAction` to choose the colour yourself; it always wins.

```tsx
<EmptyState
  icon="bulleted-list"
  title="No Items Yet"
  description="Start by adding your first item"
  action={{
    text: 'Add Item',
    variant: 'primary',
    onPress: () => navigation.navigate('AddItem'),
  }}
  secondaryAction={{ text: 'Import from file', onPress: importItems }}
/>
```

```tsx
<EmptyState
  name="rott-sad"
  title="No Connection"
  description="Please check your internet connection"
  action={{ text: 'Retry', onPress: retry, testID: 'retry-button' }}
/>
```

## Sizes

`size` keeps its shared meaning: a width preset (`xs` to `xxl`, and `full` for 100% width). The extra value `'inline'` switches to a compact layout for cards and lists: a smaller circle, smaller gaps and no vertical centring. Text sizes stay the same, and an image keeps its own `width`/`height`.

```tsx
<EmptyState
  size="inline"
  icon="bulleted-list"
  tone="neutral"
  title="No documents"
  description="Documents you add will be listed here"
  action={{ text: 'Add document', onPress: addDocument }}
/>
```

## Title and Description Colours

Title and description are white by default, which suits dark screens. On light backgrounds change their colour per call with the object form:

```tsx
<EmptyState
  icon="search"
  title={{ text: 'No Results', variant: 'grey-800' }}
  description={{ text: 'Try another search', variant: 'grey-200' }}
/>
```

A React element passed as `title` or `description` is rendered as given.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `name` | `ImageTypes` | - | Image to show. Ignored when `icon` is set |
| `title` | `string \| { text, variant, fontSize, fontFamily, fontWeight, testID } \| ReactNode` | - | Title. The object form sets the label style |
| `description` | `string \| { text, variant, fontSize, fontFamily, fontWeight, testID } \| ReactNode` | - | Description. Same forms as `title` |
| `imageProps` | `ImageProps` | - | Extra props for the image |
| `width` | `number` | `220` | Image width |
| `height` | `number` | `220` | Image height |
| `backgroundColor` | `string` | - | Background colour of the container |
| `testID` | `string` | - | Test identifier of the container |
| `icon` | `IconKeys \| ({ color, size }) => ReactNode` | - | Icon key or render function. Replaces the image with a tone-tinted circle |
| `tone` | `TThemeTone` | `'primary'` | Theme tone of the icon circle |
| `iconSize` | `number` | `72` (`56` when `size="inline"`) | Circle diameter |
| `size` | `Size \| 'inline'` | - | Width preset, or `'inline'` for the compact layout |
| `action` | `{ text, onPress, variant?, testID? }` | - | Primary button |
| `secondaryAction` | `{ text, onPress, variant?, testID? }` | - | Text link below the primary action. `variant` sets its colour; without it the link is `secondary` under a white title or description and `primary` otherwise |
