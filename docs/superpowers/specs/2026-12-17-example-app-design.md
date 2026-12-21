# Example app: the designed app in `examples/consumer-app`

Status: approved by the maintainer on 2026-12-17. Points marked **(call)** were decided while writing, not by the maintainer.

## Why

Rott UI has never had a real example app, only a menu of manual test screens. People who consider the library cannot see what it looks like in an app, and cannot try its components. A full design exists: 55 phone screens on the design canvas. This builds it.

Success means: someone opens the app, presses the dog's nose, finds any component in a few seconds, changes its props and copies code that compiles.

## Goals

1. Every component is on show, can be used, and has code to copy.
2. Three small apps and three workflows show the components working together.
3. Built with the library's own components, so the app also proves that they work.
4. Runs on iOS and Android.

Not goals: the iPhone Duo layouts (separate plan), a backend or real payments, saving data between launches, an App Store release, changes to `examples/consumer-app-external`.

Failure would be: screens drawn with custom views beside the library, sample code that does not compile, or pages that go stale when a component changes.

## Decided by the maintainer

| Topic | Decision |
|---|---|
| Moving between screens | React Navigation |
| The 12 existing test screens | Stay, behind a "Library checks" link at the bottom of the Theme tab |
| Order | Apps and workflows first, then all 33 component pages |
| Component pages | One shared template; each component adds only its own details |
| Picking a coat | Recolours the whole app, live |
| Languages | Wallet, Shop, Account and the workflows in English and Turkish; everything else in English |
| iPhone Duo | Must not become much more expensive because of this |

## Approaches considered for the component pages

| Approach | For | Against |
|---|---|---|
| **One template fed by a definition per component (chosen)** | Consistent; a new component needs one small file; one place to test | Unusual components need an escape hatch |
| 33 separate screens | Full freedom | Much more code; pages drift apart |
| A ready-made tool such as Storybook | Controls come for free | Looks like the tool, not the design; a heavy dependency |

## Library changes

### Colours from `RottProvider` take effect

`RottProvider config={{colors: {primary: '#f00'}}}` is documented in `theming/overview.md`, but has no effect: the theme's own colours always win the merge. Fonts, tones, modal options and the reference device already merge in the right order.

New rule: a colour from the provider wins unless `rott.config` itself changes that colour. An entry in `rott.config` that equals the library default does not count as a change, the same as for `fontFamilies`, so a config that spreads `defaultThemeConfig` no longer blocks the provider.

What stays: `rott.config` colours win over the provider, and a `rott.config` with its own `colors` still replaces the default palette, so names it leaves out stay missing unless the provider adds them. Both are documented today.

It ships in 0.18.0 as "takes effect", with a "Check:" line, because an app that already passes built-in colours to the provider will now see them. One existing test states the old rule for `white`; it changes to the new rule.

Components read the theme and the language while rendering, so a change only shows where something renders again. The example app remounts its content when the coat or the language changes, and puts the navigation state back, so the person stays where they were. **(call)** The docs say that a live change needs this.

### Bugs to fix in the same pull request

The reader who checked this document found three. The maintainer's rule is to fix such bugs where they are found.

- **Missing package:** the date input needs `@react-native-community/datetimepicker`, but the library neither lists it as a peer dependency nor mentions it in the installation docs. Add both. The example app has `react-native-date-picker` instead, which nothing uses; swap them.
- **Turkish text for everyone:** the date input's default placeholder is hard-coded ("Lütfen bir tarih seçiniz"). It moves to the translated texts.
- **Type that checks nothing:** `Button`'s `size.height` and `size.width` are meant to leave out `xl` and `xxl`, but accept any text. Both sizes work and are documented, so the type becomes `Size | number`.

## Structure

```
examples/consumer-app/
  App.tsx                 providers, coat, language, navigation
  src/
    navigation/           root stack, tab bar, typed routes
    theme/                the four coats, CoatProvider
    data/                 seed data and the in-memory store
    i18n/                 en and tr texts of the apps and workflows
    art/                  dog faces and product drawings (react-native-svg)
    ui/                   shared pieces: screen header, tab bar, tile, code block
    features/
      home/  apps/  flows/  theme/
      wallet/  shop/  account/
      components/
        template/         the page template, controls, code block
        pages/            one definition per component
      checks/             the existing scenario menu and its screens, unchanged
```

A screen with two parts that belong together (listed under "Ready for the Duo") is two components placed by one thin parent.

### New dependencies (example app only)

