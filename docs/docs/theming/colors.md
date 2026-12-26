---
sidebar_position: 2
title: Colors
description: "The Rott UI color system for React Native: default Rottweiler palette, tones, dark surfaces, outline and custom colors."
---

# Colors

Rott UI provides a comprehensive color system with semantic naming and support for custom colors.

## Default Color Palette

The default palette comes from the coat of a Rottweiler: rust, tan and warm blacks. Components read these colours by name, so you change one in `rott.config.ts` and every component follows. To keep the previous (cyan and yellow) palette, see [Keep the previous colours](/docs/release-notes#keep-the-previous-colours).

### Brand Colors

```tsx
<Button variant="primary">Primary</Button>      // #A33C08 (Rust)
<Button variant="secondary">Secondary</Button>  // #EBA75E (Tan)
```

### Semantic Colors

```tsx
<Button variant="danger">Danger</Button>    // #D11F3A (Red)
<Button variant="success">Success</Button>  // #1C8236 (Green)
<Button variant="warning">Warning</Button>  // #E0A100 (Amber)
<Button variant="info">Info</Button>        // #2870B5 (Blue)
<Button variant="mint">Mint</Button>        // #187A5A (Mint)
```

### Neutral Colors

```tsx
<Button variant="grey-900">Dark Grey</Button>   // #1F1915
<Button variant="grey-800">Grey</Button>        // #33291F
<Button variant="grey-200">Light Grey</Button>  // #A2968A
<Button variant="grey-100">Lightest</Button>    // #F3EEE7
<Button variant="white">White</Button>          // #FFFFFF
<Button variant="black">Black</Button>          // #111111
```

### Tones

[Tones](/docs/theming/rott-config#tones) are built from the `-100` (background), `-800` (foreground) and `-700` (solid background) colours:

| Tone | `-100` | `-800` | `-700` |
|------|--------|--------|--------|
| `primary` | `#F8E2D4` | `#7A2C05` | `#A33C08` |
| `success` | `#D1FAE5` | `#065F46` | `#047857` |
| `warning` | `#FDF1BF` | `#634A00` | `#856300` |
| `danger` | `#FFE3E7` | `#97122B` | `#B8142F` |
| `info` | `#DBEAFE` | `#1E40AF` | `#1D4ED8` |

### Notification Colors

All four toast colours come from the theme, so you can change them in `colors`:

| Color | Default |
|-------|---------|
| `success-notification` | `#5CC98A` |
| `danger-notification` | `#D15E53` |
| `warning-notification` | `#FFAD32` |
| `info-notification` | `#4DAFEA` |

### Dark Surfaces {#dark-surfaces}

`Container` is `grey-800` (`#33291F`) by default, and `primary` (`#A33C08`) is dark: `primary-outline`, and primary-coloured text or icons, reach only about 2.2:1 on it (the previous cyan primary reached about 2.8:1 on the previous `grey-800`). On a dark surface use a solid `primary` button (white text on rust is 6.5:1) or `secondary-outline`, which is tan (`#EBA75E`) and reaches about 6.9:1.

```tsx
<Button variant="primary">Save</Button>
<Button variant="secondary-outline">Cancel</Button>
```

### Text on a Colour

Text, icons and spinners on a coloured surface take a colour that stays readable on it (at least 4.5:1) on `primary`, `secondary`, `danger`, `success`, `warning`, `info`, `mint`, `white`, `grey-100`, `grey-900` and `grey-800`. On `secondary`, `warning`, `white` and `grey-100` they are `grey-900`; on the others they are `white`. Light tones such as `primary-100`, and `grey-200`, get white text, which is not readable there: pass the text's own `variant` or `color`. This applies to `Button` (label, icons and spinner), `Alert`, `InputValidation` and `Header` when their background is a built-in colour. A `Header` keeps white content with `backgroundColor="transparent"`, with an `*-outline` background (transparent too), with `defaultBackgroundColor` (the bar is `grey-800`) and with a literal colour. An explicit `color`, `variant` or icon `variant` always wins.

### Outline Variants

All colors have outline variants with transparent backgrounds:

```tsx
<Button variant="primary-outline">Primary Outline</Button>
<Button variant="secondary-outline">Secondary Outline</Button>
<Button variant="danger-outline">Danger Outline</Button>
<Button variant="success-outline">Success Outline</Button>
```

### Alpha Variants

Semi-transparent colors for overlays:

```tsx
<Item backgroundColor="neutral-alpha-900"><Label text="90% opacity" /></Item>
<Item backgroundColor="neutral-alpha-700"><Label text="75% opacity" /></Item>
<Item backgroundColor="neutral-alpha-400"><Label text="40% opacity" /></Item>
<Item backgroundColor="neutral-alpha-200"><Label text="15% opacity" /></Item>
<Item backgroundColor="neutral-alpha-100"><Label text="10% opacity" /></Item>
```

## Custom Colors

Add custom colors via `rott.config.ts`:

```typescript title="rott.config.ts"
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({
  colors: {
    // Your custom colors
    brandPrimary: '#123456',
    brandSecondary: '#654321',
    accentPurple: '#9b59b6',
    accentOrange: '#e67e22',
    
    // Dark mode variants
    darkBackground: '#1a1a1a',
    darkSurface: '#2a2a2a',
    
    // Component-specific
    buttonPrimary: '#a33c08',
    buttonSecondary: '#eba75e',
    inputBorder: '#e0e0e0',
    inputFocus: '#a33c08',
  },
} as const);
```

Then use with autocomplete:

```tsx
<Button variant="brandPrimary">Brand Button</Button>
<Label variant="accentPurple">Purple Text</Label>
<Item backgroundColor="darkBackground"><Label text="Dark Item" /></Item>
<Item borderWidth={1} borderColor="inputBorder"><Label text="Bordered Item" /></Item>
```

### Colours from RottProvider {#colours-from-rottprovider}

`RottProvider` `config.colors` sets colours while the app runs, for example from a setting the user picks. It can replace a built-in colour and add new names:

```tsx
<RottProvider config={{ colors: { primary: '#2F6B3A', brandX: '#ABCABC' } }}>
  <YourApp />
</RottProvider>
```

Precedence per name: the theme's palette (the library defaults, or the `colors` of your `rott.config` when it defines them), then `config.colors`, then the `rott.config` colours that differ from the defaults (`rott.config` wins). A `rott.config` entry that is the same string as the default does not count, so a config that spreads `defaultThemeConfig.colors` does not block the provider; the same colour written another way (`#A33C08` for `rgba(163, 60, 8, 1)`) does count. A `config.colors` entry whose value is `undefined` is ignored. A `rott.config` with its own `colors` still replaces the default palette, so names it leaves out stay missing unless `config.colors` adds them (see [rott.config](./rott-config.md)).

:::note A live change shows where something renders again
Components read the theme while they render. When `config.colors` changes, a component shows the new colour the next time it renders; one that does not render again keeps the old colour. To apply a change everywhere at once, change the `key` of `RottProvider`: React mounts its content again, which also resets the state inside it.
:::

## Color Usage in Components

### Button

```tsx
<Button variant="primary">Primary</Button>
<Button variant="danger">Delete</Button>
<Button variant="success">Confirm</Button>
<Button backgroundColor="brandPrimary" color="white">Custom</Button>
```

### Label

```tsx
<Label text="Title" variant="grey-900" />
<Label text="Error" variant="danger" />
<Label text="Success" variant="success" />
```

### Icon

```tsx
<Icon name="star" variant="warning" />
<Icon name="tick" variant="success" />
<Icon name="remove-big" variant="danger" />
```

### Alert

```tsx
<Alert size="full" variant="danger" text="Error message" />
<Alert size="full" variant="success" text="Success message" />
<Alert size="full" variant="warning" text="Warning message" />
<Alert size="full" variant="info" text="Info message" />
```

## Color Utilities

### themeConfig

Read a color value by name. Read it while rendering, because `RottProvider` updates `themeConfig`:

```tsx
import { themeConfig } from '@tansuk/rott-ui';

function Banner() {
  return <View style={{ backgroundColor: themeConfig.colors.primary }} />;
}
```

### resolveTone

Get a matching background and text color for a [tone](/docs/theming/rott-config#tones):

```tsx
import { resolveTone } from '@tansuk/rott-ui';

const { background, foreground } = resolveTone('success', 'solid');
```

## Accessibility

Ensure sufficient color contrast for accessibility:

- **Normal text**: 4.5:1 contrast ratio
- **Large text**: 3:1 contrast ratio
- **Interactive elements**: 3:1 contrast ratio

Not every default color meets these on white. See [Color Contrast](/docs/guides/accessibility#color-contrast) for the ratios.

## Best Practices

### Do's ✅

- Use semantic colors (danger for errors, success for confirmations)
- Define brand colors in rott.config.ts
- Test colors in both light and dark modes
- Ensure sufficient contrast for accessibility

### Don'ts ❌

- Don't use too many custom colors (keep it consistent)
- Don't hardcode hex values in components
- Don't forget to test with colorblind users
- Don't use color as the only indicator (add icons/text)

## Next Steps

- **[Typography](/docs/theming/typography)** - Font configuration
- **[Spacing](/docs/theming/spacing)** - Spacing system
- **[rott.config.ts](/docs/theming/rott-config)** - Complete configuration guide
