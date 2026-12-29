---
sidebar_position: 1
title: Button
description: Interactive button component with variants, sizes, icons, and loading states
---

# Button

The Button component is a versatile, interactive element that supports multiple variants, sizes, icons, images, and loading states.

## Features

- 🎨 Multiple color variants
- 📏 Flexible sizing
- 🖼️ Left/right icons and images
- ⏳ Loading states
- 🔘 Circle button variant
- 🎯 Outline variants
- ♿ Accessibility support

## Basic Usage

```tsx
import { Button } from '@tansuk/rott-ui';

<Button variant="primary" onPress={() => console.log('Pressed!')}>
  Click Me
</Button>
```

## Variants

```tsx
<Button variant="primary">Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="danger">Danger</Button>
<Button variant="success">Success</Button>
<Button variant="primary-outline">Primary Outline</Button>
```

### Custom Borders

`borderWidth` and `borderColor` are honored on every variant, not just `*-outline`.
Explicit values always win; the `*-outline` border is the fallback when you pass neither.
`borderColor` and `backgroundColor` take a color name from your theme (for example
`borderColor="oauth-google-border"`) or a literal color.

This matters for controls whose fill is fixed by a brand guideline — the border is then
the only thing separating the control from the page, and WCAG 2.1 SC 1.4.11 asks for at
least 3:1 contrast on that boundary.

```tsx
<Button backgroundColor="#FFFFFF" color="#1F1F1F" borderWidth={1} borderColor="#747775">
  Sign in with Google
</Button>
```

### Label, Icon and Spinner Colour

The label, the icons and the loading spinner share one colour, so they stay readable on every variant:

- On `secondary`, `warning` and `white` the colour is `grey-900`; on the other solid variants it is `white`. On `*-outline` variants it is the variant colour.
- A solid built-in `backgroundColor` (`primary`, `secondary`, `danger`, `success`, `warning`, `info`, `mint` or `white`) on a non-outline variant sets the colour for that background, so `<Button backgroundColor="secondary">` gets dark content.
- An explicit `color`, or a `variant` on an icon, always wins.

## Sizes

```tsx
<Button size="xs">Extra Small</Button>
<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>
<Button size="xl">Extra Large</Button>
<Button size="xxl">Extra Extra Large</Button>
<Button size="full">Full Width</Button>
```

| Size | Width | Height |
|------|-------|--------|
| `xs` | 85.5 | 36 |
| `sm` | 114 | 40 |
| `md` | 171 | 48 |
| `lg` | 228 | 56 |
| `xl` | 85% of parent | 64 |
| `xxl` | 92.5% of parent | 72 |
| `full` | 100% of parent | 56 |

`xs` through `lg` are fixed widths, expressed against a 390pt reference device and
scaled to the actual screen width (on iPhone Duo, as on a 390pt wide iPhone, also when it is open). `xl`, `xxl` and `full` are **relative to the parent
container**, so a `size="full"` button inside a padded card fills the card's content
box rather than overflowing it.

`size` also accepts an object to choose width and height independently:

```tsx
<Button size={{ width: 'md', height: 'lg' }}>Medium wide, large tall</Button>
```

Each of `width` and `height` takes a size from the table above, `xl` and `xxl` included, or a number
of points, scaled like the fixed sizes: `size={{ width: 'xl', height: 48 }}`.

When no `size` is given the button defaults to `{ height: 'lg' }` — full width, 56 tall. It is 56
tall also in a parent that takes its height from its content, such as a `Content`, an `Item` or a
card, and it fills a parent of fixed height. With `size="full"` or `flex={0}` it stays 56 tall there
too. A `flex={1}` that you pass yourself leaves it without a height in a parent that takes its height
from its content. In a parent that is only as wide as its content, for example under
`alignItemsCenter`, a default button still takes all the height there is; `flex={0}` helps.