`@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`, `react-native-screens`, and `@react-native-clipboard/clipboard` for the copy buttons. `react-native-date-picker` is replaced by `@react-native-community/datetimepicker`. Tabs use the JavaScript tab bar, not native tabs: native tabs had open bugs on the iPhone Duo. The plan's first step confirms versions that work with React Native 0.80.2.

## Screens

Reference size 390 × 844. Colours and fonts come from the theme. `display` (Bricolage Grotesque) is used for screen titles, app names and tile names; everything else is Public Sans. Touch targets are at least 44 points. Text reaches 4.5:1.

### Main tabs

A dark bar with **Components**, **Apps**, **Flows** and **Theme**. The active tab is a tan pill with dark text. It is a small component of the app, made of `Item`, `Pressable`, `Icon` and `Label`: the library's `BottomMenu` is always tan and has no active state. The mini apps do use `BottomMenu`.

**Components.** A dark header with "Rott UI", the version from `package.json`, and the dog. Every part of his face works: the nose is a `Button` (ears up, tongue out), each eye a `Pressable` (closes), the brows are `Badge`s (rise). A line below names the part and links to its page; at rest it says "Go on, press the nose". He blinks every few seconds, not when the system asks for reduced motion. Below: a search field, category chips (All, Navigation, Input, Display, Feedback, Data & utility, Layout), and a two-column grid of tiles by category. Each tile shows the real component, small and not interactive, hidden from screen readers; the tile itself is one button with the component's name. Search also matches extra words, for example "toast" finds Notification and "otp" finds Input. No match: the curious dog, "Nothing by that name", and a button that clears the search. Searching hides the dog.

A tile appears only once its page exists, so the app is complete at every step. **(call)**

**Apps.** Three large blocks filling the screen: Wallet (dark, with the dog), Shop (tan, with the lead), Account (rust, with switches).

**Flows.** Send money (5 steps), Checkout (4) and Sign in (3). The numbered steps hang on a dog lead. A step opens the workflow at that step with sensible values filled in; "Start" opens the first.

**Theme.** "Pick a coat": Rottweiler, Weimaraner, Golden, Husky. Picking one recolours the whole app. Below: sample components, the `rott.config.ts` for that coat with a copy button, the six tones, and at the bottom "Library checks".

| Coat | `grey-900` | `grey-800` | `secondary` | `primary` | `primary-100` | `primary-800` |
|---|---|---|---|---|---|---|
| Rottweiler | `#1F1915` | `#33291F` | `#EBA75E` | `#A33C08` | `#F8E2D4` | `#7A2C05` |
| Weimaraner | `#4A4A55` | `#505059` | `#C9C3CF` | `#5B4B8A` | `#E6E1F2` | `#453873` |
| Golden | `#7A4A12` | `#834F14` | `#FFD58A` | `#9A5B00` | `#FFF0D2` | `#734300` |
| Husky | `#26323D` | `#334350` | `#DCE6EC` | `#1F6A8C` | `#DDEFF7` | `#154E68` |

`primary-700` equals `primary`. The `neutral-alpha-*` colours use the coat's `grey-900`. All other colours stay.

Each coat must reach 4.5:1 for these pairs, and a test checks it:

- white on `grey-900`, `grey-800` and `primary`; `grey-100` on `grey-900` and `grey-800`
- `grey-900` on white, `grey-100` and `secondary`
- `primary` on white, `grey-100` and `primary-100`; `primary-800` on `primary-100`
- `secondary` on `grey-900` and `grey-800`
- `neutral-alpha-900` on white and `grey-100`

The app uses no other pairs for text. Quiet text is `neutral-alpha-900` on light and `grey-100` on dark. `grey-200` is only for lines, icons that are off, and the library's own placeholders. If a value in the table fails, it is adjusted until it passes. **(call: `grey-800` and `primary-800` of the last three coats)**

### Wallet

- **Home:** total balance $4,218.60 with a button that hides it, "Send money" and "My cards", and transactions filtered by All, Income and Spending. Bottom menu: Wallet, Cards, Send (raised), Inbox, Account.
- **Cards:** the Everyday card (•••• 4821, Mara Lindqvist, 08/29) with the dog's markings. Settings: freeze (asks first; unfreezing does not), online payments, contactless, payment alerts (locked on, "Required"), spending limit, copy the card number. A frozen card looks dimmed with the sleeping dog, and its other settings are disabled. Adding a card opens a sheet with number, expiry and CVC; the button is enabled when all three are complete, and an alert confirms.
- **Send money:** (1) choose a contact, with search, or enter an IBAN and account holder; (2) amount, with quick amounts ($20, $40, $100, $250), a note, and an error above the balance; (3) review, and save as a favourite; (4) six-digit code with a 90-second timer and "Send a new one"; (5) result, with "Done" and "Send another".

