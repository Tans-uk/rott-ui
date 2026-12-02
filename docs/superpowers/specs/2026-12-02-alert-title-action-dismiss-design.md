# Alert: title, action, close, auto-dismiss and a soft look — design

Status: awaiting approval 2026-12-02 · Target: next minor (additive) · Source: consumer feature request #8

## Intent

Consumer apps show inline banners (warning / error / locked / success) that usually have a title, a message and one
action ("Try again", "Verify"). `Alert` takes only a text and two icons, so apps hand-build these banners.

The consumer app's banners look different from today's `Alert`:
- light tone background, dark text, radius 12, bold title;
- a 250 ms entry animation;
- the `alert` role;
- tap to dismiss.

Today's `Alert` paints a solid `variant` colour with white text and radius 0. Adding only the four requested fields
would still leave the app unable to move its banners onto `Alert`. The maintainer therefore also chose a `soft`
appearance, with the same `appearance` / `tone` API as `Chip`.

## Goals / non-goals / anti-goals

- **Goals:**
  - `title`, a single `action`, a close button via `onClose`, and `autoDismissMs`.
  - `appearance: 'solid' | 'soft'` + `tone`.
  - Screen-reader support: roles, an opt-in announcement, and no auto-dismiss while a screen reader is on.
  - Entry and exit animations on dismissible banners.
- **Non-goals:**
  - Tapping the whole banner to dismiss.
  - More than one action.
  - An `outline` appearance.
  - Stacking or queueing several banners. That is the app's job, or `Notification`'s.
  - A dark theme. Colours come from tones, so a future dark palette recolours the banner.
- **Anti-goals:**
  - Any visible or behavioural change for an app that uses `Alert` today and passes none of the new props. The
    existing render path and its snapshots stay unchanged.

## Approaches

- **A. Extend `Alert` (chosen, maintainer).**
  - One component. When no new prop is given, today's render path runs untouched.
  - Otherwise a separate internal part draws the new layout.
  - The timer, reduce motion, the screen-reader state and the announcement live in small hooks.
- **B. A separate `Banner` component (rejected).**
  - It would leave two components for one job and the "which one?" question in the docs.
  - It also departs from the requested API ("add to `Alert`").

## Decisions

### Props

- All new props are optional. `AlertModel` keeps its fields:
  - `size` stays as today.
  - `variant` keeps its type (`Variant`, a theme colour name) but becomes optional (non-breaking).

| Prop | Type | Default | Notes |
|------|------|---------|-------|
| `title` | `string` | — | Bold, above the message. |
| `action` | `{text: string; onPress: () => void; testID?: string}` | — | One text button below the message. |
| `onClose` | `() => void` | — | Shows a close (X) button at the top right. The X and the auto-dismiss timer call it. |
| `autoDismissMs` | `number` | — | Calls `onClose` after this many ms. See *Dismissal*. |
| `appearance` | `'solid' \| 'soft'` | — (legacy) | When unset, colours come from `variant` as today. |
| `tone` | `TThemeTone` | see *Colours* | Only used when `appearance` is set. |
| `announce` | `boolean` | `false` | Screen readers read the title and message when the banner mounts. |
| `closeAccessibilityLabel` | `string` | i18n `COMMON.CLOSE` | Label of the X. |

### Which path renders

- **Legacy path:** none of the opt-in props below carries a real value. Falsy values stay legacy: `title=''`,
  `announce={false}`, and an `autoDismissMs` that is not a finite number > 0.
  - `tone`, `closeAccessibilityLabel` or `borderRadius` alone keep the legacy path (my call); `tone` and the label
    have no effect there.
  - Render today's markup exactly: `Item` row, `variant` background, white `Label`, left and right icons,
    `borderRadius` default 0.
  - The `alert-test-id` default testID is kept.
  - Snapshots do not change.
- **New path:** any of these is given: a non-empty `title`, a defined `action`, a defined `onClose`, an
  `autoDismissMs` that is a finite number > 0, a defined `appearance`, or `announce === true`. The new layout below
  is used.
  - `appearance` unset → the legacy colours: `variant` background and white text and icons.
  - `appearance` set → tone colours.
  - Root testID default: `alert-test-id`, as on the legacy path.
  - Radius:
    - With `appearance` set, it defaults to 12.
    - With `appearance` unset, it stays 0.
    - `borderRadius` always overrides.

### Colours (new path with `appearance`)

- **Which tone:**
  - `tone` when given.
  - Otherwise `variant`, when its string is the name of a built-in tone (`neutral`, `primary`, `success`, `warning`, `danger`, `info`) or a
    tone configured in `rott.config`.
  - Otherwise `neutral`.
- **How they resolve:** at render time with `resolveTone(tone, appearance)`, like `getChipColors`. They give the
  background and the foreground.
- **What uses the foreground:** the title, the message, the action text, the left icon and the X. Explicit
  `LabelProps` / `IconProps` the app passes still override.

### Layout (new path)

```
┌──────────────────────────────────────┐
│ ⚠  Connection lost               ✕  │
│    The record could not be sent.     │
│    Try again                         │
└──────────────────────────────────────┘
```

- **Row:**
  - The left icon, if any.
  - A column that takes the remaining width: `title` (bold), the message (`text`), and `action`, top to bottom.
  - The X at the top right.
  - Padding 16 horizontal, 12 vertical; gap 12 between the icon, the column and the X.
- **Action:**
  - A bold text button in the foreground colour, `accessibilityRole="button"`, with its own `testID` (default
    `alert-action`).
  - Its touch target is at least 44pt tall; use `hitSlop` or a minimum height so the banner does not grow more than
    needed.
  - Pressing it does **not** call `onClose`; the app decides.
