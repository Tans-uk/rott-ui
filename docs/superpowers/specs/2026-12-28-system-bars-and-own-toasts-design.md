# 0.20.0: own system bars, own toasts and three fewer packages

Status: approved by the maintainer on 2026-12-28.

This is the third of four releases that take the required packages down. 0.19.0 brought the contact picker and removed five packages. 0.21.0 and later (`react-intl`, icons compiled in the package build) follow and are not part of this work.

## Why

An app that installs Rott UI still has to install three packages that do little for it:

| Package | What the library uses it for | State |
|---|---|---|
| `react-native-edge-to-edge` | the colour of the system bars and hiding the top one, in `Container` | deprecated by its author |
| `react-native-toast-notifications` | the list and the motion behind `Notification` | last release August 2023; reads React Native's deprecated `SafeAreaView` |
| `react-native-device-info` | two cut-out flags, the system version, the total memory | current, but it knows a cut-out by the model's name, so the flags are false on every phone newer than the installed version |

Writing these parts ourselves is also the moment to fix what the toasts cannot do today: they are drawn in the app's own window, so a toast shown while a sheet is open lies behind it, and a screen reader never reads one.

## Goals

1. The three packages are gone from the peer dependencies: 15 entries become 12.
2. `Notification` and `useNotification` keep their methods, parameters and return values, and a toast looks and moves as it does now.
3. A toast shown while a sheet, dialog, menu or select of the library is open appears above it. So does one over the date picker where the library draws it; Android's own date dialog is the exception.
4. A screen reader reads every toast, and its user has the time to act on one that can be pressed.
5. A screen sets both system bars with one component from the library, `SystemBars`.
6. `hasNotch` and `hasDynamicIsland` are right on phones that did not exist when the library was released.

Not goals: a new look for toasts, new options for them (duration, position, icons), merging equal messages, toasts above a `Modal` the app renders from React Native itself or above a system dialog, hiding the bottom bar, following the focused tab by itself, `react-intl`, the icons, a native build in CI, and moving the example app above React Native 0.81.

It has failed, even if every test passes, when an app with a standard theme (`Theme.AppCompat…` and the like) that updates sees a different colour in either bar on a screen it did not touch, when a toast can be shown and never disappears while no screen reader is on, or when an open sheet cannot be used because of a toast above it.

## Facts this builds on

Read or measured on 2026-12-28, in the source of React Native 0.81.6 and 0.89.1 and of the packages, unless said otherwise.

**The top bar.** React Native's `StatusBar` component keeps a stack of the mounted ones: the last mounted wins, value by value, and when it goes the one before comes back. That is the contract `Container` has today. With edge to edge on, its style and its hidden state work on Android.

**The bottom bar on Android.** React Native has no JavaScript API for the colour of its buttons, up to and including 0.89.1. `edgeToEdgeEnabled=true` makes the bar transparent, gives three-button navigation a half transparent strip, and picks the buttons' colour from the system's light or dark theme. It does this when the activity is created, and again when it is created anew. React Native's `StatusBar` does not send a value again that it believes is set, so a new activity shows a top bar that should be hidden; the old package hid it again each time the app came to the front. In an app with a standard theme there is no strip today, and the buttons follow the screen. One with a `Theme.EdgeToEdge…` theme has the strip and the system's colour, unless it turned that off; no known app does.

**The author's own advice** is the same split: the built-in property, `StatusBar`, and for the bottom bar `@zoontek/react-native-navigation-bar`, a small package of theirs. Its 2.x needs React Native 0.86.

**Is edge to edge on?** `DeviceInfo.getConstants().isEdgeToEdge`, from the root of `react-native`, says so on Android in 0.81.6 and 0.89.1. The default types of 0.81 do not list it. The property is `false` when it is not set, and the new-app template of 0.81 sets it to `false`; Expo 54's sets it to `true`. Other libraries (`react-native-keyboard-controller`, `react-native-reanimated`) ask the same constant, or whether `react-native-edge-to-edge` is installed; with the package gone and the property off, they take the app for one that is not edge to edge and measure differently.

**The top bar on iOS.** With `UIViewControllerBasedStatusBarAppearance` set to `NO`, as in the 0.81 template, React Native uses an API that does nothing in an app built with the iOS 27 SDK (its own warning in 0.88.1 and later). 0.88.1 and later also work with `YES`. So an app on 0.81 to 0.88.0 built with Xcode 27 should have a top bar that ignores every style, with the old package as well. Not tried yet.

