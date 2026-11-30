# Chip and ChipGroup — design (short)

Status: draft 2026-12-01, awaiting maintainer approval · Target: 0.14.0 (minor, additive) · Source: consumer feature request #4

## Intent

Consumer apps build filter rows (visit status, species, date range) out of hand-made pressables, each screen with its
own sizes, colours and accessibility. This adds a `Chip` (one selectable pill) and a `ChipGroup` (a row of chips with
single or multiple selection) so those rows look and behave the same everywhere.

## Goals / non-goals / anti-goals

- Goals: single and multiple selection; outline, soft and solid looks in any theme tone; two sizes; icon or custom
  leading element; optional count, remove button and checkmark; a scrolling row or a wrapping block; screen-reader
  roles and states; a 44pt touch target.
- Non-goals: an uncontrolled `ChipGroup`; virtualized long lists; drag to reorder; an input that creates chips from
  typed text; a "select all" behaviour for a `null` item.
- Anti-goal: any change to `Badge` or `List`. Existing snapshots stay unchanged.

## Approaches

- **A. Separate `Chip`, `ChipGroup` composes it over a plain `ScrollView` (chosen, maintainer).** Colours come from one
  pure helper; scrolling to the selected chip uses each chip's measured x position (`onLayout`) and `scrollTo`. The
  wrapping mode is a `View` with `flexWrap`.
- B. `ChipGroup` on a horizontal `FlatList`. Rejected: `scrollToIndex` needs a fallback for variable widths, and the
  wrapping mode would need a second code path anyway; virtualization buys nothing for 3–10 chips.
- C. Grow `Badge` into a chip (`onPress`, `selected`). Rejected: Badge is a display element; a touch target, roles and
  a remove button would change its contract and risk its snapshots.
- Also considered: the library's `List` (a FlashList wrapper). Rejected: no wrapping rows, it brings an empty-state
  screen, skeleton rows and separators that every chip row would have to turn off, needs a fixed height when
  horizontal, and carries the FlashList 1.x / 2.x differences.

## Decided (maintainer)

- Single selection: tapping the selected chip keeps it selected (`onChange` is not called).
- `appearance?: 'outline' | 'soft' | 'solid'`, default `'outline'`; `tone?: TThemeTone`, default `'primary'`, using the
  same tone system as `Badge`.
  - Unselected (every appearance): white background, thin neutral border (`neutral-alpha-200`), regular text
    (`grey-900`).
  - Selected `outline`: tone `background` fill, border in the tone accent (the plain tone colour, e.g. `primary`),
    tone `foreground` text.
  - Selected `soft`: tone `background` fill and border, tone `foreground` text.
  - Selected `solid`: tone `solidBackground` fill and border, tone `solidForeground` text.
  - Selected text is bold in every appearance.
- Values: an item's `value` is a `string`, a `number` or `null` (e.g. "All"). In multiple mode `null` has no special
  behaviour; it toggles like any other value.
- `size?: 'sm' | 'md'`, default `'md'`: height 32 (sm) / 40 (md). Both get a 44pt touch target through `hitSlop`.
- `count?: number` shown on the right of the label. `0` is shown; above `maxCount` (default `99`) it shows `99+`;
  `undefined` hides it. The screen reader reads "label, N".
- Remove: `ChipGroup` `onRemove?(value)`; when passed, every chip shows a × on the right, except items with
  `removable: false`. Pressing × does not change the selection.
- Checkmark: `showCheckmark?: boolean`, default `false`. When on, a selected chip shows ✓ in place of its `icon` or
  `leading`; an unselected chip shows its `icon` / `leading` as usual.
- Scrolling (`scrollable`, default `true`): the row scrolls so the selected chip (the first selected one in multiple
  mode) is visible on first layout and when `value` changes from outside. It does not scroll when the user taps a chip.
  `scrollable={false}` wraps the chips onto more rows.
- Accessibility: single mode chips have role `radio`, multiple mode chips role `checkbox`, both with
  `accessibilityState={{selected, disabled}}`. (The request said `button` for multiple; `checkbox` is announced as
  selected / not selected, which a button with `selected` state is not on every platform.)

## API

