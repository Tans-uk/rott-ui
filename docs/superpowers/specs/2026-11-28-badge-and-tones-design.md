# Badge and theme tones — design

Status: approved 2026-11-28 · Target: 0.14.0 (minor, additive) · Source: consumer feature request #3 (Badge), groundwork for #2 (EmptyState icon), #4 (Chip), #10 (Avatar)

## Intent

Apps built on Rott-UI draw status badges (Paid / Pending / Overdue, appointment states, counters) by hand,
with colour pairs that drift from screen to screen. Rott-UI gets one `Badge` component and, underneath it, a
shared notion of a **tone**: a named set of colours (background and foreground, soft and solid) that later
components (EmptyState icon circle, Avatar, Chip) reuse.

The maintainer's rule for this feature: **nothing is static.** Rott-UI ships defaults, and every colour, every
tone mapping and the set of tones itself can be changed through `rott.config`.

## Goals

- `<Badge label tone appearance size shape icon />` that renders a correct, readable badge with zero config.
- Six built-in tones: `neutral`, `primary`, `success`, `warning`, `danger`, `info`.
- Every built-in default pair meets WCAG AA (≥ 4.5:1) at badge text sizes.
- `rott.config` can (a) change colour values, (b) repoint any slot of any tone to other colours, (c) add tones,
  which become valid `tone` values in TypeScript.
- A badge never renders with a missing colour, whatever the consumer's palette contains.
- One shared resolver that EmptyState, Avatar and Chip will call later.

## Non-goals

- Dot badges anchored on icons or avatars; an `outline` appearance; `onPress` (Badge is display-only).
- Light/dark theme switching (a separate, known gap). Tones are resolved at render time, so a consumer that swaps
  its palette in place keeps working.
- Migrating EmptyState, Avatar or Chip — they come in their own designs.
- Formatting counters ("99+"): the caller passes the label it wants.

## Anti-goals

- A badge that is invisible or unreadable because a colour name is missing from the consumer's palette.
- Any change to how existing components look.
- A new config section per component family (rejected approach B).

## Constraints (found in the code)

- `theme.ts` builds the theme as `{...defaultThemeConfig, ...userConfig}`: a consumer that defines `colors`
  **replaces** the default palette. New default colour keys only reach apps without their own `colors`.
- Theme colours are a flat `Record<string, string>`. `Variant` is the union of default and consumer colour names.
- `colorFromVariant(name)` returns the theme colour for a known name and passes anything else through unchanged
  (literal colours work since 0.12.0).
- `TThemeIcons` shows the pattern for typing consumer keys from `rott.config` (`ExtractUserKey`).
- `RottProvider` also merges a `config` prop into the theme; `rott.config` wins on collisions (0.7.0 contract).
- The reference consumer's palette defines `success-100`/`-800`, `danger-100`/`-800`, `warning-100`/`-800`,
  `info-100`/`-800`, `primary-100`, `grey-100`/`-800`/`-900`, but **no `-700` keys**.

## Approaches

- **A. Shared resolver + `tones` config key (chosen).** One optional `tones` key, merged per slot over
  convention defaults, resolved at render with a literal fallback. Zero config works everywhere; every slot is
  overridable; one function serves every toned component.
- **B. Per-component tokens** (`components.badge.tones`, `components.chip.tones`). More granular, but repeats the
  same pairs per family and contradicts the maintainer's "shared tones" answer. Rejected.
- Ruled out early: convention-only without a config key (maintainer chose mapping + custom tones); resolving
  tones once at startup (breaks consumers that swap palettes in place).

## Decided

- Unset slots of a custom tone fill from neutral without a warning; a custom tone should set both solid slots.
- Solid neutral uses grey-200 / grey-900 because grey-800 equals the default Container background and the badge disappeared on the simulator (2026-11-28).

### Tone model

```ts
interface ToneSlots {
  background: string       // soft fill
  foreground: string       // soft text + icon
  solidBackground: string  // solid fill
  solidForeground: string  // solid text + icon
}
```

Each slot holds a theme colour name **or** a literal colour (`'#FFF7D6'`, `'rgba(...)'`).

### Built-in defaults (convention)

| Tone | background | foreground | solidBackground | solidForeground |
|---|---|---|---|---|
| `neutral` | `grey-100` | `grey-900` | `grey-200` | `grey-900` |
| `primary`, `success`, `warning`, `danger`, `info` | `<tone>-100` | `<tone>-800` | `<tone>-700` | `white` |

### Default palette additions (`defaultThemeConfig.colors`, additive)

Measured contrast (soft = background vs foreground; solid = solidBackground vs solidForeground):

| Tone | `-100` | `-800` | `-700` | soft | solid |
|---|---|---|---|---|---|
| neutral (existing grey-100 / grey-900 / grey-200) | `#EAEFF0` | `#223F46` | `#A1ADAF` | 9.69 | 4.88 |
| primary | `#D6F4FA` | `#035E73` | `#04748C` | 6.37 | 5.41 |
| success | `#D1FAE5` | `#065F46` | `#047857` | 6.78 | 5.48 |
| warning | `#FEF3C7` | `#92400E` | `#B45309` | 6.37 | 5.02 |
| danger | `#FEE2E2` | `#991B1B` | `#B91C1C` | 6.80 | 6.47 |
| info | `#DBEAFE` | `#1E40AF` | `#1D4ED8` | 7.15 | 6.70 |

