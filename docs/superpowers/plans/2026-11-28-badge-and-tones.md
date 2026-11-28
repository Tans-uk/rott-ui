# Badge and theme tones Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add theme tones (configurable colour sets) with a shared `resolveTone` resolver, and a `Badge` component built on them.

**Architecture:** `defaultThemeConfig` gains 15 palette keys and a `tones` map; `theme.ts` and `RottProvider` merge consumer tones per tone and per slot (rott.config wins, as for colours). `resolveTone` reads the live `themeConfig` at render, resolves each slot (theme name → literal → fallback table → neutral) and warns once per miss in dev. `Badge` renders a sized pill/rounded box from the resolved pair.

**Tech Stack:** React Native, TypeScript, Jest + @testing-library/react-native, Docusaurus (EN + TR).

**Spec:** `docs/superpowers/specs/2026-11-28-badge-and-tones-design.md`

## Global Constraints

- Built-in tones: `neutral`, `primary`, `success`, `warning`, `danger`, `info`. Default tone `neutral`.
- Slots: `background`, `foreground`, `solidBackground`, `solidForeground`; values are theme colour names or literal colours.
- Convention: `neutral` → `grey-100` / `grey-900` / `grey-200` / `grey-900`; others → `<tone>-100` / `<tone>-800` / `<tone>-700` / `white`.
- New palette keys and fallback literals (exact): primary `#D6F4FA`/`#035E73`/`#04748C`; success `#D1FAE5`/`#065F46`/`#047857`; warning `#FEF3C7`/`#92400E`/`#B45309`; danger `#FEE2E2`/`#991B1B`/`#B91C1C`; info `#DBEAFE`/`#1E40AF`/`#1D4ED8` (order: `-100`/`-800`/`-700`). Neutral fallbacks: `#EAEFF0`/`#223F46`/`#A1ADAF`/`#223F46` (soft bg/fg, solid bg/fg). `solidForeground` fallback `#FFFFFF` for other tones.
- Every built-in default pair ≥ 4.5:1 (WCAG AA).
- Precedence: rott.config over RottProvider `config` on collisions, per tone and per slot.
- Badge metrics: `sm` 11pt/700, height 20, padding-x 6, icon 12; `md` 12pt/700, height 24, padding-x 8, icon 14; icon–label gap 4; `rounded` radius 4, `pill` radius height/2.
- Existing components must render unchanged (no snapshot outside new files may change).
- Repo content English (TR docs mirror excepted, technical terms stay English); English conventional commits; no AI attribution anywhere; no new dependencies.
- Gates: `yarn test`, `yarn test:flashlist-v1`, `yarn typecheck`, `yarn lint` (0 errors), docs build for doc tasks.

## Review Focus

1. Consumer `colors` replace the default palette (reference consumer has no `-700` keys) → solid badges must still draw via fallback literals and warn once. Pinned in Task 2, test "falls back to the built-in literal when a convention colour is missing".
2. A misspelt colour name (`sucess-700`) must count as missing, not pass through as an invalid colour. Pinned in Task 2.
3. RottProvider re-renders with a changed `config.tones` must not keep stale tones from an earlier render. Pinned in Task 1, test "drops provider tones removed on a later render".
4. A custom tone with only some slots set fills the rest from `neutral`. Pinned in Task 2.
5. Badge inside a column parent must not stretch to full width (`Label` defaults `flex: 1`). Pinned in Task 3, test "hugs its content".

---

### Task 1: Tone data, palette keys and config merge

**Files:**
- Create: `src/models/tone.type.ts`
- Modify: `src/models/index.ts`, `src/models/themeConfig.interface.ts`, `src/providers/defaultThemeConfig.ts`, `src/theme/theme.ts`, `src/providers/RottProvider.tsx`
- Test: `src/theme/__tests__/theme.tones.test.ts`, `src/providers/__tests__/RottProvider.tones.test.tsx`, `src/theme/__tests__/toneContrast.test.ts`