**One modal window.** Every overlay the library draws goes through `ModalComponent`, the only place that renders React Native's `Modal`. A nested one renders another `Modal` inside the first. The exception is Android's date and time dialog, which `DateInput` opens through `DateTimePickerAndroid`: a system dialog nothing of ours can draw above.

**Behind a full-screen modal** the page is out of the window, and its insets can drop to 0 (measured for 0.18.0).

**Toasts today.** With `blockTouchesWhileNotificationVisible` on, the toast itself takes no touches either, as its docs say. Otherwise: 3 seconds, 250 ms in and out (a fade with a slide of 20 points), newest at the bottom of the list, no limit. A swipe of more than 50 points to the left or right closes one; an upward one springs back. A `variant` other than the four gives a grey box with the title only.

**Cut-outs.** Both flags are true today on a phone with a Dynamic Island. Known top insets in points: 20 without a cut-out, 44 to 50 with a notch, 59 to 68 with a Dynamic Island. In landscape the same distance is at the side.

## Approaches

The maintainer picked the first option in each row.

| Part | Picked | Considered |
|---|---|---|
| Top bar | React Native's `StatusBar` inside our `SystemBars` | Porting the old package whole: a second stack beside React Native's, which an app's own `StatusBar` fights with |
| Bottom bar | A small Kotlin module of our own | The author's new package: one package replaced by another, and 2.x needs React Native 0.86. Leaving it to the system: a whitish strip under dark screens |
| What an app uses | `SystemBars` from the library | React Native's `StatusBar`: the bottom bar would not follow. A `Container` prop: no way out for tabs |
| Toast above a sheet | The open modal draws the toasts | A native window above everything: also covers the app's own modals, but needs new native code on both platforms for touches, screen readers and the iPhone Duo. Showing the toast after the sheet closes; leaving it behind |
| Many toasts | At most three | All of them; only the last; one after another |
| Screen reader | A toast with `onPress` waits | All wait, as `Alert` does; none waits |

## Design

### 1. `SystemBars`

A new public component, exported from the package root. It draws nothing.

```ts
type SystemBarStyle = 'light' | 'dark'

interface SystemBarsProps {
  /** The colour of the icons and buttons: light ones for a dark surface, dark ones for a light one. */
  style?: SystemBarStyle | {statusBar?: SystemBarStyle; navigationBar?: SystemBarStyle}
  /** Hides the top bar. The bottom one is never hidden. */
  hidden?: boolean | {statusBar?: boolean}
}
```

The object forms are there so that an app that used the package's component changes the import and nothing else. `'auto'`, `'inverted'`, hiding the bottom bar and the static methods are not carried over.

- The last mounted one wins, value by value. A value that is left out comes from the one mounted before. When it unmounts, the values before it come back.
- The top bar goes through React Native's `StatusBar`, animated as now, so an app that renders `StatusBar` itself is part of the same stack.
- The bottom bar's colour goes through our own stack to the native module. On iOS it does nothing.
- `Container` renders `SystemBars` where it renders the package's component now, with the same two values. `showStatusBar` and its default stay.

**Tabs and stacks.** A screen that stays mounted does not take the bars back when the user returns to it. That is so today. The new docs page shows the way out: render `SystemBars` only while the screen is focused, after its `Container`. The example app's `ScreenStatusBar` does this already.

### 2. The native module

`RottSystemBars`, Android only, beside `RottContacts` in the same package, with one method that takes `'light'` or `'dark'`.

- It sets the buttons' colour on the activity's window and turns off the half transparent strip, so the bar looks as it does today with a standard theme: on Android 8.1 (API 27) and later. Below that the system's own dark bar stays. There is no option to keep the strip; the release notes say so for apps that leave a `Theme.EdgeToEdge…` theme.
- After the activity was created anew, both bars are again what the screens ask for: the bottom one's colour, the top one's colour, and whether the top one is hidden. How the top one gets there is left to the builder, as long as an app's own `StatusBar` still counts.
- Without an activity it does nothing and does not throw.
- JavaScript looks the module up without demanding it. Where it is missing (Jest, an app that was not rebuilt) the bottom bar is left alone.
- While a sheet is open, its own window has the system's colour for the buttons, and its strip, as now.