```ts
type ChipValue = string | number | null

interface ChipProps {
  label: string
  selected?: boolean           // false
  onPress?: () => void
  disabled?: boolean           // false
  appearance?: 'outline' | 'soft' | 'solid'  // 'outline'
  tone?: TThemeTone            // 'primary'
  size?: 'sm' | 'md'           // 'md'
  icon?: IconKeys
  leading?: ReactNode          // used when icon is not set
  showCheckmark?: boolean      // false
  count?: number
  maxCount?: number            // 99
  onRemove?: () => void        // shows the × when set
  removeAccessibilityLabel?: string
  accessibilityRole?: 'button' | 'radio' | 'checkbox'  // 'button' when used alone
  accessibilityLabel?: string  // defaults to label (+ ", N" with a count)
  testID?: string
}

interface ChipGroupItem<T extends ChipValue> {
  value: T
  label: string
  icon?: IconKeys
  leading?: ReactNode
  count?: number
  disabled?: boolean
  removable?: boolean          // true; only matters with onRemove
  testID?: string
}

type ChipGroupProps<T extends ChipValue> = ChipGroupCommonProps<T> &
  (
    | {multiple?: false; value: T; onChange: (value: T) => void}
    | {multiple: true; value: T[]; onChange: (value: T[]) => void}
  )

interface ChipGroupCommonProps<T extends ChipValue> {
  items: ChipGroupItem<T>[]
  onRemove?: (value: T) => void
  scrollable?: boolean         // true
  gap?: number                 // 8
  contentPaddingHorizontal?: number  // 0
  appearance?, tone?, size?, showCheckmark?, maxCount?  // passed to every chip
  accessibilityLabel?: string  // label of the group
  testID?: string
}
```

## My calls (check while reading)

- `ChipGroup` is controlled only: `value` and `onChange` are required. The discriminated union on `multiple` makes
  `value` an array exactly when `multiple` is `true`.
- In multiple mode, tapping adds or removes the value; the order of the array follows `items`, not tap order.
- Matching uses `===`, so `null`, `0` and `''` are distinct values.
- A disabled chip is dimmed the way other disabled controls are, cannot be pressed, and hides its ×.
- `contentPaddingHorizontal` pads the scroll content (VetAsist uses 16), default `0`. In wrapping mode it pads the
  block the same way.
- The × has its own 44pt target and the label "Remove {label}" through a new i18n key `CHIP.REMOVE`, with the English
  fallback used when the app's messages lack it (as `INPUT.OTP_*` do). `removeAccessibilityLabel` overrides it.
- ✓ and × use the built-in `tick` and `remove` icons, tinted with the chip's text colour.
- The group itself has role `radiogroup` in single mode and no role in multiple mode.
- `Chip` used on its own defaults to role `button` with `selected` state; `ChipGroup` sets `radio` / `checkbox`.
- Pressed feedback: the shared `Pressable` behaviour (opacity), no new animation.
- Shape: pill only (radius = height / 2). No `shape` prop until someone needs one.

## Left to the builder

File layout under `src/features/Chip/` (mirroring `Badge`: `components/`, `models/`, `styles/`, `__tests__/`);
horizontal padding, icon size and gap inside a chip within existing theme values; font family and size per size;
how the count is drawn (plain text or a small inner pill) as long as it reads clearly in all three appearances.

## Tests

- Single: tapping an unselected chip calls `onChange(value)`; tapping the selected one does not.
- Multiple: tapping adds and removes values; the result keeps `items` order; `null` toggles like any value.
- Colours per appearance × selected (through the helper, without rendering), including unknown tone → neutral.
- `count`: `0` shown, `100` with default `maxCount` → `99+`, custom `maxCount`, `undefined` hidden; label read as
  "label, N".
- `onRemove`: × shown, pressing it calls `onRemove(value)` and not `onChange`; `removable: false` and disabled hide it.
- `showCheckmark`: selected shows ✓ instead of `icon` / `leading`; unselected shows the icon.
- Disabled: no `onChange`, `accessibilityState.disabled`.
- Roles: `radio` / `checkbox` and `selected` state.
- Scrolling: on layout with a selected chip and on an outside `value` change `scrollTo` is called with that chip's x;
  after a tap it is not. `scrollable={false}` renders no `ScrollView`.
- `Badge` and `List` snapshots unchanged.

## Docs

New page `docs/docs/components/chip.md` + TR mirror: single filter row (VetAsist-style with "All" as `null`),
multiple selection, appearances and tones, sizes, count, remove, checkmark, wrapping mode, accessibility notes and the
`CHIP.REMOVE` key. The example app gets a "Chip" scenario screen.

## Release notes (0.14.0)

- New `Chip` and `ChipGroup` components.
- New i18n key `CHIP.REMOVE`.
