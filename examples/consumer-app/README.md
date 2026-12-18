# Rott UI example app

A React Native app built only from `@tansuk/rott-ui` components. It uses the library straight from
this repository's `src/`, so a change in the library shows here without a build.

## What it shows

Four tabs:

- **Components**: the library's name and version, and the dog. His nose is a `Button`, each eye a
  `Pressable`, the brows are `Badge`s; the line below names what you pressed. (The gallery of all
  components comes with the component pages.)
- **Apps**: three small apps.
  - **Wallet**: a balance, transactions, cards (freeze, limits, add a card), Send money.
  - **Shop**: products, a product page, a cart and Checkout.
  - **Account**: Sign in, a profile, settings and an Inbox.
- **Flows**: the three workflows, Send money, Checkout and Sign in. Each step opens the workflow at
  that step, with sensible values filled in.
- **Theme**: four coats (colour sets) that recolour the whole app while it runs, the
  `rott.config.ts` for each, the tones, and at the bottom **Library checks**: screens that put the
  cases of one library change side by side for checking by eye on a device.

Wallet and Shop work without signing in, because the app is a showroom; only Account asks for it.

Wallet, Shop, Account and the workflows are in English and Turkish (Account, Language). The app
starts in Turkish when the phone is set to Turkish, otherwise in English. Everything else is
English.

### What is fake

Everything. Money, balances, cards and card numbers, people, codes (any six digits work), orders,
deliveries and messages are made up, in `src/data/seed.ts` with their words in `src/i18n`. "Take a
photo" and "Choose from library" put in a sample picture: no camera or photo library opens.
Nothing is sent anywhere: the app makes no network requests. Nothing is stored: what you do (send money, freeze a card, fill the
cart) lasts until the app closes, and it starts fresh each time.

## Running it

### What you need

Read from the project's own files, except where a line says otherwise:

