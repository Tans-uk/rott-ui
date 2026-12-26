---
sidebar_position: 5
title: Spacing
description: "Responsive React Native spacing in Rott UI: values scale from a 390 × 844 reference device, with margin and padding props."
---

# Spacing

Rott UI provides a responsive spacing system that automatically scales based on device dimensions.

## Reference Device

All spacing is calculated relative to a 390 × 844 reference device (iPhone 12/13). To use another one, set [`referenceDevice`](/docs/theming/rott-config#reference-device).

Spacing values automatically scale on different devices to maintain consistent visual proportions.

## Common UI Props

All components support common spacing props. There is no `margin` or `padding` shorthand; set the horizontal and vertical props.

### Margins

```tsx
<Button marginTop={16}>Top Margin</Button>
<Button marginBottom={24}>Bottom Margin</Button>
<Button marginLeft={8}>Left Margin</Button>
<Button marginRight={8}>Right Margin</Button>
<Button marginHorizontal={16}>Horizontal Margin</Button>
<Button marginVertical={24}>Vertical Margin</Button>
```

### Padding

```tsx
<Content paddingTop={16}><Label text="Top Padding" /></Content>
<Content paddingBottom={24}><Label text="Bottom Padding" /></Content>
<Content paddingLeft={8}><Label text="Left Padding" /></Content>
<Content paddingRight={8}><Label text="Right Padding" /></Content>
<Content paddingHorizontal={16}><Label text="Horizontal Padding" /></Content>
<Content paddingVertical={24}><Label text="Vertical Padding" /></Content>
```

## Spacing Scale

Recommended spacing values for consistency:

| Value | Usage |
|-------|-------|
| 4 | Tiny spacing |
| 8 | Small spacing |
| 12 | Medium-small spacing |
| 16 | Medium spacing (default) |
| 24 | Large spacing |
| 32 | Extra large spacing |
| 48 | Section spacing |
| 64 | Major section spacing |

## Responsive Utilities

### Percentage-Based Sizing

`size` sets the width as a share of the parent: `xs` 10%, `sm` 25%, `md` 50%, `lg` 75%, `xl` 85%, `xxl` 92.5%, `full` 100%. For any other percentage pass it to `width`; `height` and the `min*`/`max*` props take percentages too. Other strings are ignored. [Button](/docs/components/button#sizes) has its own sizes.

```tsx
<Item size="md"><Label text="50% of the parent" /></Item>
<Item width="30%"><Label text="30% of the parent" /></Item>
```

### Pixel Normalization

Numeric size, margin and padding props are scaled to the device for you. Values in `style` are used as given:

```tsx
<Item width={200} height={100} />             // scaled
<Item style={{ width: 200, height: 100 }} />  // not scaled
```

## Layout Props

### Flex

```tsx
<Content flex={1}><Label text="Takes available space" /></Content>
<Item flex={2}><Label text="Takes 2x space" /></Item>
```

### Dimensions

```tsx
<Item width={200} height={100}><Label text="Fixed size" /></Item>
<Item size="full" height={50}><Label text="Full width" /></Item>
```

### Alignment

```tsx
<Content alignItemsCenter><Label text="Center items" /></Content>
<Content justifyContentCenter><Label text="Center content" /></Content>
<Content justifyContentSpaceBetween><Label text="Space between" /></Content>
```

## Spacing Patterns

### Form Spacing

```tsx
<Content paddingHorizontal={24}>
  <Input name="email" type="email" marginBottom={16} />
  <Input name="password" type="password" marginBottom={24} />
  <Button size="full" marginTop={8}>Submit</Button>
</Content>
```

### Card Spacing

```tsx
<Item 
  paddingHorizontal={16}
  paddingVertical={16}
  marginHorizontal={16} 
  marginVertical={8}
  borderRadius={12}
>
  <Label text="Card Title" marginBottom={8} />
  <Label text="Card content" fontSize="sm" />
</Item>
```

### List Item Spacing

```tsx
<Item 
  paddingHorizontal={16} 
  paddingVertical={12}
  marginBottom={1}
>
  <Label text="List Item" />
</Item>
```

## Border Radius

```tsx
<Item borderRadius={4}><Label text="Small radius" /></Item>
<Item borderRadius={8}><Label text="Medium radius" /></Item>
<Item borderRadius={12}><Label text="Large radius" /></Item>
<Item borderRadius={24}><Label text="Extra large radius" /></Item>
<Item borderRadius={999}><Label text="Pill shape" /></Item>
```

## Best Practices

### Do's ✅

- Use multiples of 4 or 8 for spacing
- Be consistent with spacing throughout your app
- Use the spacing scale for predictable layouts
- Test on different screen sizes

### Don'ts ❌

- Don't use arbitrary spacing values
- Don't mix different spacing systems
- Don't forget responsive considerations
- Don't use negative margins excessively

## Accessibility

- Minimum touch target: 44x44 points
- Sufficient spacing between interactive elements
- Clear visual grouping with spacing
- Consistent spacing for predictable navigation

## Next Steps

- **[Colors](/docs/theming/colors)** - Color system
- **[Typography](/docs/theming/typography)** - Font configuration
- **[rott.config.ts](/docs/theming/rott-config)** - Custom configuration