With a larger system text size the height is a minimum for a button with a label: the button grows
with its label, never below a `minHeight` prop. A `circle` button, a button without a label, a
button given a `maxHeight` prop or a percentage `minHeight`, and a button whose `style` sets
`height`, `minHeight` or `maxHeight` keep their height. A default button in a parent that takes its
height from its content does not grow; `flex={0}` lets it. The label is unchanged: it stays on one
line, and a label wider than the button ends in "...". A `loadingText` is not held to one line: it
wraps, and a button that grows grows with it, while in a button that keeps its height the lines that
do not fit are cut. At the default text size every button is exactly as the table says.

## With Icons

```tsx
<Button 
  variant="primary"
  leftIcon={{ name: 'plus', width: 20, height: 20 }}
>
  Add Item
</Button>

<Button 
  variant="primary"
  rightIcon={{ name: 'arrow-right', width: 20, height: 20 }}
>
  Continue
</Button>
```

## Loading States

```tsx
<Button
  variant="primary"
  isLoading={true}
  loadingText="Processing..."
  onPress={handleSubmit}
>
  Submit
</Button>
```

While `isLoading` is true the button shows a spinner instead of its label and ignores
presses, so a slow request cannot be submitted twice.

## Accessibility

A screen reader announces the button as a button, named by its text. While `disabled` is set the
accessibility state reports `disabled`, and while `isLoading` is true it reports `busy` (and
`disabled`, because presses are ignored). Your own `accessibilityRole`, `accessibilityLabel` and
`accessibilityState` win; the state you pass is merged with the button's own, and `disabled` always
follows whether the button can be pressed. A button that is loading without `loadingText` keeps its
label's text as its name.

A button with only an icon or an image has no text to read, so give it `accessibilityLabel`:

```tsx
<Button circle leftIcon={{ name: 'remove' }} accessibilityLabel="Remove" onPress={handleRemove} />
```

In development, a button with no `text`, no children and no `accessibilityLabel` logs a
`[rott-ui] Button:` warning. Element children do not warn: the screen reader reads their text.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `Variant` | `'primary'` | Color variant |
| `size` | `Size \| { width?: Size \| number, height?: Size \| number }` | `{ height: 'lg' }` | Button size |
| `borderWidth` | `number` | `2` for `*-outline`, none otherwise | Border width; honored on every variant |
| `borderColor` | `string` | variant color for `*-outline`, none otherwise | Border color: a theme color name or a literal color; honored on every variant |
| `backgroundColor` | `string` | variant color | Fill color: a theme color name or a literal color |
| `isLoading` | `boolean` | `false` | Shows a spinner and ignores presses |
| `loadingText` | `string` | - | Loading text |
| `color` | `string` | readable on the surface | Label, icon and spinner colour: a theme color name or a literal color |
| `fontFamily` | `FontFamily` | `'bold'` unless `fontWeight` is set | Label font [role](/docs/theming/typography#font-roles) or font name |
| `disabled` | `boolean` | `false` | Disabled state |
| `circle` | `boolean` | `false` | Circular button |
| `leftIcon` | `ButtonIconProps` | - | Left icon |
| `rightIcon` | `ButtonIconProps` | - | Right icon |
| `leftImage` | `ButtonImageProps` | - | Left image |
| `rightImage` | `ButtonImageProps` | - | Right image |
| `onPress` | `() => void` | - | Press handler |
| `accessibilityRole` | `AccessibilityRole` | `'button'` | Role read by screen readers |
| `accessibilityLabel` | `string` | the text | Name read by screen readers; needed when the button has no text |
| `accessibilityState` | `AccessibilityState` | `disabled`, `busy` from the props | Merged with the button's own state |

## Examples

### Login Button

```tsx
<Button
  size="full"
  variant="primary"
  fontSize="lg"
  leftIcon={{ name: 'user', width: 20, height: 20 }}
  onPress={handleLogin}
>
  Sign In
</Button>
```

### Delete with Confirmation

```tsx
<Button
  variant="danger"
  leftIcon={{ name: 'remove', width: 20, height: 20 }}
  onPress={() => {
    AlertDialog.show({
      title: 'Confirm Delete',
      text: 'Are you sure?',
      buttons: [
        { text: 'Cancel', variant: 'secondary' },
        { text: 'Delete', variant: 'danger', onPress: handleDelete },
      ],
    });
  }}
>
  Delete
</Button>
```
