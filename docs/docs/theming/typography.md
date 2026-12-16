---
sidebar_position: 3
title: Typography
description: Font sizes, families, and weights
---

# Typography

Rott UI provides a responsive typography system with predefined font sizes, families, and weights.

## Font Sizes

### Predefined Sizes

```tsx
<Label text="Extra Small" fontSize="xs" />   // 10px
<Label text="Small" fontSize="sm" />          // 12px
<Label text="Medium" fontSize="md" />         // 14px (default)
<Label text="Large" fontSize="lg" />          // 16px
<Label text="Extra Large" fontSize="xl" />    // 18px
<Label text="2X Large" fontSize="xxl" />      // 24px
<Label text="3X Large" fontSize="xxxl" />     // 36px
```

### Responsive Sizing

Font sizes automatically adjust for small screens (< 380px width):

| Size | Normal | Small Screen |
|------|--------|--------------|
| xs | 10px | 8px |
| sm | 12px | 10px |
| md | 14px | 12px |
| lg | 16px | 14px |
| xl | 18px | 16px |
| xxl | 24px | 22px |
| xxxl | 36px | 34px |

### Configured font-size tokens

`fontSize` also accepts any token defined in your [`rott.config.ts`](/docs/theming/rott-config) `fontSizes` map (for example `2xl`, `3xl`, or your own custom keys), plus any numeric value. Tokens you define there resolve at runtime, and overriding a built-in key (e.g. `md`) in `fontSizes` updates it everywhere `Label` is used. Built-in keys keep their responsive small-screen sizing.

### Custom Font Sizes

Override at component level:

```tsx
<Label text="Custom Size" style={{ fontSize: 20 }} />
```

## Font Families

### Default Fonts

Rott UI uses the Markpro font family by default:

- `Markpro-ExtraLight`
- `Markpro-Light`
- `Markpro-Book`
- `Markpro`
- `Markpro-Medium` (default of `Label`)
- `Markpro-Bold`
- `Markpro-Heavy`
- `Markpro-Black`

### Using Font Families

```tsx
<Label text="Book" fontFamily="Markpro-Book" />
<Label text="Bold" fontFamily="Markpro-Bold" />
<Label text="Medium" fontFamily="Markpro-Medium" />
```

### Custom Fonts

Link your fonts to the app, then map the Markpro faces to them with `fontFamilies`. Every component follows the map, and a face you leave out stays Markpro:

```typescript title="rott.config.ts"
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({
  fontFamilies: {
    'Markpro-Medium': 'Inter-Medium',
    'Markpro-Bold': 'Inter-Bold',
  },
} as const);
```

The keys are the faces listed above; the kit uses `Markpro-Medium` and `Markpro-Bold` most. You can also pass `fontFamilies` in the `RottProvider` config; `rott.config` wins per key.

For a single text, pass the font through `style`:

```tsx
<Label text="Custom font" style={{ fontFamily: 'Inter-Black' }} />
```

## Font Weights

### Using Font Weight

```tsx
<Label text="Light" fontWeight={400} />
<Label text="Book" fontWeight={500} />
<Label text="Medium" fontWeight="normal" />
<Label text="Bold" fontWeight="bold" />
```

### Font Weight Mapping

Without a `fontFamily`, `fontWeight` picks the Markpro face:

| `fontWeight` | `fontFamily` |
|------|------|
| `100`, `200`, `300` | `Markpro-ExtraLight` |
| `400` | `Markpro-Light` |
| `500` | `Markpro-Book` |
| `600`, `'normal'` | `Markpro-Medium` |
| `700`, `'bold'` | `Markpro-Bold` |
| `800` | `Markpro-Heavy` |
| `900` | `Markpro-Black` |

## Typography Scale

### Headings

```tsx
<Label text="H1 Heading" fontSize="xxxl" fontWeight="bold" />
<Label text="H2 Heading" fontSize="xxl" fontWeight="bold" />
<Label text="H3 Heading" fontSize="xl" fontWeight="bold" />
<Label text="H4 Heading" fontSize="lg" fontWeight="bold" />
```

### Body Text

```tsx
<Label text="Body Large" fontSize="lg" />
<Label text="Body Medium" fontSize="md" />
<Label text="Body Small" fontSize="sm" />
```

### Captions

```tsx
<Label text="Caption" fontSize="xs" variant="grey-800" />
```

## Letter Spacing

Add custom letter spacing:

```tsx
<Label text="Tight" letterSpacing={-0.5} />
<Label text="Normal" letterSpacing={0} />
<Label text="Wide" letterSpacing={2} />
```

## Text Styles

### Emphasis

```tsx
<Label text="Bold Text" fontWeight="bold" />
<Label text="Medium Text" fontWeight={600} />
<Label text="Light Text" fontWeight={400} />
```

### Alignment

```tsx
<Label text="Left" style={{ textAlign: 'left' }} />
<Label text="Center" textCenter />
<Label text="Right" style={{ textAlign: 'right' }} />
```

### Truncation

```tsx
<Label 
  text="Long text that will be truncated with ellipsis"
  numberOfLines={1}
/>
```

## Typography in Components

### Button

```tsx
<Button fontSize="lg" fontWeight="bold">
  Large Bold Button
</Button>
```

### Input

```tsx
<Input
  name="email"
  type="email"
  label={{
    text: "Email",
    size: "lg",
    fontFamily: "Markpro-Bold",
  }}
/>
```

## Best Practices

### Do's ✅

- Use the predefined font scale for consistency
- Use semantic sizes (lg for headings, md for body)
- Test typography on different screen sizes
- Ensure readable line heights

### Don'ts ❌

- Don't use too many font sizes on one screen
- Don't use extreme letter spacing
- Don't mix too many font families
- Don't forget to test on small devices

## Accessibility

- Minimum font size: 12px for body text
- Sufficient line height: 1.5 for body text
- Clear hierarchy with size and weight
- Good contrast ratios

## Next Steps

- **[Colors](/docs/theming/colors)** - Color system
- **[Spacing](/docs/theming/spacing)** - Spacing system
- **[rott.config.ts](/docs/theming/rott-config)** - Custom configuration