### 3. The `edgeToEdgeEnabled` warning

In a development build on Android, `RottProvider` checks the constant once. When it is exactly `false`, one `console.warn` says that Rott UI needs `edgeToEdgeEnabled=true` in `android/gradle.properties` followed by a rebuild, and what goes wrong without it. A missing constant (Jest) gives no warning. A release build never warns.

### 4. Toasts

**State.** The provider keeps the toasts and their timers. What draws them only reads that, so a toast can change windows without losing its place or its time.

- `show` returns the id at once. `hide` and `hideAll` called in the same tick as `show` work.
- Calls from a component's first-mount effect work, and calls before the provider has rendered do nothing, as now.
- At most three toasts are open. A fourth closes the oldest, also one that waits for a screen reader user. A closing toast still on its way out does not count.
- `notifications` counts what is on the screen, open or closing, as now.
- A toast closes after 3 seconds. The time stops while a finger is on it and goes on afterwards.

**Where they are drawn.** The last modal of the library that is fully presented draws them; without one, the app's own window does, also while Android's date dialog is open. While a modal slides in or out the toasts stay with the window below, so they do not travel with the sheet. A toast that changes windows does not play its entrance again.

- An open sheet stays usable: only the toasts themselves take touches.
- In every window they stand where they stand now: 30 points from the top or lower, on iOS at the top inset, on Android 8 points below it; on an iPhone Duo in the frame overlays use. Above a full-screen modal they keep clear of the status area too, although the page's insets can be 0 there.
- `blockTouchesWhileNotificationVisible` keeps covering the app's own window only, the toasts in it included. An open sheet and the toasts above it can still be used.

**Closing by hand.** Swiping up, left or right closes a toast in that direction. Pulling down, or letting go too early, brings it back. A tap runs `onPress` and closes it; without `onPress` it only closes, as now.

**Look.** The card, its colours and its motion stay. With the system's reduced motion on, a toast fades without sliding. Any other `variant` that is a colour of the palette gives the same card in that colour, with the icon of `info`; its description and `onPress` work.

**Screen readers.**

- Every toast is announced once, title and description, without cutting off what is being read.
- A toast with `onPress` is a button named by its text. One without is text. Both offer a "Close" action, with the translation that exists.
- While a screen reader is on, a toast with `onPress` has no timer: it stays until it is pressed, closed or pushed out by a fourth. When the screen reader is turned off, its 3 seconds start. Other toasts always have their timer. With `blockTouchesWhileNotificationVisible` on no toast waits: it could not be pressed, and the app would stay blocked.

### 5. The cut-out flags and the device

- `useRottContext()` keeps `hasNotch` and `hasDynamicIsland`. On an iPhone they come from the largest of the top, left and right insets of the window: above 24 points there is a cut-out (`hasNotch`), from 51 there is a Dynamic Island as well. On an iPad and an iPhone Duo both are false.
- They are right on the first render of the app's screens, and once true they stay true: a full-screen modal can take the page's insets away.
- On Android `hasNotch` is true when the status bar is higher than 24, and `hasDynamicIsland` is false. The package's own list of Android phones is not carried over.
- `deviceInfo` keeps `operatingSystemVersion` and `apiLevel` with the values they have now, from React Native's `Platform`. `totalMemory` is removed.
- A full-screen modal's header keeps 54 points free on the phones the package knew, and the measured inset on newer ones. Now it is the measured inset on all of them, and at least 54. So on the phones the package knew, the header moves down by 5 to 8 points with a Dynamic Island and stays where it is with a notch. On newer phones it moves only with a notch, down to those 54 points.
- The other places that read the flags (a `pageSheet` or `formSheet`, and the header of an ordinary sheet) treat a new phone as they treat the known ones today.

### 6. Packages and docs

- `react-native-edge-to-edge`, `react-native-toast-notifications` and `react-native-device-info` leave the peer and development dependencies, the test setup and `examples/consumer-app`. No source file imports them. `examples/consumer-app-external` uses a published version that still needs them and stays as it is.
- `ToasterNotificationProvider` is no longer exported: its `toastRef` is typed by the package that goes. `NotificationProvider` and `NotificationComponent` stay.
- The example app sets `edgeToEdgeEnabled=true` and takes `SystemBars` from the library.
- A new docs page for `SystemBars`: the props, the stack, the tab example, the `gradle.properties` line, and what is known about the top bar on iOS with Xcode 27 before React Native 0.88.1.
- Updated, in English and Turkish: installation, configuration (device detection), `Container`, `Notification`, `Modal` (toasts above a sheet), the iPhone Duo guide where it speaks of toasts, the component overview, the release notes, and the package tables in the READMEs and `DEPLOYMENT_GUIDE.md`.
- Version 0.20.0. A breaking change is a minor version here.

