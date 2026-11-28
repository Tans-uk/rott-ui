# Content: layout props in scroll mode (#27) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** In scroll mode, `Content` applies `gap`, `alignItems*`, `justifyContent*` and `row` to its scrolled children instead of the outer `View`.

**Architecture:** `ContentStyles` gains a third style entry, `layoutStyle`, holding only the layout keys. In scroll mode `Content` strips those keys from the outer view's style and puts `layoutStyle` into the scroll view's `contentContainerStyle`, between `scrollViewStyle` and the consumer's `contentContainerStyle`. Non-scroll mode is untouched.

**Tech Stack:** React Native, TypeScript, Jest + @testing-library/react-native, `react-native-keyboard-controller` (`KeyboardAwareScrollView`, mocked via `react-native-keyboard-controller/jest`).

**Spec:** `docs/superpowers/specs/2026-11-28-content-scroll-layout-props-design.md`

## Global Constraints

- Scroll mode = `scrollEnabled || keyboardAvoidingView` (the existing condition in `Content.tsx`).
- Content container order, later wins: `scrollViewStyle` → `layoutStyle` → consumer `contentContainerStyle`.
- Outer view in scroll mode: no `gap`, `alignItems`, `justifyContent`; `flexDirection` stays `'column'`.
- Non-scroll mode output must be byte-identical (existing snapshot must not change).
- `commonUiStyleProperties` must not change (every component uses it).
- Repo content in English; commits in English, conventional commits; no AI attribution in commits or PRs.
- Docs: update EN `docs/docs/components/content.md` and TR `docs/i18n/tr/docusaurus-plugin-content-docs/current/components/content.md`.
- Gates: `yarn test`, `yarn typecheck`, `yarn lint`.

## Review Focus