These same literals are the **fallback table** (below), plus `#FFFFFF` as the `solidForeground` of every coloured tone (neutral's `solidForeground` fallback stays `#223F46`). Existing keys (`grey-*`, `danger`, …) keep their values.

### `rott.config` → `tones`

```ts
export const config = {
  colors: { /* … */ },
  tones: {
    danger: { solidBackground: 'danger-800' },            // repoint one slot
    vip: { background: '#FFF7D6', foreground: '#7A5B00',   // add a tone
           solidBackground: 'secondary', solidForeground: 'black' },
  },
} as const
```

- `ThemeConfig` gains `tones?: Record<string, Partial<ToneSlots>>`.
- Merge: per tone, per slot — `effective[t] = {...builtIn[t], ...rottConfig.tones[t]}`. A slot not given keeps
  its default; a new tone's missing slots fall back as in Resolution step 3.
- `RottProvider` `config.tones` merges the same way, with `rott.config` winning on collisions (matching colours).
- Typing: `TThemeTone` = built-in tones | rott.config tone keys | `string`, always (`string & {}` keeps
  autocomplete). Tones added only through `RottProvider` `config.tones`, and status strings from API data, work
  without a cast. Typos are caught at runtime (neutral plus a dev warning), not by the compiler.

### Resolution — `resolveTone(tone, appearance): {background: string; foreground: string}`

Runs at render time; reads the current theme each call.

1. Take the effective slots for `tone` (soft → `background`/`foreground`; solid → `solidBackground`/`solidForeground`).
2. For each slot value: a known theme colour name → that colour; not a known name but a valid literal colour → the
   literal. "Valid literal" is checked (hex `#rgb`/`#rrggbb`/`#rrggbbaa`, `rgb()`/`rgba()`, `hsl()`/`hsla()`, or a
   value React Native's `processColor` accepts), so a typo such as `sucess-700` is treated as missing, not passed
   through as an invalid colour (my call; `colorFromVariant` itself is unchanged).
3. A value that is neither (e.g. `success-700` missing from the consumer's palette): for a built-in tone, use that
   slot's literal from the fallback table; for a custom tone, use the `neutral` tone's resolved slot.
4. An unknown `tone` (not built-in, not configured) resolves as `neutral`.
5. Steps 3–4 log one dev-only warning per tone/slot (`__DEV__`), naming the tone, slot and missing value.

`resolveTone` lives in `src/utils/resolveTone.ts` and is exported from the package root (my call — teams building
their own toned components get the same behaviour).

### Badge

```ts
interface BadgeProps extends CommonUiProps {
  label: string
  tone?: TThemeTone              // default 'neutral'
  appearance?: 'soft' | 'solid'  // default 'soft'
  size?: 'sm' | 'md'             // default 'sm'
  shape?: 'rounded' | 'pill'     // default 'rounded'
  icon?: IconKeys                // left of the label
  testID?: string
  accessibilityLabel?: string    // default: label
}
```

| | `sm` | `md` |
|---|---|---|
| text | 11pt, weight 700 | 12pt, weight 700 |
| height | 20 | 24 |
| horizontal padding | 6 | 8 |
| icon | 12 | 14 |
| icon–label gap | 4 | 4 |

- `shape='rounded'`: radius 4; `'pill'`: radius = height / 2.
- Text and icon use the resolved foreground; one line, ellipsized at the end. If the text renders through `Label`,
  override `Label`'s default `flex: 1`. The badge hugs its content (no
  stretching inside a column parent — `alignSelf: 'flex-start'`).
- Accessibility: `accessibilityRole="text"`, accessible name = `accessibilityLabel ?? label`; the icon is hidden
  from accessibility.
- Common UI props (margins etc.) apply to the outer badge.

### Docs and release

- New pages `docs/docs/components/badge.md` + TR mirror, sidebar entry; a `tones` section on
  `docs/docs/theming/rott-config.md` + TR mirror (defaults table, override, custom tone, fallback rule).
- Release 0.14.0, minor: additive (new component, config key, palette keys).

## Tests (Jest + Testing Library)

- `resolveTone`: each built-in tone × appearance with the default palette; a misspelt colour name is treated as missing; colour value override; slot
  repointing; literal values; custom tone; consumer palette missing `-700` → fallback literal + one warning;
  unknown tone → neutral; `RottProvider` config vs `rott.config` precedence.
- `Badge`: soft and solid colours for one tone; `sm`/`md` metrics; `pill` radius; icon present and tinted;
  `numberOfLines={1}`; accessibility role and name; a snapshot.
- Contrast: a test that computes WCAG contrast for every built-in default pair and fails below 4.5:1.

## Left to the builder

- File layout inside `src/features/Badge/` (follow existing features: `components/`, `models/`, `styles/`,
  `__tests__/`).
- How the per-slot merge is wired into `theme.ts` and `RottProvider` (keep the existing precedence).
- The exact dev-warning wording and its once-per-key cache.

## Risks

- **Consumers with their own `colors` get fallback literals for solid badges** (no `-700` keys): AA-safe but not
  their brand shade. First sign: solid badges in a slightly different red/green than the rest of the app. Fix on
  their side: define `-700` colours or repoint `solidBackground` in `tones`.
- **`tone` accepts any string at the type level** (`TThemeTone` = built-ins | rott.config tones | `string`), so the
  compiler does not catch a mistyped tone name. First sign: a badge rendering as neutral; the dev warning
  names the unknown tone.
- **Default palette gains 15 colour names**, which widen `Variant` autocomplete everywhere. Additive, but visible.
