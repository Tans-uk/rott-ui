---
sidebar_position: 1
title: Theming Overview
description: "How type-safe theming works in Rott UI: set colors, typography and spacing once for your whole React Native app."
---

# Theming Overview

Rott UI provides a powerful, type-safe theming system that allows you to customize colors, typography, spacing, and more throughout your entire application.

## Theming Philosophy

Rott UI's theming system is designed around these principles:

1. **Type-Safe**: Full TypeScript support with autocomplete
2. **Centralized**: Configure once, use everywhere
3. **Flexible**: Override at component level when needed
4. **Responsive**: Automatic scaling based on screen size
5. **Consistent**: Shared design tokens across all components

## Theme Configuration

There are two ways to configure your theme:

### 1. RottProvider Config (Runtime)

Pass configuration directly to `RottProvider`:

```tsx
import { RottProvider, defaultThemeConfig } from '@tansuk/rott-ui';

<RottProvider
  config={{
    ...defaultThemeConfig,
    colors: {
      ...defaultThemeConfig.colors,
      primary: '#FF0000',
      secondary: '#00FF00',
    },
  }}
>
  <YourApp />
</RottProvider>
```

A colour given here replaces the built-in one unless your `rott.config` changes that colour itself; see [Colours from RottProvider](./colors.md#colours-from-rottprovider). Components read the theme while they render, so a change made while the app runs shows only where something renders again. To apply it everywhere at once, change the `key` of `RottProvider`.

### 2. rott.config.ts (Compile-Time)

Create a `rott.config.ts` file for type-safe theming with autocomplete:

```tsx title="rott.config.ts"
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({
  colors: {
    brandPrimary: '#123456',
    brandAccent: '#ff00aa',
    customButton: '#00ff00',
  },
} as const);
```

Then use your custom colors with full autocomplete:

```tsx
<Button variant="brandPrimary">Primary Button</Button>
<Button variant="customButton">Custom Button</Button>
```

[Learn more about rott.config.ts →](/docs/theming/rott-config)

## Theme Structure

The theme configuration includes:

### Colors

Define your color palette with semantic names:

```typescript
colors: {
  // Brand colors
  primary: '#a33c08',
  secondary: '#eba75e',
  
  // Semantic colors
  danger: '#d11f3a',
  success: '#1c8236',
  warning: '#e0a100',
  info: '#2870b5',
  
  // Neutral colors
  'grey-900': '#1f1915',
  'grey-800': '#33291f',
  'grey-200': '#a2968a',
  'grey-100': '#f3eee7',
  white: '#ffffff',
  black: '#111111',
  
  // Custom colors
  brandPrimary: '#your-color',
}
```

[Learn more about colors →](/docs/theming/colors)

### Typography

Configure font sizes and the font behind each [role](/docs/theming/typography#font-roles):

```typescript
fontSizes: {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 24,
  xxxl: 36,
},

fontFamilies: {
  medium: 'YourFont-Medium',
  bold: 'YourFont-Bold',
}
```

[Learn more about typography →](/docs/theming/typography)

### Spacing

Spacing values are written for a 390 × 844 reference device and scaled to the actual device dimensions. [Change it](/docs/theming/rott-config#reference-device) if your designs use another size.

[Learn more about spacing →](/docs/theming/spacing)

## Using Theme Values

### In Components

All components accept theme variants:

```tsx
<Button variant="primary">Primary</Button>
<Label variant="danger">Error</Label>
<Icon name="star" variant="warning" />
```

### Custom Colors

Override colors at component level:

```tsx
<Button 
  backgroundColor="#123456"
  color="white"
>
  Custom Button
</Button>
```

### Common UI Props

All components support common styling props:

```tsx
<Button
  marginTop={16}
  marginBottom={24}
  paddingHorizontal={32}
  borderRadius={12}
  backgroundColor="primary"
>
  Styled Button
</Button>
```

## Accessing Theme

Use the theme in your custom components:

```tsx
import { theme } from '@tansuk/rott-ui';

function MyComponent() {
  return (
    <View style={{ backgroundColor: theme.colors.primary }}>
      <Text style={{ fontSize: theme.fontSizes.lg }}>
        Custom Component
      </Text>
    </View>
  );
}
```

## Best Practices

### Do's ✅

- Use semantic color names (danger, success, warning)
- Define custom colors in rott.config.ts for autocomplete
- Use theme font sizes for consistency
- Leverage common UI props for spacing

### Don'ts ❌

- Don't hardcode colors in components
- Don't mix different spacing systems
- Don't override theme values without good reason
- Don't forget to test in both light and dark modes

## Next Steps

- **[Colors](/docs/theming/colors)** - Complete color system guide
- **[Typography](/docs/theming/typography)** - Font configuration
- **[Spacing](/docs/theming/spacing)** - Responsive spacing system
- **[rott.config.ts](/docs/theming/rott-config)** - Type-safe configuration
