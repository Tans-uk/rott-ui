---
sidebar_position: 3
title: Badge
description: "Badge is a small React Native status label for states such as Paid or Overdue, or a counter, colored by theme tones."
---

# Badge

Badge is a small, display-only status label such as Paid, Pending, Overdue or a counter. Its colours come from a theme **tone**, so every badge in your app uses the same colour pairs and you can change them in one place through [`rott.config`](/docs/theming/rott-config#tones).

## Import

```tsx
import { Badge } from '@tansuk/rott-ui';
```

## Basic Usage

```tsx
<Badge label="Pending" />
<Badge label="Paid" tone="success" />
```

With no configuration a badge uses the `neutral` tone, the `soft` appearance, the `sm` size and the `rounded` shape.

## Tones

There are six built-in tones: `neutral`, `primary`, `success`, `warning`, `danger` and `info`. Each tone has a `soft` appearance (tinted background, dark text) and a `solid` appearance (strong background, light text).

```tsx
<Badge label="Neutral" tone="neutral" />
<Badge label="Primary" tone="primary" />
<Badge label="Paid" tone="success" />
<Badge label="Pending" tone="warning" />
<Badge label="Overdue" tone="danger" />
<Badge label="Info" tone="info" />

<Badge label="Paid" tone="success" appearance="solid" />
<Badge label="Overdue" tone="danger" appearance="solid" />
```

Every built-in default pair meets WCAG AA contrast (at least 4.5:1). Custom tones you add in `rott.config` are valid `tone` values too, see [Tones](/docs/theming/rott-config#tones).

## Sizes and Shapes

| | `sm` | `md` |
|---|---|---|
| Text | 11pt, weight 700 | 12pt, weight 700 |
| Height | 20 | 24 |
| Horizontal padding | 6 | 8 |
| Icon | 12 | 14 |

`shape="rounded"` uses a corner radius of 4. `shape="pill"` uses a radius of half the height.

With a larger system text size the height is a minimum: the badge grows with its label, never below
a `minHeight` prop, and a `pill` badge keeps fully round ends at any height. A badge given a numeric
`height` or a `maxHeight` prop, or a percentage `minHeight`, keeps the box it has at the default
size. The label is unchanged: it stays on one line and ends in "..." when its parent is too narrow
for it. A `rounded` badge keeps its 4-point corners. At the default text size the badge is exactly
as the table says.

```tsx
<Badge label="Small" size="sm" />
<Badge label="Medium" size="md" />
<Badge label="Pill" shape="pill" />
```

## With Icon

The icon is shown on the left of the label and is tinted with the tone's foreground colour. It is hidden from screen readers.

```tsx
<Badge label="Verified" tone="success" icon="check-circle" />
<Badge label="Reminder" tone="warning" icon="alarm-check" size="md" />
```

## Counter

The caller passes the label it wants, so format counters yourself (for example `"99+"`).

```tsx
<Badge label="7" tone="danger" appearance="solid" shape="pill" />
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` | `string` | - | Text shown in the badge |
| `tone` | `TThemeTone` | `'neutral'` | Built-in tone or a custom tone from `rott.config` |
| `appearance` | `'soft' \| 'solid'` | `'soft'` | Tinted or strong background |
| `size` | `'sm' \| 'md'` | `'sm'` | Badge size |
| `shape` | `'rounded' \| 'pill'` | `'rounded'` | Corner style |
| `icon` | `IconKeys` | - | Icon on the left of the label |
| `testID` | `string` | - | Test identifier |
| `accessibilityLabel` | `string` | `label` | Accessible name |

Colours, height, radius and horizontal padding come from the tone, size and shape. Margins and the other outer-layout [common props](/docs/components/item) apply to the badge. Badge is display-only and has no `onPress`. The badge hugs its content and does not stretch inside a column parent.

An unknown `tone` renders as `neutral` and logs one warning in development.

## Accessibility

The badge has `accessibilityRole="text"`. Its accessible name is `accessibilityLabel` when set, otherwise `label`. The label is one line and is ellipsized at the end when it does not fit.
