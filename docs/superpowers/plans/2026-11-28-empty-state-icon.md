# EmptyState icon circle and actions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `EmptyState` can draw a tone-tinted icon circle instead of its image, plus a primary action and a link action, in `full` or `inline` size, without changing image mode.

**Architecture:** `EmptyState.tsx` keeps its image path; when `icon` is set it renders a new internal `EmptyStateIcon` instead of the `Image`. A new internal `EmptyStateActions` renders after the description. Colours come from `resolveTone(tone, 'soft')` (from the tones work on this branch's base).

**Tech Stack:** React Native, TypeScript, Jest + @testing-library/react-native, Docusaurus (EN + TR).

**Spec:** `docs/superpowers/specs/2026-11-28-empty-state-icon-design.md`

## Global Constraints

- New props (all optional): `icon?: IconKeys | ((p: {color: string; size: number}) => ReactNode)`, `tone?: TThemeTone` (default `'primary'`), `iconSize?: number` (circle diameter; default 72, 56 for `inline`), `action?: {text: string; onPress: () => void; variant?: Variant; testID?: string}`, `secondaryAction?: {text: string; onPress: () => void; testID?: string}`, `size?: Size | 'inline'` (extends the shared width preset: `'inline'` = compact layout, every other value keeps its width meaning, default layout unchanged).
- Icon glyph size: `Math.round(iconSize * 0.4)`. Circle: background `resolveTone(tone,'soft').background`, glyph colour `.foreground`, fully round.
- `icon` + `name`: icon wins; one dev-only warning. No `icon`: render exactly as today (image path untouched).
- Icon mode: description max width 280. Circle hidden from accessibility; link has `accessibilityRole="button"`.
- Existing EmptyState, Result, SelectInput and AlertDialog tests and snapshots must pass unchanged (never `-u` on them).
- Repo content English (TR docs mirror excepted, technical terms English); English conventional commits; no AI attribution; no new dependencies.
- Gates: `yarn test`, `yarn test:flashlist-v1`, `yarn typecheck`, `yarn lint` (0 errors); docs build for the docs task.

## Review Focus

1. A React element passed as `title`/`description` must render as given (not wrapped in `Label`), while a `{text, …}` object still gets the styled `Label`. Pinned in Task 1.
2. The icon render function is called with the tone foreground and the glyph size, every render, and may return `null`. Pinned in Task 1.
3. `size='inline'` must not vertically centre in a tall parent (no `flex: 1`/`justifyContentCenter` stretch). Pinned in Task 1.
4. A custom or unknown `tone` falls back through `resolveTone` (neutral) without crashing. Pinned in Task 1.
5. Actions render only when given, and `onPress` fires exactly once per tap. Pinned in Task 2.

---

### Task 1: Icon circle, tone, size, and the two existing bugs

**Files:**
- Create: `src/features/EmptyState/components/EmptyStateIcon.tsx`
- Modify: `src/features/EmptyState/components/EmptyState.tsx`, `src/features/EmptyState/models/emptyStateProps.ts`
- Test: `src/features/EmptyState/__tests__/EmptyState.test.tsx` (new `describe('icon circle')` block; existing tests untouched)

**Interfaces:**
- Produces: `EmptyStateIconRender = (p: {color: string; size: number}) => ReactNode` and the new props in `EmptyStateProps` (exact types in Global Constraints; `action`/`secondaryAction` types `EmptyStateAction` / `EmptyStateLinkAction` declared here for Task 2). `EmptyStateIcon` props: `{icon: IconKeys | EmptyStateIconRender; tone?: TThemeTone; diameter: number}` (internal, not exported from the feature index).

- [ ] **Step 1: Write failing tests**
  - `draws a tinted circle instead of the image for an icon key` — `icon='information-circle' tone='info'`: no `empty-state-image-test-id`; element `empty-state-icon-test-id` has backgroundColor = `resolveTone('info').background`, width/height 72, borderRadius 36; the mock icon gets `color` = `resolveTone('info').foreground` and width/height 29.
  - `calls an icon render function with colour and size` — `icon={fn}` with `jest.fn(() => <Text testID='custom-icon'/>)`: `custom-icon` rendered; `fn` called with `{color: resolveTone('primary').foreground, size: 29}` (default tone primary).
  - `uses iconSize and the inline default` — `iconSize={96}` → circle 96, glyph 38; `size='inline'` → circle 56, glyph 22.
  - `prefers icon over name and warns once` — both given: no image, circle present, `console.warn` called once mentioning `icon` and `name` (`__DEV__` true).
  - `falls back for an unknown tone` — `tone={'nope'}` renders with `resolveTone('neutral').background`.
  - `does not stretch in inline size` — container style has no `flex: 1` and no `justifyContent: 'center'` stretch for `size='inline'`; `full` keeps today's centring.
  - `limits the description width in icon mode` — description container `maxWidth` 280.
  - `uses the title testID default` — title `{text: 'T'}` without testID → `getByTestId('empty-state-title-test-id')`.
  - `renders a title element unwrapped` — `title={<Text testID='t-el'>X</Text>}` → `t-el` rendered and its parent is not the default title `Label` (no `empty-state-title-test-id`).
  - `still styles an object title` — `title={{text: 'T', variant: 'grey-900'}}` renders a Label with that colour.

- [ ] **Step 2: Run, confirm failure** — `yarn jest src/features/EmptyState` → new tests FAIL; existing ones PASS.

- [ ] **Step 3: Implement** — `EmptyStateIcon` (View circle, `accessible={false}`, `importantForAccessibility='no-hide-descendants'`, `accessibilityElementsHidden`; key → `Icon` with `color`, function → call it). In `EmptyState`: icon branch replaces the `Image`; warning via `__DEV__` guard; `inline` drops vertical centring and uses compact gaps; title/description branches use `isValidElement` to tell elements from `{text}` objects; title `testID` from `title.testID`.

- [ ] **Step 4: Run** — focused PASS; then `yarn test` (no existing snapshot changes), `yarn typecheck`, `yarn lint`.

- [ ] **Step 5: Commit** — `feat(empty-state): add tone-tinted icon circle and inline size`

### Task 2: Actions

**Files:**
- Create: `src/features/EmptyState/components/EmptyStateActions.tsx`
- Modify: `src/features/EmptyState/components/EmptyState.tsx`
- Test: `src/features/EmptyState/__tests__/EmptyState.test.tsx` (new `describe('actions')`)

**Interfaces:**
- Consumes: `EmptyStateAction`, `EmptyStateLinkAction` from Task 1.
- Produces: `EmptyStateActions` (internal) `{action?: EmptyStateAction; secondaryAction?: EmptyStateLinkAction; size?: Size | 'inline'}`.

- [ ] **Step 1: Write failing tests**
  - `renders a primary action button` — `action={{text: 'Tekrar dene', onPress, testID: 'retry'}}`: `getByTestId('retry')` shows the text; `fireEvent.press` calls `onPress` once; `variant` is passed to Button when given.
  - `renders a link action` — `secondaryAction={{text: 'Destek', onPress, testID: 'help'}}`: text shown, role `button`, press calls `onPress` once; appears after the primary action.
  - `renders no actions without props` — neither testID nor any Button present.
  - `works in image mode too` — `name` + `action` renders the button (actions are independent of `icon`).

- [ ] **Step 2: Run, confirm failure.**
- [ ] **Step 3: Implement** with Rott-UI `Button` for `action` (default look of `Button`, `variant` forwarded) and a pressable `Label`/text link for `secondaryAction` (whatever existing link-looking pattern the codebase already has; otherwise `Label` with `onPress` and `accessibilityRole='button'`). Spacing above actions: 24 (`full`) / 16 (`inline`).
- [ ] **Step 4: Run** — focused PASS; full gates.
- [ ] **Step 5: Commit** — `feat(empty-state): add primary and link actions`

### Task 3: Docs (EN + TR)

**Files:**
- Modify: `docs/docs/components/empty-state.md`, `docs/i18n/tr/docusaurus-plugin-content-docs/current/components/empty-state.md`

- [ ] **Step 1:** Replace the current "With Actions" example and props table, which document props that do not exist (`icon={{name,width,height}}`, `actions=[…]`), with the real API: icon circle with a key, icon with a render function (generic third-party icon example, no product names), tones, `action` / `secondaryAction`, `size='inline'`, and a props table covering existing (`name`, `title`, `description`, `imageProps`, `width`, `height`, `backgroundColor`, `testID`) and new props with types and defaults from Global Constraints. Note that title/description colours are set per call through the object form.
- [ ] **Step 2:** TR mirror with the same content; technical terms and prop names in English; heading ids `{#…}` matching EN anchors.
- [ ] **Step 3:** `cd docs && npm run build` → exit 0, no broken links.
- [ ] **Step 4: Commit** — `docs(empty-state): document icon circle, actions and sizes`