| | Version |
|---|---|
| Node.js | 20.19.0 (`.nvmrc` at the repository root) |
| Yarn | 3.6.1, shipped in the repository (`.yarn/releases`); any `yarn` on your path hands over to it |
| React Native | 0.80.2 |
| iOS | deployment target 15.1; Ruby 2.6.10 or newer; CocoaPods 1.13 or newer, but not 1.15.0 or 1.15.1 (`Gemfile`; the lock file was made with 1.16.2) |
| Android | JDK 17 (React Native's requirement; no file of the project names it); Android SDK platform 35 and build tools 35.0.0; NDK 27.1.12297006; minimum Android 7.0 (API 24) (`android/build.gradle`); Gradle 8.14.1 comes with the wrapper |

For the tools themselves (Xcode, Android Studio, an emulator) follow React Native's
[Set up your environment](https://reactnative.dev/docs/set-up-your-environment).

### First time, from a clean checkout

At the repository root:

```sh
yarn install
```

This installs the library and the app (a Yarn workspace). For iOS, install the pods too:

```sh
cd examples/consumer-app
bundle install
cd ios && bundle exec pod install && cd ..
```

Run `bundle exec pod install` again after a native dependency changes.

### Debug

Start Metro in one terminal, from `examples/consumer-app`:

```sh
yarn start
```

Then, in another:

```sh
yarn ios        # the iOS simulator
yarn android    # a running emulator, or a phone with USB debugging
```

From the repository root the same are `yarn example`, `yarn example:ios` and
`yarn example:android`.

On a physical iPhone, open `ios/UIExample.xcworkspace` in Xcode and pick your own team under
Signing & Capabilities first.

### Release

A release build carries its own JavaScript bundle, so it runs without Metro:

```sh
yarn ios --mode Release
yarn android --mode release
```

The Android release build is signed with the debug key (`android/app/build.gradle`): fine for
trying it, not for a store.

### Traps

**Android: the first clean release build fails in CMake.** The native build looks for the codegen
folders before Gradle has made them. Make them first, then build:

```sh
cd android
./gradlew generateCodegenArtifactsFromSchema
cd ..
yarn android --mode release
```

**Android: a release build shows old library code.** Gradle does not watch the library's `src/`,
which lies outside the app, so after a change there it calls `createBundleReleaseJsAndAssets` "up
to date" and keeps the old bundle. Make it bundle again, either by deleting its output:

```sh
rm -rf android/app/build/generated/assets/createBundleReleaseJsAndAssets
```

or by running the task again on its own:

```sh
cd android && ./gradlew app:createBundleReleaseJsAndAssets --rerun && cd ..
```

Debug builds load the code from Metro and do not have this problem.

**Metro: port 8081 is taken.** Another project's Metro on 8081 serves its own code to this app.
Start this one on another port, and give the app the same port:

```sh
yarn start --port 8082
yarn ios --port 8082
yarn android --port 8082
```

`--port` is built into the app (on iOS through `RCT_METRO_PORT`, on Android through Gradle), so an
app built for 8082 keeps asking for 8082. To point an installed debug app at another port without
building again, use the developer menu: Configure Bundler on iOS, Change Bundle Location on Android
(`localhost:8082`, after `adb reverse tcp:8082 tcp:8082`).

## Where things are

```
App.tsx                 providers (language, coat, demo data), RottProvider, navigation
rott.config.ts          the app's rott.config: the library defaults
src/
  navigation/           the root stack and its routes (types.ts), the tab bar, useOpen
  theme/                the four coats (coats.ts) and the current coat
  i18n/                 English (en.ts) and Turkish (tr.ts) texts, useText, the current language
  data/                 seed data (seed.ts), the in-memory store (store.tsx), amounts in cents
  art/                  the drawings: the dog, the products, the card's markings
  ui/                   shared pieces: headers, step header and footer, code block, rows
  features/
    home/ apps/ flows/ theme/       the four tabs
    wallet/ shop/ account/          the three apps and their workflows
    checks/                         Library checks: the device-check screens and their menu
__tests__/              Jest tests, one file per screen or part
test-utils/             helpers for the tests
```

Colours come from theme names everywhere except `src/theme/coats.ts` and the drawings in
`src/art`.

## Adding things

**A text.** Add it to `src/i18n/en.ts` in the group of its screen, then to `src/i18n/tr.ts`: the
type of `tr` is the shape of `en`, so `yarn typecheck:examples` fails until the Turkish is there.
Read it on the screen with `useText()`, for example `useText().wallet.sendMoney`. Texts outside
Wallet, Shop, Account and the workflows are English and written in place.

**A coat.** In `src/theme/coats.ts`, add its name to `CoatName` and `coatNames`, its six colours
to `table` and its tone changes (often none) to `tones`. Give the dog's ears a shade in `ears` in
`src/art/DogFace.tsx`. `__tests__/coats.test.tsx` then checks that the coat's text colours reach
4.5:1; update the list of coat names it expects.

**A screen.** Add its route and params to `RootStackParamList` in `src/navigation/types.ts`, and a
`Stack.Screen` to `src/navigation/RootNavigator.tsx`. Open it from anywhere with `useOpen()`:
`open('MyScreen')`, which opens it once even when tapped twice. Put `ScreenStatusBar` after the
screen's `Container`, as the other screens do, so the status bar icons suit its top. A screen of
one of the apps takes its title from `screens` in the texts.

**A library check.** Create the screen under `src/features/checks/<name>`, with the expected result
next to each case, and add it to the list in `src/features/checks/ScenarioMenuScreen.tsx`.

## Tests

From `examples/consumer-app`. The suite is large; on a laptop keep it to two workers and about
4 GB in total:

```sh
NODE_OPTIONS=--max-old-space-size=2048 yarn jest --maxWorkers=2 --workerIdleMemoryLimit=1GB
```

Give it a path to run one file, for example `__tests__/wallet.test.tsx`. Run one suite at a time.
The tests run at the default system text size; `test-utils/largeText.ts` sets a larger one.

Before a pull request, also run, from the repository root:

```sh
yarn typecheck:examples   # the app against the library's types
yarn lint                 # the library
```

and in `examples/consumer-app`:

```sh
yarn lint                 # the app
```

CI runs the app's tests and `yarn typecheck:examples` on every pull request.