1. Consumer passes `style={{alignItems: 'center'}}` on a scrolling `Content` — `style` is consumer-owned and still applies to the outer view as today (we strip only what `Content` derived from props, not the consumer's `style`). Pinned in Task 1, test 6.
2. `row scrollEnabled` (the documented "Horizontal Layout" example) — children now lay out in a row inside a still-vertical scroll view; horizontal scrolling is NOT added. Pinned in Task 1, test 3; called out in docs (Task 2).
3. `gap={0}` — `commonUiStyleProperties` already drops falsy gap (`Number(props?.gap)`), so no `gap` key appears anywhere; must not throw. Pinned in Task 1, test 7.
4. `keyboardAvoidingView` without `scrollEnabled` follows the scroll path. Pinned in Task 1, test 5.
5. `justifyContentCenter` on short content still centers, because `flexGrow: 1` from `scrollViewStyle` stays in the container. Covered by test 1 (both keys present together).

---

### Task 1: Route layout props to the scroll container

**Files:**
- Modify: `src/features/Content/styles/Content.style.ts`
- Modify: `src/features/Content/components/Content.tsx`
- Test: `src/features/Content/__tests__/Content.test.tsx`

**Interfaces:**
- Produces: `ContentStyles(props).layoutStyle` — `{gap?, alignItems?, justifyContent?, flexDirection: 'row' | 'column'}`, the same values `defaultContentStyle` derives today for those keys.

Test helpers: read the container with `StyleSheet.flatten(getByTestId('scroll-view-test-id').props.contentContainerStyle)` and the outer view with `StyleSheet.flatten(getByTestId('content').props.style)` after rendering `<Content testID='content' …>`. (Verified 2026-11-28: both reads work under the current jest mock; before the fix the container is `{paddingBottom: 0, flexGrow: 1}` and the outer view carries `gap: 20, alignItems: 'center'`.)

- [ ] **Step 1: Write the failing tests** in a new `describe('scroll mode layout props (#27)')` block:
  1. `applies gap, alignItems and justifyContent to the scroll container` — `<Content testID='content' scrollEnabled gap={20} alignItemsCenter justifyContentCenter />`: container `toMatchObject({gap: 20, alignItems: 'center', justifyContent: 'center', flexGrow: 1})`.
  2. `keeps layout keys off the outer view` — same render: outer style has no `gap`, `alignItems`, `justifyContent` (`expect(outer).not.toHaveProperty('gap')` etc.) and `flexDirection` is `'column'`.
  3. `applies row to the scroll container only` — `<Content testID='content' scrollEnabled row />`: container `flexDirection: 'row'`; outer `flexDirection: 'column'`.
  4. `lets the consumer contentContainerStyle win` — `scrollEnabled gap={20} contentContainerStyle={{gap: 4}}`: container `gap` is `4`.
  5. `treats keyboardAvoidingView like scroll mode` — `<Content testID='content' keyboardAvoidingView gap={20} />`, read `keyboard-avoiding-view-test-id`: container `gap: 20`.
  6. `keeps the consumer style on the outer view` — `scrollEnabled style={{alignItems: 'center'}}`: outer `alignItems` is `'center'`, container has no `alignItems`.
  7. `ignores gap={0} without errors` — `scrollEnabled gap={0}`: neither style has a `gap` key.
  8. `leaves non-scroll mode unchanged` — `<Content testID='content' gap={20} alignItemsCenter />`: outer `toMatchObject({gap: 20, alignItems: 'center'})`.

- [ ] **Step 2: Run and confirm tests 1–5 fail** (6–8 may already pass)

Run: `yarn jest src/features/Content`
Expected: FAIL on 1–5; the existing snapshot test still passes.

- [ ] **Step 3: Add `layoutStyle` to `ContentStyles`**

Build it from `commonUiStyleProperties(props)`, picking only `gap`, `alignItems`, `justifyContent` (omit keys that are undefined), plus `flexDirection: props?.row ? 'row' : 'column'`. Leave `defaultContentStyle` and `scrollViewStyle` as they are.

- [ ] **Step 4: Use it in `Content.tsx`**

Compute `const isScroll = scrollEnabled || keyboardAvoidingView`. In scroll mode the outer style becomes `[defaultContentStyle without gap/alignItems/justifyContent and with flexDirection 'column', style]`; the container becomes `StyleSheet.flatten([contentStyles.scrollViewStyle, contentStyles.layoutStyle, contentContainerStyle])`. Non-scroll mode keeps the current expression exactly.

- [ ] **Step 5: Run the tests**

Run: `yarn jest src/features/Content`
Expected: all PASS, snapshot unchanged (no `-u`).

- [ ] **Step 6: Full gates**

Run: `yarn test && yarn typecheck && yarn lint`
Expected: all green. If any snapshot outside `Content` changes, stop and report it — it means a component renders a scrolling `Content` with layout props, and the diff must be reviewed, not auto-updated.

- [ ] **Step 7: Commit**

```bash
git add src/features/Content
git commit -m "fix(content): apply layout props to scrolled children (#27)"
```

### Task 2: Document the behavior (EN + TR)

**Files:**
- Modify: `docs/docs/components/content.md`
- Modify: `docs/i18n/tr/docusaurus-plugin-content-docs/current/components/content.md`

- [ ] **Step 1: Add a "Layout in scroll mode" note** after "Horizontal Layout" in both files: with `scrollEnabled` or `keyboardAvoidingView`, `gap`, `alignItems*`, `justifyContent*` and `row` apply to the scrolled children; `contentContainerStyle` overrides them; `row` lays children out horizontally but scrolling stays vertical. Include the issue's example (`scrollEnabled alignItemsCenter justifyContentCenter gap={20}`). TR text mirrors EN, technical terms stay English.

- [ ] **Step 2: Fix the wrong default in the props table** of both files: `scrollEnabled` default is `false` (code: `scrollEnabled = false`), not `true`.

- [ ] **Step 3: Build the docs**

Run: `cd docs && npm run build`
Expected: build succeeds with no broken-link errors.

- [ ] **Step 4: Commit**

```bash
git add docs/docs/components/content.md docs/i18n/tr/docusaurus-plugin-content-docs/current/components/content.md
git commit -m "docs(content): document layout props in scroll mode"
```

### Task 3: Prepare 0.12.1 (separate release branch, per repo convention)

Follows the 0.12.0 pattern (commit `1148c41`): own branch `chore/release-0.12.1` after the fix PR merges into `development`. The maintainer merges and publishes (npm 2FA).

**Files:**
- Modify: `package.json` (`"version": "0.12.1"`)
- Modify: `docs/docs/release-notes.md`
- Modify: `docs/i18n/tr/docusaurus-plugin-content-docs/current/release-notes.md`

- [ ] **Step 1: Add a 0.12.1 entry** to both release notes: Fixed — `Content` applies `gap`, `alignItems*`, `justifyContent*` and `row` to scrolled children (#27); behavior note: scrolling `Content`s that passed these props before now see them applied. Call it a visible layout change, not only "props now apply": with `alignItemsCenter`, the ScrollView used to shrink to its content width and sit centred (children read as one left-aligned block); now it is full width and each child is centred on its own. Name `Footer` too — it is `ContentProps` and forwards every prop to `Content`, so a scrolling `Footer` with `gap` or alignment props changes the same way. Also mention `flexWrap` now reaches the scroll container. TR heading ids follow the EN ones.
- [ ] **Step 2: Bump version, run `yarn test && yarn typecheck`**, expected green.
- [ ] **Step 3: Commit** `chore(release): prepare 0.12.1`.
