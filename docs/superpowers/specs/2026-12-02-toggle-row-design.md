# ToggleRow: a settings row with description, locked state and a full-row press — design

Status: awaiting approval 2026-12-02 · Target: next minor (additive) · Source: consumer feature request #9

## Intent

Consumer settings screens (notification channels, security options) list on/off rows. Some rows have a short
description under the title, and some are mandatory: the user may see them but not change them ("Required").

`ToggleInput` cannot serve these rows today:
- It is a composite: when switched on, an `Input` appears below it (`disabledInput` defaults to `true`).
- It has a fixed width of 342 and an `xl` title.
- Only a string title is pressable; the rest of the row is not.
- `Toggle` has no `switch` role or `accessibilityState`, and looks the same when disabled.

So the consumer app hand-builds its own row with React Native's `Switch` (`PreferenceToggleRow`: min height 44,
`sm` title, full width, `disabled` for mandatory channels, descriptions as separate labels outside the row).

## Goals / non-goals / anti-goals

- **Goals:**
  - A new `ToggleRow` component: a full-width settings row that can replace the consumer's `PreferenceToggleRow`.
  - `description`, `locked` + `lockedLabel`, and `pressableRow` (default `true`) on `ToggleRow` and `ToggleInput`.
  - `Toggle` gains a `size` prop (`'md'` today's 64×32, default; `'sm'` smaller) and real accessibility.
- **Non-goals:**
  - A callback for pressing a locked row (`onLockedPress`). Pressing it does nothing (maintainer).
  - Grouped-card containers. The app wraps rows in its own card; `bottomSeparator` draws the line between rows.
  - Changing `ToggleInput`'s input-reveal behaviour, width or title size.
- **Anti-goals:**
  - Any visual change for an app that uses `Toggle` or `ToggleInput` today with none of the new props, apart from two
    the maintainer chose: the wider press area (below) and a dimmed switch when `disabled` (today a disabled switch
    looks enabled; treated as a bug fix). Sizes, colours, spacing and the input reveal stay as they are.

## Approaches

- **A. Extend `ToggleInput` only (rejected).** No new component, but a plain row would need `disabledInput={false}`,
  and the fixed 342 width and `xl` title would stay or change for everyone.
- **B. A new `ToggleRow`; `ToggleInput` delegates its top row to it (chosen, maintainer).** One component with one job;
  `ToggleInput` keeps its defaults and gets the same new props by forwarding them.
- **C. A switch slot on `CommonItem` (rejected).** Same look as list rows, but adds a third mode next to `CommonItem`'s
  selection, chevron and `onPress` logic.

## Decisions

### `ToggleRow` props

| Prop | Type | Default | Notes |
|------|------|---------|-------|
| `title` | `string \| LabelProps \| ReactNode` | — (required) | The row's name. |
| `description` | `string \| LabelProps \| ReactNode` | — | Under the title. |
| `checked` | `boolean` | `false` | Controlled value. |
| `onToggle` | `(checked: boolean) => void` | — | Called with the new value. |
| `disabled` | `boolean` | `false` | Dimmed; presses do nothing. |
| `locked` | `boolean` | `false` | `disabled` + a lock icon (+ badge). |
| `lockedLabel` | `string` | — | Shown as a badge next to the title, only when `locked`. |
| `pressableRow` | `boolean` | `true` | The whole row toggles. `false`: only the switch does. |
| `toggleSize` | `'sm' \| 'md'` | `'sm'` | Passed to `Toggle`. |
| `bottomSeparator` | `boolean` | `false` | A hairline under the row, same as `ToggleInput`'s. |
| `leftIcon` / `rightIcon` | as `ToggleInput` | — | Same slots and behaviour as `ToggleInput` today (needed for the delegation). |
| `size` | as `ToggleInput` | — | Sizes the icon slots, as `ToggleInput` does today. |
| `accessibilityLabel` | `string` | title text | Needed when `title` is a React element (see *Accessibility*). |
| `testID` | `string` | — | |

It also takes `CommonUiProps` (margins, padding, etc.), like other components. `ToggleInput` uses these, `title` as
`LabelProps` and `size` to keep its own look; no hidden style props are needed (my call).

### Layout

```
┌──────────────────────────────────────────────┐
│ E-mail                               [ ●━━]  │  min height 52, whole row pressable
│ Appointment reminders                        │  description
├──────────────────────────────────────────────┤  bottomSeparator
│ SMS  [Required]                   🔒 [ ●━━]  │  locked: dimmed switch, presses ignored
└──────────────────────────────────────────────┘
```

- Row: full width (no fixed width), min height 52, padding 16 horizontal / 12 vertical, items centred vertically.
- Left to right: `leftIcon` (if any) → text column (`flex: 1`) → `rightIcon` (if any) → lock icon (if `locked`) →
  `Toggle`.
- Text column: title (`md`, primary text colour) with the badge to its right on the same line (wraps if long);
  description below it (`sm`, secondary text colour). `LabelProps` the app passes override these (my call: sizes).
- Lock: the `lock` icon, 16pt, muted colour, directly left of the switch (so it never clashes with `leftIcon`).
- Badge: `Badge` with `tone='neutral'`, `appearance='soft'`, `size='sm'` (maintainer: neutral, separate lock).

### Behaviour

- **Pressing:** with `pressableRow` the whole row is one pressable that calls `onToggle(!checked)`. The switch inside is
  part of that press, not a second target (no double call). `leftIcon` / `rightIcon` with their own `onPress` keep
  swallowing their press, as in `ToggleInput` today. A pressable element the app puts inside `title` or `description`
  keeps its own press (the innermost touchable wins, as React Native does by default); the row does not toggle then.
- **`pressableRow={false}`:** only the `Toggle` toggles; the row is plain.
- **`disabled` or `locked`:** no press calls `onToggle`; the switch is dimmed.
- **`locked`** = `disabled` + lock icon + (badge when `lockedLabel` is given). `locked` without `lockedLabel` shows only
  the lock.
- **Controlled:** the row never keeps its own value; `Toggle` animates when `checked` changes.

### `Toggle` changes

- `size?: 'sm' | 'md'`, default `'md'` (today's 64×32, unchanged). `'sm'`: 52×32 track, 26pt thumb, thumb margin
  range about 3 → 23, all through `display.px` like `'md'` (my call; close to the native iOS switch).
- Standalone behaviour is unchanged: a press calls `onToggleChange(!isOn)` as today, including when `isOn` is undefined.
- The row's non-interactive mode is an internal `Toggle` prop; with it unset, `'md'` renders no extra wrapper.
- Only the switch dims when disabled; the row's title and description keep their colours (my call).
- Disabled look: opacity 0.4 on the switch, everywhere `Toggle` is used (maintainer; the 0.4 value is my call).
  Today it looks the same as enabled. Called out in the PR and the docs.
- Accessibility when used on its own: `accessibilityRole="switch"`, `accessibilityState={{checked, disabled}}`, and an
  optional `accessibilityLabel` prop.
- When `ToggleRow` owns the press, the inner `Toggle` is not a separate focus stop and not a separate press target
  (e.g. an `accessible={false}` / non-interactive mode the row sets).
- The existing `Toggle` snapshot changes only by the added accessibility props; styles of `'md'` stay identical.

### Accessibility (`ToggleRow`)

- With `pressableRow`, the row is one element: `accessibilityRole="switch"`,
  `accessibilityState={{checked, disabled: disabled || locked}}`.
- Label: `accessibilityLabel` when given, else the title text (string or `LabelProps` text), plus `lockedLabel` when
  locked (e.g. "SMS, Required"). A React-element title without `accessibilityLabel` logs a one-time `__DEV__` warning.
  Hint: the description text, only when it is a string or `LabelProps` text (my call).
- With `pressableRow={false}`, the `Toggle` carries the role, state and the same label instead.
- Touch target: the row is at least 52pt tall; with `pressableRow={false}` the switch keeps at least 44pt via hit slop
  (my call).

### `ToggleInput` changes

- Its top row is rendered by `ToggleRow`. It keeps its own look: width 342, title `xl`, `grey-900`, padding 16/16,
  `toggleSize='md'`, and its separators and input reveal exactly as today.
- New props forwarded to the row: `description`, `locked`, `lockedLabel`, `pressableRow`, `accessibilityLabel`. They
  go in `toggleInputProps.interface.ts`; `description` has the same type as on `ToggleRow`.
- `label` keeps its type (string or element); `fontSize` still sizes a string label. Mapped to the row's `title`.
- `ToggleInput` keeps drawing its own top, middle and bottom separators around the input; it never passes
  `bottomSeparator` to the row.
- `locked` shows the lock icon and the badge, as on `ToggleRow`.
- `pressableRow` defaults to `true` here too (maintainer). This widens today's press area: before, only a string
  title toggled; now the whole top row does, including a React-element title. This is the one intended behaviour
  change for existing users; it also resolves the code's TODO that the title press did not animate the switch.
- `locked` on `ToggleInput` behaves as `disabled` for the switch; it does not change whether the input shows.

## Tests

Unit tests with Jest and Testing Library.

- **ToggleRow:**
  - Renders title, description, badge only when `locked` with `lockedLabel`, lock icon only when `locked`.
  - Pressing the row calls `onToggle(!checked)` once; pressing the switch inside calls it once (no double call).
  - `pressableRow={false}`: row press does nothing, switch press toggles.
  - `disabled` / `locked`: no call on row or switch press.
  - Accessibility: role `switch`, state `checked`/`disabled`, label with `lockedLabel`, hint from description.
  - `bottomSeparator` draws the separator; icons' own `onPress` does not toggle.
- **Toggle:** `size='sm'` dimensions; `'md'` unchanged; role and state; disabled opacity.
- **ToggleInput:** existing tests pass; a React-element title row now toggles; new props are forwarded; the input reveal
  is unchanged.
- **E2E:** none. Maintainer rule: unit tests plus `tsc` and lint.

## Docs and example

- **Docs:** a new `components/toggle-row` page (EN + TR); `toggle.md` gets `size` and accessibility; the input docs
  (`input.md` toggle section, EN + TR) get the new `ToggleInput` props and the wider press area.
- **Example app:** a ToggleRow scenario screen: plain, with description, locked with and without label, disabled,
  `pressableRow={false}`, a grouped list with separators, and `ToggleInput` with the new props.

## Left to the builder

- File layout: `ToggleRow` under `src/features/Toggle/` next to `Toggle` (my call), exported from the package root.
- Exact colour tokens for the secondary description text and the muted lock, following `CommonItem` / `Label` usage.
- How `Toggle`'s non-interactive mode is expressed (a prop or a wrapper), as long as it is internal.
