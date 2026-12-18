# Example App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the designed example app (four tabs, Wallet, Shop, Account, three workflows, 33 component pages) in `examples/consumer-app`.

**Architecture:** React Navigation with one flat root stack over a four-tab screen. Coat, language and demo data live above `RottProvider`, which remounts when the coat or the language changes while the navigation state is put back. Component pages are definitions rendered by one template.

**Tech Stack:** React Native 0.80.2, React 19.1, TypeScript, React Navigation 7, react-native-svg, Reanimated 4, Jest with React Native Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-17-example-app-design.md`

**Roles:** Opus writes the code, one task at a time. A reviewer checks each task before the next starts. The main session supervises, and is the only one that uses the iOS simulator and the Android emulator.

## Global Constraints

- Screens are built from the library's own components. Own views only where the spec allows it (`src/ui`, `src/art`).
- The order when the library gets in the way: fix a library bug with a test; otherwise a small local component, noted in the report. No new library features.
- Colours come from theme names, never hex, except in `src/theme/coats.ts` and the drawings in `src/art`. Text uses only the colour pairs listed in the spec.
- Touch targets at least 44 points. Every control has a label for screen readers. Motion stops when the system asks for reduced motion.
- Screens listed under "Ready for the Duo" are two separate halves under one thin parent. Nothing reads the window size once and keeps it.
- Wallet, Shop, Account and the workflows take every text from `src/i18n`. Everything else is English, written in place.
- No network, no real data, nothing saved between launches.
- Reference for layout and wording: the canvas files (path in each brief), `out/project/<Screen>.dc.html`. Where canvas and spec differ, the spec wins.
- Versions: `@react-navigation/native` ^7.5.3, `@react-navigation/native-stack` ^7.21.2, `@react-navigation/bottom-tabs` ^7.22.1, `react-native-screens` exactly 4.18.0 (the last line for React Native 0.80), `@react-native-clipboard/clipboard` ^1.17.2, `@react-native-community/datetimepicker` ^8.4.4.
- Tests: `NODE_OPTIONS=--max-old-space-size=2048 yarn jest --maxWorkers=2 --workerIdleMemoryLimit=1GB <paths>` in the library root or in `examples/consumer-app`. One run at a time, never `yarn test`.
- English, conventional commits, no AI attribution, no consumer, bank or brand names.

## Review Focus

| Input or condition | Expected | Pinned in |
|---|---|---|
| A button that opens a screen is tapped twice quickly | One screen opens | Task 3 |
| Android back, or the back swipe, on step 3 of a workflow | Goes to step 2, not out of the workflow | Task 7 |
| A code screen is left while its timer runs | No warning, no timer left over | Task 7 |
| "0.1 + 0.2" style amounts, an empty amount, an amount equal to the balance | Exact to the cent; empty is blocked; equal is allowed | Task 5 |
| The coat or language changes while a sheet is open, or three screens deep | The sheet closes, the person stays on the same screen | Task 4 |

## File Structure (`examples/consumer-app/src`)

| Path | Responsibility |
|---|---|
| `navigation/types.ts`, `RootNavigator.tsx`, `TabBar.tsx`, `useOpen.ts` | Routes, stack, tab bar, opening a screen once |
| `theme/coats.ts`, `theme/CoatProvider.tsx` | Four coats, current coat |
| `i18n/en.ts`, `i18n/tr.ts`, `i18n/LanguageProvider.tsx` | Texts, current language, `useText` |
| `data/seed.ts`, `data/store.tsx`, `data/money.ts` | Demo data, reducer, amounts in cents |
| `art/DogFace.tsx`, `art/CardMarkings.tsx`, `art/products.tsx`, `art/Lead.tsx` | Drawings |
| `ui/ScreenHeader.tsx`, `ui/CodeBlock.tsx`, `ui/Halves.tsx`, `ui/useSteps.ts` | Shared pieces |
| `features/{home,apps,flows,theme,wallet,shop,account}/` | Screens |
| `features/components/{types.ts,registry.ts,template/,pages/}` | Component pages |
| `features/checks/` | The existing menu and its 12 screens |

---

## Part 1: library changes, tabs, apps and workflows (first pull request)

### Task 1: Colours from `RottProvider` take effect

**Files:**
- Create: `src/theme/userColors.ts`
- Modify: `src/providers/RottProvider.tsx:63`, `src/providers/__tests__/RottProvider.test.tsx:49-55`
- Test: `src/providers/__tests__/RottProvider.colors.test.tsx` (create)
- Docs, English and Turkish: `theming/overview.md`, `theming/colors.md`, `theming/rott-config.md`, `release-notes.md`

**Interfaces:**
- Produces: `userColors: Record<string, string>`, the `colors` entries of `rott.config` that differ from the defaults. Not public.

- [ ] **Step 1: Write the failing tests**, in the style of `RottProvider.spreadTones.test.tsx` (isolated modules, `rott.config` mocked per case):

```tsx
// rott.config {}                              provider primary '#123456'  -> '#123456'
// rott.config {colors: {...defaults}}         provider primary '#123456'  -> '#123456'
// rott.config {colors: {primary: '#AA0000'}}  provider primary '#123456'  -> '#AA0000'
// rott.config {colors: {primary: '#AA0000'}}  provider {}                 -> colors.danger is undefined
// provider primary '#123456', then config removed -> back to the default
// provider brandX '#abcabc' -> '#abcabc' (works today, must stay)
```

- [ ] **Step 2: Run them** and confirm the first two fail.
- [ ] **Step 3: Implement:** `colors: {...theme.colors, ...config.colors, ...userColors}`. Change the old `white` test to the new rule.
- [ ] **Step 4: Docs.** "Takes effect" entry with a "Check:" line; say that a live change only shows where something renders again.
- [ ] **Step 5: Verify** the full library suite, `yarn typecheck`, `yarn lint`, docs build.
- [ ] **Step 6: Commit** `fix(theme): let RottProvider override the built-in colours`

### Task 2: Three library bugs

**Files:**
- Modify: `package.json` (peerDependencies), `DateInput.tsx:71`, `src/libs/i18n/{en-US,tr-TR}.json`, `buttonProps.interface.ts:18-19`, `DEPLOYMENT_GUIDE.md:90`
- Docs, English and Turkish: `getting-started/installation.md`, `components/input-date.md`, `release-notes.md`
- Test: the matching `__tests__` files

- [ ] **Step 1: Write the failing tests**

```tsx
// DateInput without placeholder: English shows 'Select a date', Turkish 'Lütfen bir tarih seçiniz'
// @ts-expect-error on <Button size={{height: 'huge'}} />; <Button size={{height: 'xl'}} /> compiles
// package.json: every package imported by src is a dependency or a peer dependency
```

- [ ] **Step 2: Run them** and confirm they fail.
- [ ] **Step 3: Implement.** New key `INPUT.DATE.PLACEHOLDER`. `width` and `height` become `Size | number`. Peer range `>=8.0.0`. If the last test finds more missing packages, add them too and say which.
- [ ] **Step 4: Verify** as in Task 1, plus the FlashList 1.x set.
- [ ] **Step 5: Commit** one per bug.

### Task 3: Navigation shell

**Files:**
- Create: `navigation/*`, `features/checks/*` (moved from `features/scenarios`), placeholder screens for the four tabs
- Modify: `App.tsx`, `package.json`, `jest.setup.js`, `ios/Podfile.lock`, Android `MainActivity`
- Delete: `ExampleProvider.tsx`, the stale `package-lock.json` (the repo uses Yarn)
- Test: `__tests__/navigation.test.tsx`

**Interfaces:**
- Produces:

```ts
type RootStackParamList = {
  Tabs: {screen?: 'Components' | 'Apps' | 'Flows' | 'Theme'} | undefined
  Component: {name: string}
  Wallet: undefined; Cards: undefined; SendMoney: {step?: number} | undefined
  Shop: undefined; Product: {id: ProductId}; Checkout: {step?: number} | undefined
  SignIn: {step?: number} | undefined; Account: undefined; Inbox: undefined
  Checks: undefined
}
type ProductId = 'lead' | 'bowl' | 'toy' | 'bed' | 'collar' | 'flask'
useOpen(): <N extends keyof RootStackParamList>(name: N, params?: RootStackParamList[N]) => void
```

- [ ] **Step 1: Install** the packages and swap the date picker. Confirm one copy of React and React Native in the app's bundle, as for the asset registry in `metro.config.js`.
- [ ] **Step 2: Write the failing tests:** four tabs with the right one selected (`accessibilityState.selected`); calling `open('Checks')` twice in a row pushes one screen; "Library checks" leads to all 12 existing screens and back.
- [ ] **Step 3: Implement.** JavaScript tabs with the app's own `TabBar`. `headerShown: false`; screens bring their own header.
- [ ] **Step 4: Verify** the app's tests and `yarn typecheck:examples`.
- [ ] **Step 5: Supervisor:** builds and opens the app on iOS and on Android (the first Android run of the font setup).
- [ ] **Step 6: Commit** `feat(example): add navigation and the four tabs`

### Task 4: Coats, language and the Theme tab

**Files:**
- Create: `theme/*`, `i18n/*`, `features/theme/*`, `ui/CodeBlock.tsx`, `ui/ScreenHeader.tsx`, `ui/Halves.tsx`, `art/DogFace.tsx`
- Delete: `I18nProvider.tsx`, `contexts/`
- Test: `__tests__/{coats,language,themeTab}.test.tsx`

**Interfaces:**
- Produces:

```ts
type CoatName = 'Rottweiler' | 'Weimaraner' | 'Golden' | 'Husky'
coatColors(name: CoatName): Record<string, string>      // all names from the spec's table, plus neutral-alpha-*
useCoat(): {coat: CoatName; setCoat(name: CoatName): void}
useLanguage(): {language: 'en' | 'tr'; setLanguage(l: 'en' | 'tr'): void}
useText(): Texts                                        // Texts = typeof en; tr must satisfy it
<DogFace width mood='happy' | 'calm' | 'sad' | 'asleep' | 'curious' coat? />
<CodeBlock code={string} />   <Halves first={ReactNode} second={ReactNode} />
```

- Texts do not go through a second `IntlProvider`: nested inside the app it would hide the library's own texts from the library's components.

- [ ] **Step 1: Write the failing tests**

```tsx
// every coat passes every pair from the spec at 4.5:1 (reuse the contrast formula)
// tr has exactly the keys of en, and no value is empty
// picking Husky: a Button's background becomes '#1F6A8C' and the Theme tab is still selected
// on Tabs > Checks, with a sheet open: changing the coat closes the sheet and keeps Checks open
// phone language Turkish starts in 'tr', anything else in 'en'
// Türkçe: an empty List shows the library's Turkish text
```

- [ ] **Step 2: Run** and confirm they fail.
- [ ] **Step 3: Implement.** Order of providers: language, coat, demo data, then `<RottProvider key={coat + language} config={…}>`, then `NavigationContainer` with the kept state as `initialState`.
- [ ] **Step 4: Verify** as in Task 3.
- [ ] **Step 5: Commit** `feat(example): pick a coat and a language`

### Task 5: Demo data

**Files:**
- Create: `data/{money,seed}.ts`, `data/store.tsx`
- Test: `__tests__/{money,store}.test.ts`

**Interfaces:**
- Produces:

```ts
type Cents = number
parseAmount(text: string): Cents | null     // '' and '.' -> null; '0.1' -> 10; '19.999' -> 1999
formatMoney(cents: Cents): string            // 421860 -> '$4,218.60'; the same in both languages
useDemo(): {state: DemoState; dispatch: Dispatch<DemoAction>}
type DemoAction =
  | {type: 'sendMoney'; to: string; amount: Cents; note: string; favourite: boolean}
  | {type: 'setQuantity'; id: ProductId; length?: string; quantity: number}
  | {type: 'placeOrder'; pay: 'wallet' | 'card'; slot: string}
  | {type: 'setCard'; change: Partial<CardState>} | {type: 'addCard'; last4: string}
  | {type: 'signIn'; name: string; news: boolean} | {type: 'signOut'}
  | {type: 'read'; id: string} | {type: 'readAll'} | {type: 'setAlert'; key: 'payments' | 'haptics'; on: boolean}
cartTotals(cart): {subtotal: Cents; delivery: Cents; total: Cents; toFreeDelivery: Cents}
```

- [ ] **Step 1: Write the failing tests**

```ts
// start: balance 421860, cart lead x1 and bowl x1
// sendMoney 4000 -> balance 417860 and a new first transaction of -4000
// sendMoney equal to the balance -> 0; above the balance -> state unchanged
// cartTotals: 5600 -> delivery 0; 3800 -> delivery 500, toFreeDelivery 1200; empty -> all 0
// placeOrder 'wallet' lowers the balance, adds a message, empties the cart; 'card' leaves the balance
// quantity 0 removes the line
```

- [ ] **Step 2 to 4:** run, implement as a pure reducer, run again.
- [ ] **Step 5: Commit** `feat(example): add the demo data`

### Task 6: Wallet home and Cards

**Files:**
- Create: `features/wallet/{WalletScreen,CardsScreen,AddCardSheet,WalletMenu}.tsx`, `art/CardMarkings.tsx`
- Test: `__tests__/wallet.test.tsx`

- [ ] **Step 1: Write the failing tests:** hiding the balance; the three filters; freezing asks first, dims the card and disables its settings; unfreezing does not ask; the add button stays disabled until number, expiry and CVC are complete, then the alert names the last four digits; copying the card number; the menu leads to all five places.
- [ ] **Step 2 to 4:** run, implement, run again.
- [ ] **Step 5: Commit** `feat(example): add the wallet and its cards`

### Task 7: Send money

**Files:**
- Create: `ui/useSteps.ts`, `features/wallet/send/*` (one file per step), `ui/CodeEntry.tsx`
- Test: `__tests__/{useSteps,sendMoney}.test.tsx`

**Interfaces:**
- Produces: `useSteps(count: number, start?: number): {step: number; next(): void; back(): void; restart(): void}`. `back` on the first step leaves the screen. It also handles the Android back button and turns the back swipe into a step back.
- Produces: `<CodeEntry onComplete={(code: string) => void} />`: six digits, a 90-second timer, "Send a new one". Used by Sign in too.

- [ ] **Step 1: Write the failing tests:** the whole path from contact to result lowers the balance; IBAN path; search without a match; amount empty, equal to and above the balance; Android back on step 3 goes to step 2; leaving during the timer leaves no timer behind; opened at step 4 it has sensible values; "Send another" starts again.
- [ ] **Step 2 to 4:** run, implement, run again.
- [ ] **Step 5: Commit** `feat(example): add the send money workflow`

### Task 8: Shop and Checkout

**Files:**
- Create: `art/{products,Lead}.tsx`, `features/shop/*`, `features/shop/checkout/*`
- Test: `__tests__/{shop,checkout}.test.tsx`

- [ ] **Step 1: Write the failing tests:** search and category together, and clearing them; the cart badge; "Add for $…" follows the quantity; the toast opens the cart; totals and the free-delivery line; an empty cart; delivery time chosen in the sheet appears in the review; card payment blocked until complete; the order lowers the balance only when paid from the wallet.
- [ ] **Step 2 to 4:** run, implement, run again.
- [ ] **Step 5: Commit** `feat(example): add the shop and its checkout`

### Task 9: Account, Sign in and Inbox

**Files:**
- Create: `features/account/{AccountScreen,InboxScreen}.tsx`, `features/account/signIn/*`
- Test: `__tests__/{account,signIn}.test.tsx`

- [ ] **Step 1: Write the failing tests:** sign-in from the number to Account with the entered name and initials; terms must be accepted; language change from Account switches its texts and stays on Account; sign out asks first; unread filter, reading one, reading all, the empty state, refresh shows loading rows.
- [ ] **Step 2 to 4:** run, implement, run again.
- [ ] **Step 5: Commit** `feat(example): add account, sign-in and inbox`

### Task 10: The dog, Apps and Flows

**Files:**
- Create: `features/home/{HomeScreen,LiveDog}.tsx`, `features/apps/AppsScreen.tsx`, `features/flows/FlowsScreen.tsx`
- Test: `__tests__/{home,apps,flows}.test.tsx`

- [ ] **Step 1: Write the failing tests:** nose, eyes and brows each react and change the line below; blinking stops with reduced motion and while a part is pressed; the version equals `package.json`; every app block and every one of the 12 workflow steps opens the right screen at the right step.
- [ ] **Step 2 to 4:** run, implement, run again. The line below the dog has no link while the component's page does not exist.
- [ ] **Step 5: Commit** `feat(example): add the dog, the apps and the workflows`

### Task 11: CI, README and the first pull request

- [ ] **Step 1:** CI step "Run the example app's tests" after the library's tests, with `--maxWorkers=2`.
- [ ] **Step 2:** Replace `examples/consumer-app/README.md`: how to run it on iOS and Android, where things are, what is fake.
- [ ] **Step 3: Supervisor:** every screen on the iOS simulator and the Android emulator against the canvas; large system text; reduced motion; VoiceOver and TalkBack on the home screen and Send money; all four coats; both languages. Findings go back to Opus.
- [ ] **Step 4:** Whole-branch review, fixes, then ask the maintainer before pushing and opening the pull request.

---

## Part 2: the 33 component pages (second pull request)

### Task 12: Template, gallery and three pages

**Files:**
- Create: `features/components/{types,registry}.ts`, `template/*`, `pages/{Button,Input,Modal}.tsx`, `features/home/Gallery.tsx`
- Create: `__tests__/{pages,gallery}.test.tsx`, `__tests__/writeSnippets.test.ts`, `tsconfig.snippets.json`
- Modify: root `package.json` (`typecheck:examples`), `.gitignore`

**Interfaces:**
- Produces: `ComponentPage<State>` exactly as in the spec, plus `setup?: string`, declarations the sample code needs but does not show. `registry: ComponentPage<any>[]` in gallery order.
- `states(page)`: the starting state, then each value of each control on its own. Used by the page tests and by the snippet writer.

- [ ] **Step 1: Write the failing tests**

```tsx
// pages.test: for every page in the registry and every state of states(page):
//   the preview renders, console.error and console.warn are not called
// pages.test: changing a control changes the code; copy puts exactly that code on the clipboard
// gallery.test: a tile per registered page, in its category; 'toast', 'otp' and 'TOGGLE' find the right ones;
//   no match shows the curious dog; clearing brings everything back; searching hides the dog
```

- [ ] **Step 2: Implement.** `writeSnippets.test.ts` writes one file per state to `.snippets/` only when `WRITE_SNIPPETS=1`, each importing the library exports its code names. `typecheck:examples` runs it and then `tsc -p tsconfig.snippets.json`.
- [ ] **Step 3: Prove the check works:** a wrong prop in one page's code makes `yarn typecheck:examples` fail; then undo it.
- [ ] **Step 4: Commit** `feat(example): add the component gallery and its first pages`

### Task 13: Navigation and Input pages

Pressable, Tab, TabWidget, BottomMenu, Toggle, ToggleRow.

- [ ] Controls and examples exactly as in the spec's table; each page is one file and one line in the registry; the tests from Task 12 cover them without changes. "In a real screen" opens the named screen.
- [ ] Commit `feat(example): add the navigation and input pages`

### Task 14: Display pages

Label, Badge, Avatar, Chip, Icon, Image, EmptyState, Skeleton.

- [ ] As Task 13. The Icon page lists every built-in icon from `defaultThemeConfig.icons`, in a list that stays fast.
- [ ] Commit `feat(example): add the display pages`

### Task 15: Feedback pages

Alert, AlertDialog, ActionMenu, Notification, Result, Timer.

- [ ] As Task 13. Extra tests: the preview's button opens the real dialog, menu and toast; the AlertDialog page shows which answer came back.
- [ ] Commit `feat(example): add the feedback pages`

### Task 16: Data and layout pages

List, CommonItem, Separator, FormContainer, ImageBackground, Container, Content, Header, Footer, Item.

- [ ] As Task 13. Extra test: the registry has exactly the 33 names of the spec's table.
- [ ] Commit `feat(example): add the data and layout pages`

### Task 17: Finish

- [ ] The dog's line links to the Button, Pressable and Badge pages.
- [ ] README: how to add a page.
- [ ] **Supervisor:** all 33 pages on iOS and Android; whole-branch review; ask before pushing and opening the pull request.