**Interfaces:**
- Produces: `type BuiltInTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'`; `interface ToneSlots {background: string; foreground: string; solidBackground: string; solidForeground: string}`; `ThemeConfig.tones?: Record<string, Partial<ToneSlots>>`; `defaultThemeConfig.tones: Record<BuiltInTone, ToneSlots>` (convention names); `export const toneFallbacks: Record<BuiltInTone, ToneSlots>` (literals) exported from `src/providers/defaultThemeConfig.ts`; `type TThemeTone` exported from `src/theme/theme.ts` (built-ins | consumer tone keys, same `SafeUser…` guard as icons). Effective `theme.tones` / `themeConfig.tones` always contain all six built-ins with all four slots.

- [ ] **Step 1: Write failing tests**
  - `theme.tones.test.ts` (mock `rott.config` virtually, `jest.isolateModules` like `theme.test.ts`):
    - `keeps all built-in tones with no tones in rott.config` — `theme.tones.success` equals `{background: 'success-100', foreground: 'success-800', solidBackground: 'success-700', solidForeground: 'white'}`; `theme.tones.neutral.background` is `'grey-100'`.
    - `merges a rott.config tone per slot` — config `tones: {danger: {solidBackground: 'danger-800'}}` → `theme.tones.danger` has `solidBackground: 'danger-800'` and `background: 'danger-100'`.
    - `adds a custom tone` — config `tones: {vip: {background: '#FFF7D6'}}` → `theme.tones.vip.background === '#FFF7D6'`.
  - `RottProvider.tones.test.tsx` (`jest.unmock('../../providers')` like `colorFromVariant.test.tsx`):
    - `merges provider config tones` — `<RottProvider config={{tones: {vip: {background: '#111111'}}}}>` → `themeConfig.tones.vip.background === '#111111'` and `themeConfig.tones.success` intact.
    - `drops provider tones removed on a later render` — rerender without `config` → `themeConfig.tones.vip` undefined.
    - `lets rott.config win per slot` — with rott.config mocked to `tones: {danger: {background: '#AAAAAA'}}` and provider `tones: {danger: {background: '#BBBBBB', foreground: '#CCCCCC'}}` → danger background `#AAAAAA`, foreground `#CCCCCC`.
  - `toneContrast.test.ts`: computes WCAG contrast (relative luminance formula) for each built-in tone: `defaultThemeConfig.colors[background]` vs `[foreground]`, and `[solidBackground]` vs `[solidForeground]`; also every pair in `toneFallbacks`. Each `>= 4.5`.

- [ ] **Step 2: Run, confirm they fail** — `yarn jest src/theme src/providers` → new tests FAIL (no `tones`).

- [ ] **Step 3: Implement**
  - `tone.type.ts`: `BuiltInTone`, `ToneSlots`; re-export from `src/models/index.ts`.
  - `defaultThemeConfig.colors`: add the 15 keys from Global Constraints in a `// TONES` block (after SEMANTIC). Add `tones` (convention names) and export `toneFallbacks` (literals).
  - `theme.ts`: `TThemeTone`; build `theme.tones` as `mergeTones(defaultThemeConfig.tones, userConfig.tones)` — per tone `{...base[t], ...user[t]}`, user-only tones copied.
  - `src/theme/mergeTones.ts`: `mergeTones(base: Record<string, Partial<ToneSlots>>, override?: Record<string, Partial<ToneSlots>>): Record<string, Partial<ToneSlots>>` — per tone `{...base[t], ...override[t]}`, override-only tones copied, inputs not mutated.
  - `theme.ts`: also export `userTones` (the raw `rott.config` `tones`, `{}` when absent or unresolved), so the provider can layer correctly.
  - `RottProvider.tsx`, `config ?` branch: `tones: mergeTones(mergeTones(defaultThemeConfig.tones, config.tones), userTones)` — order defaults → provider → rott.config, so a provider can repoint built-in slots while rott.config still wins per slot. (Do not copy the colours pattern `{...config.x, ...theme.x}`: `theme.tones` already contains defaults, which would block every provider override of a built-in slot.) The `baseThemeConfig` branch keeps `theme.tones`.
  - Add test to `RottProvider.tones.test.tsx`: `lets the provider repoint a built-in slot` — provider `tones: {danger: {solidBackground: 'danger-800'}}`, no rott.config tones → `themeConfig.tones.danger.solidBackground === 'danger-800'`.

