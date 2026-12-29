---
sidebar_position: 3
title: Typography
description: "Typography in Rott UI for React Native: font sizes, font roles and weights, the bundled Public Sans and custom fonts."
---

# Typography

Rott UI provides a responsive typography system with predefined font sizes, font roles, and weights.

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

### Font Roles

Components do not name a font file. They name a **role**, and `fontFamilies` in the theme maps each role to a font. Rott UI ships two fonts, both under the SIL Open Font License and both with Turkish characters (`ş ğ ı İ ç ö ü`):

- **Public Sans** for text.
- **Bricolage Grotesque** ExtraBold for display text.

| Role | Default font | Used for |
|------|--------------|----------|
| `light` | `PublicSans-Light` | `fontWeight` 100 to 300 |
| `regular` | `PublicSans-Regular` | `fontWeight` 400 |
| `medium` | `PublicSans-Medium` | `Label` default, `fontWeight` 500 |
| `semiBold` | `PublicSans-SemiBold` | `fontWeight` 600 and `'normal'` |
| `bold` | `PublicSans-Bold` | `Button` label, `Header` title, `fontWeight` 700 and `'bold'` |
| `extraBold` | `PublicSans-ExtraBold` | `fontWeight` 800 and 900 |
| `display` | `BricolageGrotesque-ExtraBold` | Nothing by default; opt in with `fontFamily="display"` |

`display` is opt-in: no component switches to it on its own, so layouts do not shift.

### Using Font Families

```tsx
<Label text="Regular" fontFamily="regular" />
<Label text="Bold" fontFamily="bold" />
<Label text="Big headline" fontFamily="display" fontSize="3xl" />
```

A name that is not a role is used as it is, so `fontFamily="Inter-Black"` asks for the font `Inter-Black`, which must be linked to your app.

### Link the Fonts to Your App

The font files are in the package, in `node_modules/@tansuk/rott-ui/src/assets/fonts`. React Native does not load them on its own: an app that does not link them shows the system font. Link the seven `.ttf` files (`PublicSans-Light`, `-Regular`, `-Medium`, `-SemiBold`, `-Bold`, `-ExtraBold` and `BricolageGrotesque-ExtraBold`). The file name is the font name the roles use.

**With `react-native-asset`.** Copy the `.ttf` files into a folder of your project, for example `assets/fonts`, list the folder in `react-native.config.js` and run the tool:

```js title="react-native.config.js"
module.exports = {
  assets: ['./assets/fonts'],
};
```

```bash
npx react-native-asset
```

The tool copies the files into the native projects and keeps a manifest of what it linked (see its [documentation](https://github.com/unimonkiez/react-native-asset)). Check in Xcode and in the APK that the fonts arrived.

**Without copying the files.** The [example app](https://github.com/Tans-uk/rott-ui/tree/development/examples/consumer-app) in this repository points the native builds at the package folder, so the binaries exist once:

- iOS: add the seven files to the Xcode project as references (Add Files to ..., leave "Copy items if needed" off, add them to the app target's Resources), then list their names in `Info.plist`:

  ```xml title="ios/YourApp/Info.plist"
  <key>UIAppFonts</key>
  <array>
    <string>BricolageGrotesque-ExtraBold.ttf</string>
    <string>PublicSans-Bold.ttf</string>
    <string>PublicSans-ExtraBold.ttf</string>
    <string>PublicSans-Light.ttf</string>
    <string>PublicSans-Medium.ttf</string>
    <string>PublicSans-Regular.ttf</string>
    <string>PublicSans-SemiBold.ttf</string>
  </array>
  ```

- Android: copy the files into the APK's `assets/fonts` folder at build time. On Android the file name is the font name.

  ```groovy title="android/app/build.gradle"
  def rottFontsDir = layout.buildDirectory.dir("generated/rott-fonts")
  tasks.register("copyRottFonts", Copy) {
      from("${rootDir}/../node_modules/@tansuk/rott-ui/src/assets/fonts") { include "*.ttf" }
      into(rottFontsDir.map { it.dir("fonts") })
  }
  tasks.configureEach { task -> if (task.name == "preBuild") task.dependsOn("copyRottFonts") }

  android {
      sourceSets { main { assets.srcDir(rottFontsDir.get().asFile) } }
  }
  ```

Rebuild the native app after linking; Metro alone does not pick the fonts up.

### Custom Fonts

Link your own fonts the same way, then map the roles to them with `fontFamilies`. Every component follows the map, and a role you leave out keeps its default:

```typescript title="rott.config.ts"
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({
  fontFamilies: {
    medium: 'Inter-Medium',
    bold: 'Inter-Bold',
  },
} as const);
```

The keys are the roles above; the kit uses `medium` and `bold` most. You can also pass `fontFamilies` in the `RottProvider` config; `rott.config` wins per key. Mapping only some roles is fine, but then the app needs both its own fonts and the Public Sans files for the roles it left out.

For a single text, pass the font through `style`:

```tsx
<Label text="Custom font" style={{ fontFamily: 'Inter-Black' }} />
```

## Font Weights

### Using Font Weight

```tsx
<Label text="Light" fontWeight={300} />
<Label text="Regular" fontWeight={400} />
<Label text="Medium" fontWeight={500} />
<Label text="Semi bold" fontWeight="normal" />
<Label text="Bold" fontWeight="bold" />
```

### Font Weight Mapping

Without a `fontFamily`, `fontWeight` picks the role. A `Label` with neither uses `medium`. A `fontFamily` always wins over `fontWeight`.

| `fontWeight` | Role | Font |
|------|------|------|
| `100`, `200`, `300` | `light` | `PublicSans-Light` |
| `400` | `regular` | `PublicSans-Regular` |
| `500` | `medium` | `PublicSans-Medium` |
| `600`, `'normal'` | `semiBold` | `PublicSans-SemiBold` |
| `700`, `'bold'` | `bold` | `PublicSans-Bold` |
| `800`, `900` | `extraBold` | `PublicSans-ExtraBold` |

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
    fontFamily: "bold",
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