### Shop

- **Home:** search, category chips (Everything, Walk, Meals, Play, Rest) and six products: leather lead $38, steel bowl $18, rope toy $12, wool bed $84, waxed collar $29, travel flask $24. No match: an empty state that clears the filters. The cart button shows the number of items.
- **Product:** drawing, stock badge, length chips, Details / Care / Delivery tabs, quantity, favourite, and "Add for $…". A toast opens the cart.
- **Checkout:** (1) cart with quantities, subtotal, delivery (free from $50, otherwise $5), total, and an empty state; (2) name, address, delivery time in a sheet, note, "Leave it at the door"; (3) pay with Wallet or another card; (4) result.

### Account

- **Sign in:** (1) phone number and terms; (2) code with timer; (3) name, date of birth, product news. It ends on Account.
- **Account:** photo menu, verified badge, alert settings, language, links to Cards and the docs, and sign out (asks first, then opens Sign in).
- **Inbox:** All and Unread, opening a message marks it read, pull to refresh with loading rows, "Mark all as read", and an empty state.

The language choice is one setting for the whole app. It switches the texts of the apps and workflows, and the library's own words (Cancel, "No data found!", the help on a CVC field) everywhere, component pages included. **(call)** The app starts in the phone's language if that is Turkish, otherwise in English; today it starts in French, which it has no texts for.

"Any six digits work here" stands next to each code field. No real data is asked for or stored.

### Data **(call)**

One in-memory store with seed data. Actions have effects across the apps until the next launch: sending money lowers the balance and adds a transaction, paying an order from the wallet does the same and adds a message, the cart survives leaving the Shop, a frozen card stays frozen. Amounts are handled in cents.

## Component pages

The template has, from top to bottom: a dark header (back, "Docs" link, name, one sentence), the live preview on tan, the controls as chips, the code with a copy button, and examples. A definition provides:

```ts
interface ComponentPage<State> {
  name: string                    // 'Button'
  category: Category
  docs: string                    // path under /docs/components
  summary: string
  keywords?: string[]             // extra search words
  tile: {span: 1 | 2; tone: TileTone; render: () => ReactNode}
  initial: State
  controls: Control<State>[]      // label, key of State, values
  preview: (state: State, set: (next: Partial<State>) => void) => ReactNode
  code: (state: State) => string
  examples: {title: string; render: () => ReactNode}[]
}
```

Anything unusual goes into `preview`, which may be a component of its own. Preview and code come from the same state. A control is not always one prop: "raised item" on BottomMenu gives one item an image and moves it up with `containerStyle`, "dark overlay" on ImageBackground adds an `Item` with a see-through dark background, "direction" on Item is `row`, and "thickness" on Separator is `height` or `width`. The code shows what is really written. The code shows the real export names, for example `TimerComponent` and `ResultScreen` on the Timer and Result pages. Components that open from anywhere (Modal, AlertDialog, ActionMenu, Notification) have a button in the preview that opens the real thing.

