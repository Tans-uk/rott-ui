---
sidebar_position: 2
title: Alert
description: "Alert is a React Native banner for short messages, with an optional title, action button, close button and auto-dismiss."
---

# Alert

`Alert` is a banner for short messages. In its basic form it is a coloured bar with a message and optional icons. With a title, an action button, a close button, auto-dismiss or a soft appearance it becomes a full notification banner.

## Features

- Solid or soft appearance, coloured by a theme tone
- Optional bold title above the message
- Optional action button under the message
- Close button and timed auto-dismiss, both owned by the parent
- Screen reader announcement on request
- Left and right icons

## Import

```tsx
import { Alert } from '@tansuk/rott-ui';
```

## Basic Usage

Without any of the props listed under [Opting into the new layout](#new-layout), `Alert` renders exactly as before: a bar with the variant colour as background, square corners, and text and icons in the colour that is readable on it: white on most variants, dark on `secondary` and `warning`. A `variant` or `color` that you set on the text or an icon wins.

```tsx
<Alert size="full" text="This is an alert message" variant="info" />
```

`variant` is a theme colour name (or a literal colour). When it is omitted the `primary` colour is used. `size` is required by the type and is passed to the container as a width preset; `'full'` fills the parent.

```tsx
<Alert size="full" text="Success message" variant="success" />
<Alert size="full" text="Warning message" variant="warning" />
<Alert size="full" text="Error message" variant="danger" />
```

## With Icons

Icon names are keys of the theme `icons` map.

```tsx
<Alert
  size="full"
  text="Please verify your email address"
  variant="warning"
  leftIcon={{ name: 'warning-circle' }}
/>

<Alert
  size="full"
  text="Failed to load data. Please try again."
  variant="danger"
  leftIcon={{ name: 'warning-error' }}
/>
```

## Opting into the new layout {#new-layout}

Setting any of a non-empty `title`, `action`, `onClose`, an `autoDismissMs` greater than 0, `appearance` or `announce={true}` switches the banner to the new layout: title, action and close button, 12 pt vertical padding and a 12 pt gap between the parts. Colours stay as before (the `variant` colour, with readable text) until you also set `appearance`, which switches to tone-based colours and a default corner radius of 12. `tone` alone does not switch the layout and only has an effect together with `appearance`. Falsy values do not switch it: `title=""`, `announce={false}` and `autoDismissMs={0}` (or any value that is not a finite number greater than 0) keep the original layout. Alerts that set none of these props are unchanged.

## Appearance and tone {#appearance-and-tone}

`appearance` picks between a **soft** banner (light tone background, dark tone text) and a **solid** banner (strong tone background, contrasting text). The colours come from a [theme tone](/docs/theming/rott-config#tones).

The tone is `tone` when given, otherwise `variant` when it names a tone (`neutral`, `primary`, `success`, `warning`, `danger`, `info` or a tone from your `rott.config`), otherwise `neutral`.

```tsx
<Alert size="full" appearance="soft" tone="success" text="Your changes have been saved" />
<Alert size="full" appearance="soft" tone="warning" text="Please verify your email address" />
<Alert size="full" appearance="solid" tone="danger" title="Payment failed" text="Your card was declined." />
```

With an `appearance` the corner radius defaults to 12. Without one it is 0. Set `borderRadius` to override either default.

## Title and action

```tsx
<Alert
  size="full"
  appearance="soft"
  tone="info"
  leftIcon={{ name: 'information-circle' }}
  title="Update available"
  text="A new version is ready to install."
  action={{ text: 'Update now', onPress: startUpdate }}
/>
```

The action is a button under the message with a 44 pt touch target. Its testID defaults to `alert-action`; set `action.testID` to change it. Pressing it does **not** call `onClose`.

## Close button and dismissal {#dismissal}

`Alert` never removes itself. When `onClose` is set it draws a close button (the `remove-big` icon, testID `alert-close`) and the parent decides what to do, usually by no longer rendering the banner:

```tsx
const [visible, setVisible] = useState(true);

{visible && (
  <Alert
    size="full"
    appearance="soft"
    tone="success"
    text="Profile saved"
    onClose={() => setVisible(false)}
    autoDismissMs={4000}
  />
)}
```

- The close button's accessibility label is the translated "Close" / "Kapat". Pass `closeAccessibilityLabel` to override it.
- `rightIcon` is **not drawn** when `onClose` is set, because the close button takes its place. In development a warning is logged once.
- The exit animation plays when the Alert element itself is unmounted. Render it conditionally and directly (`{visible && <Alert ... />}`), not inside a wrapper that is removed with it.
- Only banners with `onClose` animate: a 200 ms fade and slide in, and a 200 ms fade out when the parent removes them. The OS "reduce motion" setting is honoured.

### Auto-dismiss {#auto-dismiss}

`autoDismissMs` calls `onClose` after that many milliseconds.

- The timer only runs for a finite `autoDismissMs` greater than 0; any other value is ignored by the timer.
- It needs `onClose`. Without it nothing happens and a warning is logged in development.
- **It waits while a screen reader is on.** A timed banner would vanish before the user could read it. The timer does not start while VoiceOver or TalkBack is active, nor before the app has learned whether one is. If the screen reader is turned off, the full delay starts again from zero. The check uses `AccessibilityInfo.isScreenReaderEnabled` and is only made for banners that can auto-dismiss (a valid `autoDismissMs` plus `onClose`). If it never settles the timer never starts, on purpose, so a banner is never dismissed under a screen reader. A test setup that stubs `isScreenReaderEnabled` must return a promise that resolves.

## Announcements {#announce}

Set `announce` to have the banner read out when it appears. The string "title. message" is announced once on mount on iOS and Android, through `AccessibilityInfo.announceForAccessibility`. Later text changes are not announced. Without `announce` there is no explicit announcement (the banner still has the `alert` role).

## Outer layout props {#layout-props}

`Alert` also accepts the outer-layout props `marginTop`, `marginBottom`, `marginLeft`, `marginRight`, `marginVertical`, `marginHorizontal`, `flex` and `position`. They apply to the banner itself, in both the original and the new layout.

```tsx
<Alert size="full" text="Saved" variant="success" marginBottom={16} />
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `text` | `string \| LabelProps` | - | Message. A `LabelProps` object is passed to the message `Label`. |
| `variant` | `Variant` | `'primary'` colour | Theme colour of the legacy bar. Also the tone when it names one and `tone` is not set. |
| `size` | `Size` | required | Width preset passed to the container; `'full'` fills the parent. |
| `leftIcon` | `IconProps` | - | Icon before the text. |
| `rightIcon` | `IconProps` | - | Icon after the text. Not drawn when `onClose` is set. |
| `title` | `string` | - | Bold line above the message. |
| `action` | `{ text, onPress, testID? }` | - | Button under the message. testID defaults to `alert-action`. |
| `onClose` | `() => void` | - | Shows the close button (`alert-close`) and enables the animations. |
| `autoDismissMs` | `number` | - | Calls `onClose` after this delay. Waits while a screen reader is on. |
| `appearance` | `'solid' \| 'soft'` | - | Tone-based colours. Radius becomes 12. |
| `tone` | `TThemeTone` | `variant` if a tone, else `'neutral'` | Tone used with `appearance`. |
| `announce` | `boolean` | `false` | Announce the banner to screen readers. |
| `closeAccessibilityLabel` | `string` | "Close" / "Kapat" | Accessibility label of the close button. |
| `borderRadius` | `number` | `12` with `appearance`, `0` without | Corner radius. |
| `testID` | `string` | `'alert-test-id'` | Root testID. |