- **X:**
  - The `remove-big` icon (the same as `Modal`'s close button), 20pt, in the foreground colour.
  - Touch target at least 44×44.
  - `accessibilityRole="button"`, labelled with `closeAccessibilityLabel`, testID `alert-close`.
- **`rightIcon` together with `onClose`:** both want the same place. The X wins, `rightIcon` is not drawn, and a
  one-time `__DEV__` `console.warn` is logged.
- **`text` stays required:** it is the message; the request lists no message-less variant.

### Dismissal

- **The parent owns visibility.** The X and the timer only call `onClose`; the parent removes the banner.
- **`autoDismissMs`:**
  - A finite number > 0 starts a timer on mount that calls `onClose` once.
  - The timer restarts when `autoDismissMs` changes.
  - It is cleared on unmount.
  - `0`, a negative or a non-finite value means no timer.
- **Without `onClose`:** `autoDismissMs` does nothing and logs a one-time `__DEV__` warning.
- **Screen reader on:** while VoiceOver or TalkBack is on (`AccessibilityInfo.isScreenReaderEnabled`, plus the
  `screenReaderChanged` event), the timer does not run. The banner stays until the X or the parent removes it.
  - **Until the first check resolves:** the state is unknown, and the timer does not start before
    `isScreenReaderEnabled` has answered. Tests flush that promise (my call).
  - **No timeout fallback:** if the check never settles the timer never starts. A fallback could dismiss a banner
    under VoiceOver, which this section forbids. Test setups that stub `isScreenReaderEnabled` must resolve.
  - **Only when it can matter:** the hook queries and subscribes only when `autoDismissMs` is valid and `onClose`
    is set; other banners make no native call.
  - **If the screen reader turns on while the timer runs:** the timer is cancelled (my call).
  - **If the screen reader turns off while the banner is showing:** a fresh, full-length timer starts (my call).

### Animation

- **Which banners:** only banners with `onClose` animate (`entering` / `exiting` are undefined otherwise). The
  new-layout root is always the same animated view, so adding or removing `onClose` later does not remount the
  banner or its text. The legacy path stays exactly as today.
- **Motion:**
  - Entry: fade plus a small slide down, 200 ms. This is the library's standard duration, as in TabWidget, and sits
    inside the request's 150–300 ms range; the consumer's own banner uses 250 ms (my call).
  - Exit: fade, 200 ms.
  - Both use Reanimated layout animations (`entering` / `exiting`) on the banner's root, so the exit plays when the
    parent unmounts it.
- **Reduce motion:** when it is on, there is no animation. Use the existing `useReduceMotion` pattern; move the hook
  to a shared place if it is reused.

### Accessibility

- **Root roles:**
  - New path: the root has `accessibilityRole="alert"`.
  - Legacy path: unchanged.
- **`announce`:**
  - When `true`, on mount the title and message are announced with `AccessibilityInfo.announceForAccessibility`
    on both iOS and Android. There is no live region.
  - Only once per mount; later text changes are not announced (my call).
  - **Announced string:** `title` and the message joined with `". "`. The message is `text`, or `text.text` when
    `text` is `LabelProps`.
- **Reanimated:** Reanimated is already a peer dependency used by other components, so importing it in `Alert` adds
  nothing new. The legacy path renders no animated view.
- **Focus:** the action and the X are separate focusable buttons. The text column is read as one element.

### i18n

- Add `COMMON.CLOSE` to the library's `en-US.json` ("Close") and `tr-TR.json` ("Kapat").

## Tests

Unit tests next to `Alert.test.tsx`, with Jest and Testing Library.

- **Legacy:** the existing snapshot and tests pass unchanged; a render with no new props matches today's tree.
- **Content:**
  - `title` renders; `action` renders and calls `onPress`.
  - Pressing the action does not call `onClose`.
- **The X:**
  - Shown only with `onClose`; calls it.
  - Label from i18n and from `closeAccessibilityLabel`.
  - `rightIcon` is hidden with a warning.
- **Timer:**
  - Calls `onClose` once after `autoDismissMs` (fake timers).
  - Restarts on change, cleared on unmount.
  - Ignored for 0 / negative / NaN.
  - Warns without `onClose`.
  - Does not run while the screen reader is on; starts when it turns off.
- **Colours:**
  - `soft` / `solid` from `tone`.
  - Tone derived from `variant`.
  - An unknown variant falls back to `neutral`.
  - Without `appearance`, the legacy colours are used.
- **Radius defaults:** 12 with `appearance`, 0 without; `borderRadius` overrides.
- **Accessibility:** roles; `announce` calls `announceForAccessibility` once on iOS and on Android, and sets no live region.
- **Animation:** `entering` / `exiting` only with `onClose`; none when reduce motion is on.
- **E2E:** none. The maintainer's rule is unit tests plus `tsc` and lint.

## Docs and example

- **Docs:** `docs/docs/components/alert.md` and its TR mirror. Document:
  - the new props;
  - soft and solid;
  - the parent-owned dismissal pattern, with a `useState` example;
  - the screen-reader rule for `autoDismissMs`.
- **Example app:** an Alert scenario screen with:
  - legacy;
  - soft per tone;
  - title + action + close;
  - auto-dismiss.

## Left to the builder

- The file split inside `src/features/Alert/`, following the Chip and TabWidget layout (e.g. `AlertContent`,
  `getAlertColors`, `useAutoDismiss`, `useScreenReaderEnabled`).
- Exact font sizes, following `Label` defaults:
  - title and action bold;
  - the message at today's size.