| Component | Controls | Examples |
|---|---|---|
| **Navigation** | | |
| Button | variant: primary, secondary, danger, success, mint, white, primary-outline; size.height: xs, sm, md, lg, xl; state: default, loading, disabled; icon: none, left, right | Two choices; ButtonGroup |
| Pressable | disabled | A whole card |
| Tab | isSelected: Day, Week | Three across; When to use TabWidget instead |
| TabWidget | variant: segmented, underline; appearance: outline, soft, solid; tone: neutral, primary, success, danger | Solid, success tone; As a filter, without pages |
| BottomMenu | items: 3, 5; raised item | Three items; In a real screen |
| **Input** | | |
| Input | type: default, default multiline, email, password, phone, amount, numeric, creditCard, expireDate, cvc, iban, otp, pinPassword, plateNumber, date, select, multiSelect, checkbox, toggle, statement; state: default, error, disabled | Icons on either side; Card details together; Code entry with a timer |
| Toggle | size: sm, md; disabled | On, off and disabled; With a title |
| ToggleRow | description; leftIcon; locked | Settings list |
| **Display** | | |
| Label | fontSize: xs to xxxl; fontWeight: 300, 400, 500, 700; variant: grey-900, primary, danger, success | The type scale |
| Badge | tone: six; appearance: soft, solid; size: sm, md; shape: rounded, pill; icon | Order states |
| Avatar | content: initials, photo, icon; size: xs to xl; tone: six | In a list |
| Chip | ChipGroup: single, multiple; appearance: outline, soft, solid; tone: primary, success, warning, danger; size: sm, md | Solid, with remove; As filters in Shop |
| Icon | size: 16, 24, 32, 48, 64; variant: primary, grey-900, danger, success, warning | Pick one (all built-in icons) |
| Image | resizeMode: cover, contain; borderRadius: 0, 12, 40 | Bundled images |
| EmptyState | tone: primary, neutral, warning, danger; actions: both, one, none | With a bundled image |
| Skeleton | show; animation | A product card; While a list refreshes |
| **Feedback** | | |
| Modal | height: auto, 50, 90; sheetRadius: 0, 12, 24; showHandle | With a header; Close it from code |
| Alert | tone: info, success, warning, danger; appearance: soft, solid; action | One line |
| AlertDialog | presentation: dialog, sheet | With an icon; In a real screen |
| ActionMenu | title | Without a title; In a real screen |
| Notification | method: success, warning, danger, info; description | All four; In a real screen |
| Result | state: rott-happy, rott-sad, rott-curious | Register the screen once |
| Timer | useTimer from: 30, 90, 180 | Resend a code |
| **Data & utility** | | |
| List | state: data, loading, empty; renderSeparator | Swipe to favourite; In the example apps |
| CommonItem | leftIcon: icon, avatar, none; right side: chevron, text, radio, check; badge | CommonItemGroup |
| Separator | orientation; thickness: 1, 2, 4; variant: neutral-alpha-200, grey-200, primary | Between rows |
| FormContainer | theme: light, dark | Dark theme; In the example apps |
| ImageBackground | dark overlay | Centred content; As a payment card |
| **Layout** | | |
| Container | backgroundColor: grey-800, white, primary; padding; center | Header, content and footer |
| Content | scrollEnabled; paddingHorizontal: 0, 16, 24 | Tracking the scroll position |
| Header | back; subTitle; rightIcon: settings, search, none | On a light screen |
| Footer | buttons: one, two; gap: 8, 16, 24 | With a total |
| Item | direction; justifyContent: FlexStart, Center, SpaceBetween; gap: 0, 8, 16 | Icon and label |

"In a real screen" links to the place in Wallet, Shop or Account that uses the component. "In the example apps" is for a component that none of those apps uses: it opens no screen, and says why the apps do without the component.

## When the library gets in the way

If a screen cannot be built with the library's components, the order is: fix a library bug in the same pull request with a test; otherwise use a small local component in `src/ui` and note the gap in the pull request. No new library features for the sake of the example app.

## Ready for the Duo

These screens are built as two separate halves, so that the planned `TwoPane` can place them side by side later: Components (dog, tiles), Apps, Flows, Theme, the component page (preview and controls, code and examples), Wallet home, Cards, Send money, Shop and Product, Checkout, Sign in, Account and Inbox. Nothing reads the window size once and keeps it. No other Duo work happens here.

## Checks

- **Jest (example app):** every component page renders with each value of each control, one at a time from the starting state, without warnings; every workflow runs from the first step to the result, including its errors; the store's amounts; every English text has a Turkish one; every coat passes the colour pairs above; search finds each component by name.
- **Sample code:** a script writes the code of every page to a git-ignored folder, for each value of each control, one at a time from the starting state, and type-checks it against the library. It runs as part of `yarn typecheck:examples`. Combinations are not checked. **(call)**
- **CI:** runs the example app's tests; today it only type-checks the app. **(call)**
- **Library:** unit tests for the colour rule and the three bugs, and the docs in English and Turkish.
- **By hand:** iOS simulator and Android emulator, screen by screen against the canvas; large system text; reduced motion; VoiceOver and TalkBack on the home screen and one workflow. This is also the first Android run of the new font setup.

## Delivery

Two pull requests into `development`, no release in between:

1. The library changes, navigation, the four tabs, Wallet, Shop, Account and the workflows. The Components tab shows the dog; the gallery below it waits for the pages.
2. The gallery and all 33 component pages, by category.

Opus writes the code, one task at a time; each task is reviewed before the next starts. The existing README of the example app is replaced with how to run it and how to add a page.