**What an app has to do**, for the release notes:

1. Set `edgeToEdgeEnabled=true` in `android/gradle.properties`. Expo 54 does it by itself.
2. If its theme's parent is a `Theme.EdgeToEdge…`, put back the matching `Theme.AppCompat…`, `Theme.MaterialComponents…` or `Theme.Material3…` one. Those styles belong to the package that goes, so the build fails otherwise. The half transparent strip under three-button navigation goes with them.
3. Uninstall the three packages, unless it uses them itself. An app that keeps `react-native-edge-to-edge` must not use its `SystemBars` next to ours.
4. Take `SystemBars` from `@tansuk/rott-ui`.
5. Stop reading `deviceInfo.totalMemory`.
6. Reinstall pods and rebuild on both platforms.

## Errors

| What happens | What the user sees |
|---|---|
| The native module is missing | The top bar works; the bottom one keeps the system's colour |
| Edge to edge is off | A warning in development; the app runs |
| The screen reader state never answers | A toast with `onPress` stays until it is pressed or closed, as with `Alert`; others close after 3 seconds |
| `show` gets no `variant` from JavaScript, or one that is no colour of the palette | The `info` card |
| Android's date dialog is open | The toast is behind it, as now, and is announced |
| The app's palette lacks a notification colour | The library's default, as now |
| No `SafeAreaProvider` above the toast provider | Insets of 0, as now |

## Testing

**Jest**, written first:

- `SystemBars`: the values are sent again for a new activity. Order, values left out, unmounting in any order, both forms of the props, and that the values reach `StatusBar` and the module. `Container` gives the same two values as before for every background the current tests list.
- The warning: once, only on Android, only in development, only for exactly `false`.
- Toasts: the limit; the timer with a finger down, with and without a screen reader, and across a change of windows; `hide` in the tick of `show`; the count; each swipe direction and the way back; the four variants, a palette colour, an unknown one and none; touch blocking with a screen reader on; announcements; the "Close" action.
- Which window draws: no modal, one, nested ones, a modal opening and closing while a toast is up, the last modal closing, a full-screen modal.
- The flags for insets of 20, 24, 44, 47, 50, 51, 59, 62 and 68, in portrait and landscape, on an iPad and a Duo, and after the insets drop to 0.
- The existing fixtures of unchanged screens and overlays keep passing, apart from the element that sets the bars.

Tests use at most two workers, one run at a time, and also run under Node 20.

**By hand**, on emulators and simulators only, as the maintainer chose for 0.19.0. Release builds of the example app:

- Android with three buttons and with gestures, light and dark system theme: both bars on a dark and on a light screen, after a rotation, after "Don't keep activities", with a sheet open, with the keyboard open.
- The same screens before and after the change, side by side, for the colour of both bars.
- The warning with the property off, and none with it on.
- Toasts on Android and iOS: the four variants, five in a row, each swipe, a toast before, during and after a sheet, a dialog, a full-screen modal and a select, and the iPhone Duo closed, open and folded while a toast is up.
- iOS: the top bar's colour in an app on React Native 0.81.6 built with Xcode 27. If it does not change, the docs say so.
- VoiceOver and TalkBack: what can be read from the accessibility tree. Not by ear.
- An empty app on the newest React Native: build, both bars, one toast.
- The merged Android manifest still has no `READ_CONTACTS`.

## Order of work

1. `device-info` out: smallest, and it touches the modal header.
2. The native module, `SystemBars` and `Container`, then the example app's property and the warning.
3. The toast state and its card, still drawn in the app's window only.
4. The toasts inside an open modal.
5. Screen readers.
6. Docs, release notes, version.
7. The checks by hand.

## Left to the builder

- How the layers share the toast state, and how a modal says that it is fully presented.
- How the top bar is set again for a new activity.
- `Animated` or Reanimated for the toast, and how the swipe is recognised; no new package.
- Names of internal files, and whether the two bar values are one or two stacks inside.
- The wording of the warning.