- [ ] **Step 4: Run** — `yarn jest src/theme src/providers` → PASS; then `yarn test` (no other snapshot changes) and `yarn typecheck`.

- [ ] **Step 5: Commit** — `feat(theme): add configurable tones and tone palette keys`

### Task 2: `resolveTone`

**Files:**
- Create: `src/utils/resolveTone.ts`
- Modify: `src/utils/index.ts`, `src/index.tsx` (root export)
- Test: `src/utils/__tests__/resolveTone.test.tsx`

**Interfaces:**
- Consumes: Task 1's `themeConfig.tones`, `themeConfig.colors`, `toneFallbacks`, `TThemeTone`.
- Produces: `resolveTone(tone?: TThemeTone, appearance?: 'soft' | 'solid'): {background: string; foreground: string}` (defaults `'neutral'`, `'soft'`); exported from the package root. Also `isColorLiteral(value: string): boolean` (internal, same file).

- [ ] **Step 1: Write failing tests** (`jest.unmock('../../providers')`; drive colours/tones through `<RottProvider config>` where a test needs a custom palette; spy on `console.warn`):
  - `resolves each built-in tone soft and solid with the default palette` — e.g. `resolveTone('success')` → `{background: '#D1FAE5', foreground: '#065F46'}`; `resolveTone('danger','solid')` → `{background: '#B91C1C', foreground: <default white value>}`; loop all six.
  - `uses a changed colour value` — provider `colors: {'success-100': '#E6FFF4'}` → success background `#E6FFF4`.
  - `follows a repointed slot` — provider `tones: {danger: {solidBackground: 'danger-800'}}` → solid danger background `#991B1B`.
  - `passes literal colours through` — tone slot `'#FFF7D6'`, `'rgba(1, 2, 3, 0.5)'`, `'hsl(10, 50%, 50%)'` resolve unchanged.
  - `falls back to the built-in literal when a convention colour is missing` — render where the effective palette lacks `success-700` (mock `rott.config` colours without it, `jest.isolateModules`) → solid success background `#047857`, `console.warn` called once naming `success`, `solidBackground`, `success-700`; calling twice warns once.
  - `treats a misspelt colour name as missing` — `tones: {success: {background: 'sucess-100'}}` → `#D1FAE5` + one warning.
  - `fills a partial custom tone from neutral` — `tones: {vip: {background: '#FFF7D6'}}` → vip foreground equals `resolveTone('neutral').foreground`.
  - `resolves an unknown tone as neutral` — `resolveTone('nope' as any)` equals `resolveTone('neutral')`, one warning.
  - `does not warn outside __DEV__` — with `__DEV__ = false` the fallback still applies and `console.warn` is not called.

- [ ] **Step 2: Run, confirm failure** — `yarn jest src/utils/__tests__/resolveTone.test.tsx` → FAIL (module missing).

- [ ] **Step 3: Implement** in `src/utils/resolveTone.ts`. Slot order from the spec's Resolution steps 1–5. `isColorLiteral`: true for `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb(`/`rgba(`/`hsl(`/`hsla(` functional forms, and `transparent`; no `processColor`. Warn cache: module-level `Set` of `"<tone>.<slot>"` (plus `"<tone>"` for unknown tones), only when `__DEV__`.

- [ ] **Step 4: Run** — focused test PASS; `yarn test`, `yarn typecheck`, `yarn lint`.

- [ ] **Step 5: Commit** — `feat(theme): add resolveTone with literal and neutral fallback`

### Task 3: Badge component

**Files:**
- Create: `src/features/Badge/{index.ts, components/Badge.tsx, components/index.ts, models/badgeProps.ts, models/index.ts, styles/Badge.style.ts, styles/index.ts}`
- Modify: `src/features/index.ts` (add `export * from './Badge'`)
- Test: `src/features/Badge/__tests__/Badge.test.tsx`

**Interfaces:**
- Consumes: `resolveTone` (Task 2), `TThemeTone` (Task 1), `Label`, `Icon`, `IconKeys`, `CommonUiProps`, `commonUiStyleProperties`.
- Produces: `Badge: FC<BadgeProps>`; `BadgeProps` exactly as in the spec (`label`, `tone?`, `appearance?`, `size?`, `shape?`, `icon?`, `testID?`, `accessibilityLabel?`, plus `CommonUiProps`).

- [ ] **Step 1: Write failing tests:**
  - `renders the label` — `getByText('Ödendi')`.
  - `uses the soft tone colours` — `tone='success'`: container `toHaveStyle({backgroundColor: '#D1FAE5'})`, label `toHaveStyle({color: '#065F46'})`.
  - `uses the solid tone colours` — `tone='danger' appearance='solid'`: background `#B91C1C`, text = resolved `solidForeground`.
  - `defaults to neutral soft` — no tone: background equals `resolveTone('neutral').background`.
  - `applies sm and md metrics` — sm: height 20, paddingHorizontal 6, fontSize 11, fontWeight 700; md: 24 / 8 / 12 (compare via `toHaveStyle`; if `display.px` scales values, assert against `display.px(n)`).
  - `rounds the corners` — `rounded`: borderRadius 4; `pill` sm: 10, md: 12.
  - `renders a tinted icon on the left` — `icon` set: icon element before the label, width/height 12 (sm), coloured with the foreground; no icon element without `icon`.
  - `keeps the label on one line` — label `numberOfLines` 1, `ellipsizeMode` `'tail'`.
  - `hugs its content` — container style has `alignSelf: 'flex-start'` and the label has no `flex: 1`.
  - `exposes an accessible name` — `accessibilityRole` `'text'`; name = label; `accessibilityLabel` overrides; icon not accessible.
  - `matches the snapshot` — one soft + one solid pill with icon.

- [ ] **Step 2: Run, confirm failure** — `yarn jest src/features/Badge` → FAIL.

- [ ] **Step 3: Implement** following the `features/EmptyState` folder pattern. Colours from `resolveTone(tone, appearance)` on every render; common UI props applied to the outer view; `Label` with `flex={0}` (or equivalent) and numeric `fontSize`; icon via `Icon` with the foreground as `color`.

- [ ] **Step 4: Run** — `yarn jest src/features/Badge` PASS; full gates (`yarn test`, `yarn test:flashlist-v1`, `yarn typecheck`, `yarn lint`); confirm `import {Badge, resolveTone} from` the root index resolves (an export test in `src/__tests__/index.test.tsx` if that file lists exports).

- [ ] **Step 5: Commit** — `feat(badge): add Badge with soft and solid tones`

### Task 4: Docs (EN + TR)

**Files:**
- Create: `docs/docs/components/badge.md`, `docs/i18n/tr/docusaurus-plugin-content-docs/current/components/badge.md`
- Modify: `docs/sidebars.ts` (add `'components/badge'` alphabetically, between `alert-dialog` and `bottom-menu`), `docs/docs/components/overview.md` + TR mirror (one Badge line in the same list style), `docs/docs/theming/rott-config.md` + TR mirror (new `### Tones` under "Configuration Options", after `### Icons`)

- [ ] **Step 1: Badge page** — follow `empty-state.md`'s structure: intro, import, basic usage, tones (six, soft and solid example), sizes and shapes, icon, counter example (`<Badge label="7" tone="danger" appearance="solid" shape="pill" />`), props table (types/defaults from the spec), accessibility note.
- [ ] **Step 2: Tones section** — defaults table (tone → four slot names), changing a colour value via `colors`, repointing a slot, adding a custom tone (`vip` example from the spec), the fallback rule (missing colour → built-in literal + dev warning; unknown tone → neutral), and that `resolveTone(tone, appearance)` is exported.
- [ ] **Step 3: TR mirrors** — same content, natural Turkish, technical terms and prop names in English, heading ids matching the EN anchors (`{#...}` like neighbouring headings).
- [ ] **Step 4: Build** — `cd docs && npm run build` exits 0 with no broken links.
- [ ] **Step 5: Commit** — `docs(badge): document Badge and theme tones`
