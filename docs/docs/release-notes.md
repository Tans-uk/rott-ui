---
id: release-notes
title: Release Notes
description: "What changed in every published release of the @tansuk/rott-ui React Native UI kit, newest first, with migration steps."
---

# Release Notes

Every published release of `@tansuk/rott-ui`, newest first.

Versions follow [semantic versioning](https://semver.org). While the library is
in `0.x`, a **minor** bump may carry breaking changes; a **patch** bump never
does. Breaking changes are always listed first, with the migration step next to
them.

## 0.20.0

**The library sets the system bars and draws its toasts itself, and three packages leave the peer
dependencies.** `SystemBars` is new, a toast appears above an open sheet and is read by a screen
reader, and the notch and Dynamic Island flags are right on new phones. There is new native code on
Android and native packages are gone, so apps have to reinstall pods and rebuild on both platforms.

### Breaking changes {#breaking-changes-0200}

- **`react-native-edge-to-edge`, `react-native-toast-notifications` and `react-native-device-info`
  are no longer peer dependencies.** There are 12 now, `react-native-tab-view` still optional.
  Migration:
  1. Set `edgeToEdgeEnabled=true` in `android/gradle.properties`. Expo 54 does it by itself. See
     [Edge to edge](./getting-started/installation.md#edge-to-edge).
  2. If your app theme's parent is a `Theme.EdgeToEdge…` one, put back the matching
     `Theme.AppCompat…`, `Theme.MaterialComponents…` or `Theme.Material3…` theme. Those styles
     belong to `react-native-edge-to-edge`, so the build fails otherwise. The half transparent strip
     under three-button navigation goes with them. With Expo, take `react-native-edge-to-edge` out of
     `plugins` in `app.json` or `app.config.js`, or `expo prebuild` fails once the package is gone.
     Then, if your `android` and `ios` folders are generated, run `npx expo prebuild --clean`, which
     puts the theme back as well. `--clean` deletes both folders and writes them anew: an app that
     keeps hand-made changes in them must not run it, and changes the theme's parent by hand instead.
  3. Update `react-native-keyboard-controller` to 1.18.0 or later. An older one can leave an empty
     strip above and below the app on Android once `react-native-edge-to-edge` is gone.
  4. Uninstall the three packages, with their Jest mocks. Keep a package your app imports itself,
     and list it in your own `package.json`. An app that keeps `react-native-edge-to-edge` must not
     use its `SystemBars` next to the library's. Without the mock of `react-native-edge-to-edge`, a
     Jest run on Node 20 can hang; see
     [Fake timers on Node 20](./guides/testing.md#fake-timers-on-node-20).
  5. Take `SystemBars` from `@tansuk/rott-ui`. `'inverted'`, hiding the navigation bar and the static
     methods of the package's component have no counterpart. In place of `'auto'`, leave `style` out:
     where nothing mounted before names a colour, the icons suit the system's theme. In an app
     without TypeScript, look for `style='auto'` yourself: it is an invalid value now.
  6. Stop reading `deviceInfo.totalMemory`: `useRottContext()` no longer has it.
  7. Reinstall pods and rebuild on both platforms. The native code supports the New Architecture
     only. Until the rebuild, the navigation bar on Android keeps the system's colour.
- **`ToasterNotificationProvider` is no longer exported.** Its `toastRef` was typed by
  `react-native-toast-notifications`. Migration: use `RottProvider` or `NotificationProvider`.
- **A layout prop on a `Container` counts once.** A padding, margin, `borderWidth`, width, position or
  `opacity` was applied twice: `paddingHorizontal={24}` gave 48 points, and the outer half did not
  show the background colour. Padding and `borderWidth` now belong to the content; margins, width,
  position and `opacity` to the `Container` itself, and `noPadding` leaves no `paddingHorizontal` at
  all. Migration: check every `Container` with one of these props; if you halved a value to make up
  for it, put it back. With the `absolute` prop a `Container` now lies over the page, as with
  `position='absolute'`.
- **A default `Button`, one without `flex` and without a width, has a height of its own.** Migration:
  check rows, and columns of fixed height, where a default button stands beside something that flexes.
  It takes a larger share there (in a row on a phone of 402, 201 points became 230), and default
  buttons of different heights or with different `flex` share in other sizes than before. Rows of
  equal buttons do not change, except in a row that wraps (`flexWrap`): each button now starts 56
  wide, and those that no longer fit go to the next line. `flex={1}` keeps the old share. A fixed
  height that you put around a button because it was missing is no longer needed.

### Added {#added-0200}

- **`SystemBars`** sets the colour of the icons and buttons in the status bar and in Android's
  navigation bar, and hides the status bar. See the [System Bars guide](./guides/system-bars.md), also
  for what [iOS 27 ignores](./guides/system-bars.md#ios), as it did before.
- **A swipe up closes a toast,** as a swipe to the left or right does, over some distance or as a
  short quick flick, and **a toast's time stands still while a finger is on it.**
- **A toast appears above an open sheet, dialog, action menu, select or full-screen modal** of the
  library. It was behind it. Not above a `Modal` your app renders from React Native itself, nor above
  Android's date and time dialog. Limit: on Android, when a modal with `animationType: 'slide'` closes
  under a toast, the toast is seen twice for a few frames. See
  [Above sheets and modals](./components/notification.md#above-sheets-and-modals).
- **A screen reader gets every toast:** it is announced once and offers a "Close" action. A toast with
  `onPress` is a button and, while a screen reader is on, stays until it is pressed, closed or pushed
  out by a fourth. With `blockTouchesWhileNotificationVisible` on, none waits. See
  [Screen readers](./components/notification.md#screen-readers).

### Changed {#changed-0200}

- **The status bar is one stack.** `Container`, `SystemBars` and React Native's own `StatusBar` count
  together, and the last mounted one wins, value by value.
- **Where none of them names a colour, the icons suit the system's light or dark theme,** and follow a
  change of the theme while the app is open.
- **The status bar shows again when the last `SystemBars` or `Container` goes.** It stayed hidden
  before. Check: screens without a `Container` in an app that has screens with one.
- **In landscape an Android app draws under the camera cut-out** on Android 14 and below too, as
  Android 15 does by itself; 0.19.0 left a black column there. An app that turns sideways keeps the
  sides clear with `left` and `right` from `useSafeArea()`.
- **At most three toasts are open.** A fourth closes the oldest. There was no limit.
- **A toast with another colour of your palette as `variant`** is the same card in that colour, with
  the icon of `info`, its description and `onPress`. It was a grey box with the title alone.
- **Two quick taps on a toast run `onPress` once,** and with the system's reduced motion on a toast
  fades without sliding.
- **A full-screen modal's header keeps the measured safe area free, and at least 54 points,** on
  every iPhone with a cut-out. On phones that `react-native-device-info` knew, it moves down by a
  few points where there is a Dynamic Island; on a newer phone with a notch it can move down to
  those 54 points.
- **On Android, `hasNotch` follows the height of the status bar alone,** without the model list of
  `react-native-device-info`.
- Check: snapshot tests lose the two empty containers that the toast package always drew, and the
  element of the old `SystemBars` in a `Container`. Snapshots of an open modal gain `onShow`, and its
  card loses the props of a `Pressable`, such as `onClick` and `onResponderGrant`. A default `Button`
  gains `flexBasis` and `flexShrink`, and a `Container` with a layout prop changes.
- Check: your Jest tests. A test that shows a toast with `onPress` has to
  `await act(async () => …)`, and a mock of `AccessibilityInfo` of your own needs more methods; see
  [In your Jest tests](./components/notification.md#jest-tests). A test that expects a toast to be
  gone after `hide` or `hideAll` has to wait about 300 ms, until it has left. A test that sets
  `Platform.OS` to `'android'`, uses Jest's own `Modal` and opens two modals at once has to move its
  timers on by up to 500 ms before it finds the second one.

### Fixed {#fixed-0200}

- **A default `Button` shows in a parent that takes its height from its content,** such as a
  `Content`, an `Item`, a card, a `ButtonGroup` or a `Footer` with two buttons. It had no height
  there, on both platforms. In a parent only as wide as its content, for example under
  `alignItemsCenter`, it still takes all the height there is; `flex={0}` helps.
- **`hasNotch` and `hasDynamicIsland` are right on new iPhones.** They came from a list of model
  names, so both were `false` on a phone newer than the installed
  `react-native-device-info`. They now come from the safe area of the window. On an iPad and an
  iPhone Duo both are `false`.
- **The deprecation warning for React Native's `SafeAreaView` no longer comes from the toasts.**
- **The content of a sheet, dialog or full-screen modal scrolls from any place in it.** On iOS, a
  finger on plain text or on anything else that cannot be pressed did not scroll it; on Android it
  did so only the first time.
- **On iOS the screen no longer goes dark for a frame** after a sheet with
  `sheetAnimation: 'slide-fade'` has slid out.
- **On Android the second of two modals opened at once stands on top and gets its first press.** It
  often lay below the first one, and the first press closed it unseen.
- **`blockTouchesWhileNotificationVisible` blocks the page and the toast on Android and iOS.** On
  React Native's New Architecture it had no effect.

### Needs a device check {#needs-a-device-check-0200}

- Nothing was tried on a real phone. Android 14 and 8.0 were run on emulators, Android 9 to 13 were
  not, nor the old architecture.
- No screen reader was listened to by ear.
- Toasts on an iPhone Duo were seen on the simulator only; in a `pageSheet` or `formSheet` on the
  open phone they lie across the fold.
- The few points that a full-screen modal's header moves down on iPhones that
  `react-native-device-info` knew were not seen on a screen.

## 0.19.0

**A contact picker that needs no permission, and five packages fewer.** The phone field opens the
system's own picker, and no longer turns a foreign number into a wrong Turkish one. Masked fields
are our own now and fix what was wrong with editing them. React Native 0.81 is the lowest supported
version, and there is new native code, so apps have to reinstall pods and rebuild on both platforms.

### Breaking changes {#breaking-changes-0190}

- **React Native 0.81 is the lowest supported version**, which brings React 19.1 and Node 20.19.4.
  Migration: upgrade your app to 0.81 or later first.
- **Five packages are no longer peer dependencies:** `date-fns`, `@react-native-community/netinfo`,
  `react-native-mask-input`, `react-native-linear-gradient` and `react-native-select-contact`. There
  are 15 now, `react-native-tab-view` still optional. Migration: uninstall the five, with their Jest
  mocks. Keep a package your app imports itself, and list it in your own `package.json`.
- **The contacts button needs no permission any more.** Migration: remove `READ_CONTACTS` from your
  app's `AndroidManifest.xml` and `NSContactsUsageDescription` from its `Info.plist` if they were
  there only for this button. `react-native-select-contact` declares `READ_CONTACTS` in its own
  manifest, so your app keeps the permission until you uninstall that package.
- **There is new native code, on Android for the first time (Kotlin).** Migration: reinstall pods
  and rebuild on both platforms. Until then the contacts button shows "Contacts could not be opened.
  Type the number instead." The native code supports the New Architecture only. If your app hosts
  `ReactFragment` in an activity that does not extend `ReactActivity`,
  [forward the result](./getting-started/installation.md#forward-activity-results); if it overrides
  `onActivityResult` without calling `super`, add the `super` call. Otherwise a picked number is lost
  without an error.
- **The phone field refuses foreign numbers.** A picked, pasted or autofilled number with another
  country code leaves the field as it is, `onChangeText` is not called, and a message says why. It
  was turned into a wrong Turkish number before. A picked number must also have exactly ten digits
  after the `+90` or `0`. Check: see
  [Numbers the field takes](./components/input-phone.md#numbers-the-field-takes).

### Added {#added-0190}

- **The phone field opens the system's contact picker** on iOS and Android, and reads only the number
  the user picks. The old button asked for `READ_CONTACTS` on Android and then opened nothing on
  Android 11 and later, because it first asked the system whether an app could open the picker, which
  says no since Android 11. See [Contacts picker](./components/input-phone.md#contacts-picker).
  On iOS with React Native older than 0.89, an app that closes a `Modal` by code while the picker is
  open above it gets stuck.
- **The phone field says why it took no number**, in its error row and to the screen reader. The two
  new keys are `INPUT.PHONE.NOT_TURKISH` and `INPUT.PHONE.CONTACTS_UNAVAILABLE`; see
  [Messages](./components/input-phone.md#messages).

### Fixed {#fixed-0190}

- **`Input type="creditCard"`, `"expireDate"` and `"iban"` keep what is typed without `value`.**
  The field showed nothing after every keystroke unless the parent passed `value` back. Without
  `value` the field now shows the text it reports, as such a parent would; with `value` nothing
  changes, and a `value` that goes back to `undefined` clears it. `onChangeText` is called with the
  same text as before. An IBAN field without `value` also starts with the QR icon (it showed the
  clear icon) and puts `TR` in when it gets focus, as with `value=''`.
- **`Input type="cvc"` takes a 4-digit code with `maxLength={4}`.** The field always cut the code
  to 3 digits, so American Express codes could not be entered. `maxLength` now sets the cut and the
  native limit; it defaults to 3, so nothing changes without it.
- **`flex` on `Input` takes effect.** It was dropped, so the field never grew. It now goes on the
  outer wrapper only. Check: an `Input` you already pass `flex` to will now grow to fill its parent.
- **`Input type="creditCard"`'s default placeholder is `****-****-****-****`.** It used spaces while
  the field types hyphens. Check: snapshot tests of a card input without `placeholder` change.
- **Deleting a separator deletes the digit in front of it** in the card, IBAN and expiry fields, as
  in the phone field. It did nothing before, and the field seemed stuck.
- **The caret stays where you edit** in the card, IBAN, expiry and phone fields. After an edit in the
  middle it jumped to the wrong side of a digit, so the next delete took the digit to its right.
  Check: snapshot tests of these fields gain `onSelectionChange`.
- **A pasted phone number is read from where it was pasted.** One pasted behind the fixed `0` or into
  another number could lose digits: `+90 532 987 65 43` behind the `0` became `0(905) 329 87 65`. A
  `090` in front of a whole number is read as the country code too.
- **The contacts button of a `disabled` phone field is disabled, and so is the clear button of a
  `disabled` IBAN field.** The first could be pressed and changed the number; the second did nothing,
  but a screen reader called it active. An input icon with `disabled` and `onPress` is now a disabled
  button in every field; `disabled` on the icon was ignored before. A select, a check box and a
  `ToggleRow` no longer offer such an icon as a screen reader action, and the right icon of a
  `CommonItem` follows its `disabled` like the left one.
- **The IBAN field's QR icon is decoration when you give it no `rightIcon.onPress`.** It was a button
  that did nothing. Check: snapshot tests of an empty IBAN field change.
- **A long error message stays inside its row** and wraps, in every field. It ran past the edge, and
  with a large font its end was cut off.
- **`Skeleton` is drawn with `react-native-svg`** and looks the same. Check: snapshot tests that
  contain a skeleton change. A Jest setup that mocks `react-native-svg` by hand needs `Defs`,
  `LinearGradient`, `Rect` and `Stop` in the mock.

### Needs a device check {#needs-a-device-check-0190}

- The contact picker was tried on an Android 15 emulator and on iOS simulators. Still to check: real
  phones, the Samsung and Xiaomi contacts apps, Android 17 (its documentation says it opens a new
  system picker there), Android 7 to 14, Android 16, and iOS 15 to 18.
- The message was not checked with VoiceOver or TalkBack, and autofill was not tried.

## 0.18.1

**Fixes for newer React Native versions, newer iPhones and the contacts picker.** A fix release; no
API changes.

### Fixed

- **An app under `RottProvider` starts again in a development build on React Native 0.87 and later.**
  `RottProvider` keeps a hidden modal, and a modal that is not visible read `InteractionManager`,
  which React Native 0.87 removed: the first render threw, and so did closing any modal. Release
  builds were not affected. On 0.82 to 0.86 the same read printed a deprecation warning; that is
  gone too. Since React Native 0.80 such handles do nothing by default, so nothing else changes
  there. On 0.79 and older, a callback given to `InteractionManager.runAfterInteractions` no longer
  waits for a modal's 250 ms close animation.
- **A tap anywhere on the OTP input's cells reaches its field again on React Native 0.85 and later.**
  The hidden field was placed with `StyleSheet.absoluteFillObject`, which 0.85 removed, so it no
  longer covered the cells. Release builds were affected as well. `Skeleton` used the same style and
  no longer does; its look does not change.
- **A full-screen modal's header no longer overlaps the clock and the Dynamic Island on iPhones that
  `react-native-device-info` does not know.** That package recognises a notch or a Dynamic Island by
  model name, so an iPhone newer than its list (up to version 15.0.2 the iPhone 17e and the
  iPhone 18 family; before 14.1.0 also the iPhone 16e, the other iPhone 17 models and the
  iPhone Air) got the spacing of a phone without one. The header now takes the measured safe area
  there. Phones that are recognised, iPads and Android look as before.
- **The contacts button of `Input type="phone"` no longer erases the number the user typed.** When
  the picker failed to open, or the picked contact had no digits, the field was cleared. Now it keeps
  its text, and `onChangeText` is not called.
- **The README's install command includes `@react-native-community/datetimepicker`**, which was
  missing although it is required.

### Needs a device check

- The header was checked on the iPhone 17 (also with the keyboard open, and after the app came back
  from the background) and iPhone 18 Pro simulators, and on the iPhone Duo
  simulator closed, open sideways and open upright, where nothing changes (iOS 27.3, Debug). The
  React Native fixes were checked with the JavaScript of React Native 0.89.1 in tests, not yet in an
  app built with it. Still to check: a real iPhone, and the contacts picker on a real device.

## 0.18.0

**A new default look, and options that were ignored now work.** The default colours, fonts and
bundled images change to a Rottweiler theme, and nothing from the app Rott UI grew out of stays in
the package. The theme's reference device and fonts take effect, sizes accept percentages, and a
modal no longer needs `visible: true` to be drawn. It also adds iPhone Duo support, with native iOS
code, so apps have to reinstall pods and rebuild. What to check is listed with each change.

This is the first release after 0.16.1. A version 0.17.0 was prepared but never published to npm:
its changes are part of this release and are listed here with the rest. They are multiline text
areas for `Input`, a label `inset` option and access to `Content`'s inner scroll view, and one
visual fix that moves default `Input` labels slightly.

### Breaking changes

- **The package now contains native iOS code.** Reinstall pods and rebuild the app. Only the New
  Architecture is supported, and Android gets no native code. An app that only updates its JavaScript
  keeps working with the earlier layout. Check: `pod install` lists `RottUI`.
- **On iPhone Duo only, a numeric sheet `height` is a percentage of the area the sheet is laid out
  in** (one half of the open screen, or the window beside the strip), not of a full phone screen.
  Check: on the Duo simulator, open your sheets with a numeric `height`; such a sheet does not
  scroll, so use `height: 'auto'` for forms. See [Sheet heights](./guides/iphone-duo.md#sheet-heights).
- **On iPhone Duo only, a sheet follows the keyboard by default.** A sheet that is not `fullScreen`
  rises with the keyboard, whatever its `height`, and gets lower when there is not room for both,
  because the keyboard takes the half of the screen the sheet is in. Check: open your sheets with a
  field on the Duo simulator; pass `sticksToKeyboard: false` to keep one where it is.
- **On iPhone Duo only, library overlays no longer turn an app to portrait** when they open while it
  is held in landscape. Check: open your modals, dialogs and action menus in landscape.
- **The default colours changed.** `primary` is rust (`#A33C08`, was cyan) and `secondary` is tan
  (`#EBA75E`, was yellow). The greys, `danger`, `success`, `warning`, `info`, `mint`, the primary,
  warning and danger tones, `success-notification` and the neutral alpha colours changed too; the
  full list is in [Colors](./theming/colors.md). Migration: to keep the old look, put the palette
  from [Keep the previous colours](#keep-the-previous-colours) in your `rott.config.ts`. Snapshot
  tests that contain a colour change. Check: the new `primary` is dark, so `primary-outline` and
  primary-coloured text or icons are hard to read on a dark surface such as the default `Container`
  (`grey-800`): about 2.2:1, where the old primary had about 2.8:1. Use a solid `primary` or
  `secondary-outline` there; see [Dark Surfaces](./theming/colors.md#dark-surfaces).
- **The default fonts changed, and `fontFamilies` is keyed by role.** Public Sans replaces the
  previous default font, and Bricolage Grotesque ExtraBold is the opt-in `display` role. The files
  of the previous default font are gone from the package. The seven roles are `light`, `regular`,
  `medium`, `semiBold`, `bold`, `extraBold` and `display`; see [Typography](./theming/typography.md#font-roles).
  Migration:
  - Link the new fonts to your iOS and Android projects, or text shows the system font. The steps
    are in [Link the Fonts to Your App](./theming/typography.md#link-the-fonts-to-your-app).
  - A `fontFamilies` map keyed by the previous font's face names does nothing now. Key it by role,
    for example `{ medium: 'Inter-Medium', bold: 'Inter-Bold' }`.
  - A font name that is not a role is used as it is: `fontFamily="Inter-Black"` still works if your
    app links that font. To keep the previous default font, link its files yourself and map each role
    to the face you want, for example `{ light: 'YourFont-Light', regular: 'YourFont-Book' }`.
  - `fontWeight` picks a different face: `400` is now `regular` (it was a light face), `500` is
    `medium`, `600` and `'normal'` are `semiBold`, `800` and `900` are `extraBold`. Text may look
    slightly different at the same weight.
- **The bundled images and the loading animation are gone.** Rott UI now bundles four images:
  `rott-happy`, `rott-sad`, `rott-curious` and `rott-asleep`. The others were artwork from an
  earlier app and were removed, together with the animation. `Image name="..."` with a removed name
  draws nothing, and in development it logs one warning per name:
  `no image is registered under "<name>"`. Migration:
  - Put the images you used in `src/assets/images/` (they are found by file name, see
    [Asset Auto-Discovery](./theming/rott-config.md#asset-auto-discovery)), or register them under
    `images` in `rott.config.ts`: `images: { 'my-logo': require('./assets/my-logo.png') }`.
  - `ResultScreen` `state`, `EmptyState` `name`, `Header` `logo` and `image` props take the same names.
  - The default empty states changed: `List` shows `rott-asleep`, and `SelectInput` and
    `AlertDialog` show `rott-curious`.
  - An empty `rott.config` (`defineRottConfig({})`) registers no bundled images. Those default empty
    states then show no picture and log the warning above. Add `images: { ...defaultThemeConfig.images }`
    to get the four images back, or pass your own `name` or an `icon`. See
    [Empty Config](./theming/rott-config.md#empty-config).
- **Eleven icons are gone.** Five were the logos of an earlier app. The other six are `fast-icon`,
  `qr-menu`, `menu-money-transfer`, `Global`, `near-map` and `near-bulleted-list`. Migration: use
  `location-map` for `near-map` and `bulleted-list` for `near-bulleted-list` (they were
  duplicates); for the rest, add your own SVG under `src/assets/icons/svg/`. A removed icon name
  renders nothing.
- **`isFastTransfer` is removed from `ButtonGroup` and `ResultScreen`.** It showed a payment-network
  logo that is no longer bundled. Migration: remove the prop, and pass your own picture with
  `ButtonGroup`'s `image` prop.
- **Text, icons and spinners follow the surface they sit on.** They used to be fixed to white.
  - `Button` icons and the loading spinner take the label colour. A `Button` with a solid built-in
    `backgroundColor` (`primary`, `secondary`, `danger`, `success`, `warning`, `info`, `mint` or
    `white`) on a variant that is not an outline takes the readable text colour for that background.
  - `Alert`, `InputValidation` and `Header` with a built-in background (not `transparent`) do the
    same. A `Header` keeps white with `transparent`, with an `*-outline` background (transparent
    too), with `defaultBackgroundColor` (the bar is `grey-800` then, whatever `backgroundColor`
    says) and with a literal colour.
  - Text on `secondary` and `warning` is now `grey-900`, and on `info` it is white (it was
    `grey-900`), because those are the readable pairs for the new colours.
  - An explicit `color`, `variant` or icon `variant` always wins. Migration: if you relied on white
    content on one of these backgrounds, pass `color="white"` (or the icon `variant`).
- **`referenceDevice` takes effect.** Sizes were always scaled from 390×844. Check: if your
  `rott.config` or `RottProvider` config sets another device, widths, heights, margins and
  paddings now scale from it. Text sizes other than button text do not. Remove the key to keep the old
  look.
- **`fontFamilies` takes effect.** It maps each font role to your own font, for example
  `bold: 'Inter-Bold'`, in every component. Check: a map you already pass must be keyed by role and
  must name fonts that are linked to the app. A key that is not a role, such as a font face name,
  does nothing. See [Custom Fonts](./theming/typography.md#custom-fonts).
- **Colours passed to `RottProvider` take effect.** `config.colors` could only add new names; a
  built-in name such as `primary` kept the theme's value. Now the provider's colour wins unless
  `rott.config` changes that colour itself; a `rott.config` entry that is the same string as the
  default does not count.
  Check: built-in names you already pass in `config.colors` now change those colours; remove them to
  keep the old look. A change made while the app runs shows where something renders again; change the
  `key` of `RottProvider` to apply it everywhere. See
  [Colours from RottProvider](./theming/colors.md#colours-from-rottprovider).
- **Percentages in `width`, `height` and the `min*`/`max*` props apply.** `width="50%"` used to pass
  the types and do nothing. Check: search for percentage strings on kit components; with a horizontal
  margin, `width="100%"` is wider than its parent, so drop the width there.
- **`Modal.showModal` draws the modal without `visible: true`.** Check: a call that left `visible`
  out and showed nothing now shows its modal. Pass `visible: false` to keep it hidden.
- **All four toast colours come from the theme.** `success-notification`, `danger-notification`,
  `warning-notification` and `info-notification` now set the colour of the matching toast; the
  toasts used fixed values before. Check: a toast whose colour you changed through those names now
  follows them, and the default success toast is green (`#5CC98A`) instead of teal.
- **The `EmptyState` link is readable on a dark surface.** `secondaryAction` was always `primary`
  (rust, about 2.2:1 on the default `Container`). It is now `secondary` when the empty state shows
  a title or description in white (by default or set by you), and still `primary` otherwise, so `AlertDialog` is
  unchanged. A new optional `variant` on `secondaryAction` sets the colour and wins. Check: a link
  under a white title or description changes from rust to tan; pass `variant: 'primary'` to keep it.
- **`@react-native-community/datetimepicker` is a peer dependency.** `DateInput` has always used it,
  but it was not listed, so a package manager did not ask for it. Check: an app that uses Rott UI and
  does not have it installed fails to build; install version 8.0.0 or later. See
  [Installation](./getting-started/installation.md#install-peer-dependencies).
- **`Button` `size.width` and `size.height` are type checked.** They were meant to take a size or a
  number but accepted any text; they now take `Size | number`, `xl` and `xxl` included. Check: a
  text that is not a size, such as `height: 'huge'`, is now a type error; it was drawn at the default
  height.
- **Built-in texts follow the language.** The default placeholder of `DateInput` and the texts of
  `AlertDialog.test()` were always Turkish; they now come from the translated texts, so they follow
  the language set in `RottProvider`. An explicit `placeholder` still wins. Check: an app that does not set
  the language gets English ("Select a date"); set `options.language` to `tr-TR` or pass
  `placeholder` to keep the Turkish text. Snapshot tests of such a `DateInput` change.
- **An emptied phone field reports `''`.** `Input type="phone"` and `PhoneInput` reported `'0'` once
  the whole number was deleted; they now report `''` (see the phone entries under Fixed). Migration:
  a `required()` rule or any other empty check that passed for `'0'` now fails, as it should; change
  code and tests that compare the value with `'0'`. A complete number is reported as before.
- **A CVC input without a label shows only the help button.** `Input type="cvc"` without a `label`,
  and `CVCInput` used on its own, no longer show the "(PASSWORD ON THE BACK OF THE CARD)" text. They
  show only its question-mark icon beside the digits: a button named "CVC - Card Verification Code"
  that opens the same dialog. With a `label` the text sits in the label row, or only the icon where
  the row is too narrow (see the CVC entry under Fixed). Migration: a test that looks for the help
  text looks for the button by its name instead; snapshot tests of a CVC input change.
- **Tests of `DateInput` change.**
  - On Android, `date-input-modal`, `date-input-confirm-button`, `date-input-clear-button` and the
    picker's `date-input-test-id` are no longer elements: the field opens the system dialog, which
    gets the `testID`. Migration: tap `date-input-value-container`, spy on
    `DateTimePickerAndroid.open` to read the dialog's options, and answer through the `onChange` it
    was given; see [Testing on Android](./components/input-date.md#testing-on-android).
  - In `date` mode the picker's `value`, `minimumDate` and `maximumDate` sit at noon of their day;
    they were at midnight. Migration: a test that reads them compares the day. `onDateChange` still
    gives midnight.
- **More controls are buttons for screen readers.** `Button`, the `Header` back control and its
  pressable icons, `BottomMenu` and `ActionMenu` items, the `DateInput` field and the CVC help icon
  now have `accessibilityRole="button"` (see their entries under Fixed). Migration: a test that
  finds a button by role and expects one match, such as `getByRole('button')`, may now find several;
  give it the name, for example `getByRole('button', {name: 'Save'})`. Snapshot tests of these
  components gain `accessibilityRole` and `accessibilityLabel`.
- **`Input` icons without a colour take the text colour.** A `leftIcon` or `rightIcon` without
  `variant` or `color` was white; it is now the input's text colour, `grey-900` on `light` and
  `white` on `dark` (see the entry under Fixed). Migration: an icon you kept white on purpose, for
  example on a field you painted dark, needs `variant: 'white'`.
- **Built-in icons are drawn with the package's `.svgrrc`. Restart Metro once with `--reset-cache`
  after updating.** The package now ships the SVG transformer config that maps the icons' colours to
  `fill` and `stroke` (see the entry under Fixed). Migration:
  - Start Metro once with `--reset-cache`, for example `npx react-native start --reset-cache`. Metro
    caches every transformed file by its content, and most icon files did not change in this
    release, so without it they keep the colours of their old transform: black or grey in an app
    without its own `.svgrrc`.
  - An app with its own `.svgrrc` with other values: they no longer apply to Rott UI's icons, only
    to the app's own. Colour Rott UI's icons with `variant` and `color`.
- **A tap inside a scrolling `Content` reaches its target while the keyboard is up, and the
  keyboard stays up.** With `scrollEnabled` or `keyboardAvoidingView`, `Content`'s scroll view kept
  React Native's default, so with a field focused the first tap on a button, row or chip only
  closed the keyboard. It now sets `keyboardShouldPersistTaps='handled'`, as `Container` and
  `ModalContainer` do; a value in `scrollViewProps` still wins. Check: with the keyboard up, one tap
  on a button inside a scrolling `Content` now acts, and a tap on empty space still closes the
  keyboard. A tap that a button or row handles no longer closes the keyboard: a Submit or Next
  button acts with the keyboard still up, and a sheet, modal or alert it opens appears with the
  keyboard raised. Migration: call `Keyboard.dismiss()` in the handlers that open a sheet or move
  on, or keep the old behaviour with `scrollViewProps={{keyboardShouldPersistTaps: 'never'}}`. A
  snapshot test of a scrolling `Content` gains `keyboardShouldPersistTaps="handled"` on its scroll
  view.
- **`DateInput` in `date` mode never reports a moment before `minimumDate`.** A day before the
  minimum was replaced by `minimumDate` and then moved to midnight of its day, and the day of the
  minimum gave that midnight too, so a `minimumDate` with a time of day (for example today at
  15:00) was undercut and an app's check `date >= minimumDate` failed. When midnight of the chosen
  day is earlier than `minimumDate`, `onDateChange` now gives `minimumDate` itself; every other day
  still gives its midnight, on iOS and Android and for the days of a `modal-date` list too.
  `maximumDate` was never passed, and `time` and `datetime` modes are unchanged. Check:
  - With the usual "not before now" setup, `minimumDate={new Date()}`, choosing today now gives
    today at the time of day of that `minimumDate`, not midnight.
  - A field that mounts with a `value` on the minimum's day (for example `'2026-12-19'`, read as
    local midnight) calls `onDateChange` on mount, as before, but now with `minimumDate` instead of
    that same midnight. An app that stores the `Date` or an ISO string sees its value change when
    the screen opens: a form becomes "dirty", and "unsaved changes" prompts or autosave can fire.
    Migration: compare the day rather than the moment before treating the value as changed, or
    give `minimumDate` at midnight (`startOfDay(new Date())`) when a day is all that matters.
  - A test that expected `startOfDay(minimumDate)` now sees `minimumDate`.
- **Tests that render `Badge`, `Chip` or `Button` get their large-text layout.** These components
  now grow with their labels when the system text size is larger (see their entries under Fixed),
  and React Native's Jest mock reports a text size twice the default (`fontScale: 2`, in
  `react-native/jest/mocks/NativeModules.js`). In an app whose Jest setup keeps that value, they
  render in tests as with large text, directly or inside `ButtonGroup`, `AlertDialog`,
  `ActionMenu`, `EmptyState`, `ResultScreen`, `ChipGroup`, `CommonItem`, `ToggleRow` and a
  `DateInput` with `viewType='button'`. Snapshots change in style keys only:
  - a `Badge`, a `Chip`'s touch row and a `Button` with a label have `height: undefined` and a
    `minHeight` in place of `height`: the same value, or the component's own `minHeight` prop when
    that is larger. A `circle` button, a button whose `style` sets `height`, `minHeight` or
    `maxHeight`, a `Badge`, `Chip` or `Button` given a `maxHeight` prop or a percentage
    `minHeight`, and one given a numeric `height` prop (it caps a `Badge` or `Chip`; beside a
    `Button`'s `size` it gives a height that is not a number) do not change;
  - a `Badge` with `shape='pill'` and a `Chip`'s pill have `borderRadius: 9999`;
  - a `Chip`'s pill has `height: undefined` and `bottom` (2 for `md`, 6 for `sm`) in place of
    `height`, and its body a `paddingVertical` of the same value.

  The labels themselves are the same as at the normal text size. Assertions on a `Button`'s
  height fail, such as `toHaveStyle({height: 108})` for a default button (its 56 points scaled to
  the mock's window). The remedy is to start the tests at the normal text size, as Rott UI's own
  Jest setup and its example app's do, with these lines in the app's Jest setup file:

  ```ts
  import {Dimensions} from 'react-native'

  Dimensions.set({
    window: {...Dimensions.get('window'), fontScale: 1},
    screen: {...Dimensions.get('screen'), fontScale: 1},
  })
  ```

  Or check that the differences are only these and update the snapshots (`jest -u`).

- **Tests of screen reader names change.** The library now names and hides its controls for screen
  readers (see [Screen readers](#screen-readers-0180)). Check:
  - A test may print a `[rott-ui]` warning for a control without a name; give the control a name.
  - React Native Testing Library hides elements that are hidden from screen readers: a decorative
    icon, the lock of a disabled field, the check box of a selectable row and a scrim that closes
    nothing are found only by `testID`, with `{includeHiddenElements: true}`.
  - An open sheet whose outside tap closes it has an element named "Close", the scrim. A query for
    the label or name "Close" can find two elements when the sheet has your own Close button too.
  - A `Header` `rightIcon` with `onPress` beside a `rightElement` draws nothing, and is now hidden
    from screen readers.
  - Snapshot tests of screens with library inputs change (new `accessibilityLabel`, role and hidden
    props).

### Keep the previous colours

Your `colors` replace the default palette, so a config that lists every colour restores the old look
exactly, including the tones. Copy this `rott.config.ts` and change only what you want to change:

```typescript title="rott.config.ts"
import { defineRottConfig } from '@tansuk/rott-ui/config';

export const config = defineRottConfig({
  colors: {
    // PRIMARY
    primary: 'rgba(0, 169, 206, 1)',
    secondary: 'rgba(255, 199, 44, 1)',
    'grey-900': 'rgba(34, 63, 70, 1)',
    'grey-800': 'rgba(61, 88, 94, 1)',
    'grey-200': 'rgba(161, 173, 175, 1)',
    'grey-100': 'rgba(234, 239, 240, 1)',
    white: 'rgba(255, 255, 255, 1)',
    black: 'rgba(17, 17, 17, 1)',

    // SEMANTIC
    danger: 'rgba(246, 83, 83, 1)',
    success: 'rgba(63, 182, 24, 1)',
    info: 'rgba(63, 182, 210, 1)',
    warning: 'rgba(255, 117, 24, 1)',
    mint: 'rgba(32, 150, 110, 1)',

    'success-notification': 'rgba(72, 193, 181, 1)',
    'danger-notification': 'rgba(209, 94, 83, 1)',
    'warning-notification': 'rgba(255, 173, 50, 1)',
    'info-notification': 'rgba(77, 175, 234, 1)',

    // TONES
    'primary-100': '#D6F4FA',
    'primary-800': '#035E73',
    'primary-700': '#04748C',
    'success-100': '#D1FAE5',
    'success-800': '#065F46',
    'success-700': '#047857',
    'warning-100': '#FEF3C7',
    'warning-800': '#92400E',
    'warning-700': '#B45309',
    'danger-100': '#FEE2E2',
    'danger-800': '#991B1B',
    'danger-700': '#B91C1C',
    'info-100': '#DBEAFE',
    'info-800': '#1E40AF',
    'info-700': '#1D4ED8',

    // NEUTRAL/ALPHA
    'neutral-alpha-900': 'rgba(34, 63, 70, 0.9)',
    'neutral-alpha-700': 'rgba(34, 63, 70, 0.75)',
    'neutral-alpha-400': 'rgba(34, 63, 70, 0.40)',
    'neutral-alpha-300': 'rgba(34, 63, 70, 0.30)',
    'neutral-alpha-200': 'rgba(34, 63, 70, 0.15)',
    'neutral-alpha-100': 'rgba(34, 63, 70, 0.10)',
    'neutral-shadow-300': 'rgba(6, 14, 16, 0.30)',

    'neutral-red-alpha-300': 'rgba(228, 65, 96, 0.30)',
    'neutral-green-alpha-300': 'rgba(68, 238, 162, 0.30)',
    'neutral-grey-alpha-200': 'rgba(234, 239, 240, 0.15)',
    'neutral-blue-soft': 'rgba(130, 222, 243, 1)',
    'neutral-blue-alpha': 'rgba(99, 115, 129, 1)',

    // GRADIENT
    'primary-outline': 'transparent',
    'secondary-outline': 'transparent',
    'success-outline': 'transparent',
    'info-outline': 'transparent',
    'warning-outline': 'transparent',
    'danger-outline': 'transparent',
    'white-outline': 'transparent',

    // SEPERATOR COLOR
    'seperator-grey-200': 'rgba(79, 100, 104, 1)',

    transparent: 'rgba(0, 0, 0, 0)',
  },
} as const);
```

Two things a palette cannot restore: the readable text colours above (so a `secondary` button has
dark text and an `info` button has white text, whatever the palette; pass `color` to change it), and
the fonts (see the font migration above).

### Fixed

- **A select no longer writes into another select's open sheet.** Selects without a `modalId` share
  one sheet id, and a select sent its title and options to it whenever its own list or selection
  changed. Now only the select whose sheet is open updates it. A select that is mounted again while
  its sheet is open, for example after a loader stood in for the field, takes that sheet over.
- **Full-screen modals and sheets with `height: 100` are exactly as tall as the screen.** They were
  drawn at the device height scaled by its width, so they ran past the bottom on wide phones (430
  wide: about 10%) and stopped short on narrow ones (375 wide: about 4%). Check: content you placed
  at the very bottom of such a modal. On iPhone Duo a sheet with `height: 100` is as tall as the area
  it is laid out in.
- Calling `Modal.showModal` again for a modal added with `visible: false` now shows it.
- The `ActionMenu` sheet no longer adds extra height on wide phones (about 20 points at 430 wide).
- `AlertDialog` `emptyState.height` is honoured. It was ignored and the width was used for both.
- **`Button` is announced as a button.** It had no accessibility role, so screen readers read only
  its text. It now has `accessibilityRole="button"`, reports `disabled` when disabled and `busy`
  while loading; your own `accessibilityRole`, `accessibilityLabel` and `accessibilityState` win.
  Give a button with only an icon an `accessibilityLabel`. Check: a test that looks for a button by
  role may now find more than one; snapshot tests that contain a `Button` (also `ButtonGroup`,
  `ResultScreen`, `AlertDialog` and `ActionMenu`) gain `accessibilityRole="button"`.
- **`Header` icons are announced as buttons with a name.** The back control and a `leftIcon` or
  `rightIcon` with an `onPress` had no role and no name. They now have `accessibilityRole="button"`;
  the back control is named by the translated "Back" / "Geri", and an `accessibilityLabel` in
  `leftIcon` or `rightIcon` goes on the pressable control (not on the picture). An icon without
  `onPress` gets no role. Check: a test that looks for a button by role may now find more than one;
  snapshot tests of a `Header` with a back control or a pressable icon (also a `Modal` with a close
  button) gain `accessibilityRole`, and `accessibilityLabel` for a back control.
- **`Container` paints a theme colour name.** `backgroundColor="grey-900"` was passed on as the text
  `grey-900`, which is not a colour, so the background was not painted. Theme colour names now
  resolve, and a literal colour passes through as before. Check: a `Container` given a colour name
  now shows that colour where it showed none.
- **`Container` status bar icons follow its background.** They were always dark, even over the
  Container's own dark default (`grey-800`). They are now light where the theme puts white text on the
  background (`grey-800`, `grey-900`, `primary`), and dark on light colours (`white`, `grey-100`,
  `secondary`), on `transparent`, and on a literal colour. Whether the status bar is shown is
  unchanged: it is still hidden unless `showStatusBar` is set. Check: an app that shows the status bar
  over a dark `Container` now gets light icons.
- **`Input type="cvc"` keeps its help text inside the field.** The "(PASSWORD ON THE BACK OF THE
  CARD)" text and its icon were drawn at a fixed spot, 60 points from the start of the field, so on
  a narrow field (two fields side by side on a phone) they ran past the edge of the screen, and a
  label longer than about 60 points ran into them. With a `label` they now sit in the label row
  after the label: the whole text where it fits, otherwise only the icon at the end of the row; a
  label too long for the row wraps to leave the icon its place. A full-width field with a short
  label looks as before. Without a `label` only the icon shows, beside the digits, and so does
  `CVCInput` used on its own, with or without a `label`. The info control is announced as a button
  named by the CVC info title ("CVC - Card Verification Code"), its touch target is 44 points tall
  (reaching no higher than the input's top spacing, and leaving the field its touches where they
  overlap), and it still opens the CVC dialog. The help adds no height to the label row, so the
  field lines up with a neighbouring field. Its icon is a question mark (`circle-help`); it was a
  tick (`check-circle`), which reads as "correct". Check: snapshot tests of a CVC input change; a
  narrow field or a long label now shows only the icon; a CVC input without a label no longer shows
  the text, so a test that looks for the help text may have to look for the button by its name
  instead.
- **`Input` icons without a colour are visible.** A `leftIcon` or `rightIcon` without `variant` or
  `color` was drawn in `Icon`'s default white, so it could not be seen on the default light input.
  It now takes the input's text colour: `grey-900` on the `light` theme, `white` on `dark`, on every
  type that takes icons (`default`, multiline, `email`, `phone`, `amount`, `numeric`, `creditCard`,
  `expireDate`, `cvc`, `iban`, `password`, `pinPassword`, `plateNumber`, `date`, `select`,
  `multiSelect`, `statement`, `checkbox`). An icon's own `variant` or `color` wins, and the built-in
  trailing icons (password eye, phone contacts, IBAN, amount currency, date calendar, select
  chevron) keep their colour. Check: an icon you left white on purpose on a light input is now dark;
  give it `variant: 'white'`.
- **`BottomMenu` items are announced as buttons, and two items without a title no longer clash.**
  Items were keyed by their title, so two items without one (or with the same one) shared a React
  key; each item now gets a key of its own. Each item now has `accessibilityRole="button"` and is
  named by its `title`; the item model takes `accessibilityLabel` (wins over the title) and
  `accessibilityState`, for example `{selected: true}` on the item for the current place. Give an
  item with only an icon or an image an `accessibilityLabel`. Check: a test that looks for a button
  by role may now find more than one; snapshot tests of a `BottomMenu` gain `accessibilityRole` and
  `accessibilityLabel`.
- **`Container` falls back to `grey-800` for `null` and for a palette without it.** An app palette
  in `rott.config` that has no `grey-800` left the default `Container` unpainted (and, in this
  release, gave it dark status bar icons); it now paints the library's own `grey-800` with light
  icons. A `backgroundColor={null}`, possible from JavaScript, falls back the same way. Check: an
  app whose own palette has no `grey-800` now gets a dark default `Container` where it got none;
  give `backgroundColor` to keep another colour.
- **`Container` `center` centres its children.** The prop was documented and typed but did
  nothing, so the children stayed at the top left. They are now centred both ways; an
  `alignItems*` or `justifyContent*` prop given with it wins on its own axis. Check: a `Container`
  that had `center` set now shows its children in the middle, and `alignItems: 'center'` also
  stops them from stretching across, so a screen that carried `center` and looked right before now
  shows its children at their content width in the middle. Remove `center` to get the old look.
- **`CommonItem` `onPress` takes a handler that returns a value.** Its type asked for one that
  returns nothing (or a Promise of nothing), so `onPress={() => Notification.info('Saved')}`, which
  returns the toast's id, did not compile although it ran. A handler may now return anything; the
  value is ignored as before. Check: braces or a `void` added only to satisfy this type can go.
- **The `money-transfer`, `refresh` and `menu-circle-test` icons are drawn as outlines.** They rely
  on `fill="none"` on the whole drawing, which `Icon` in stroke mode overrides, so their shapes were
  painted solid black inside (black boxes in `money-transfer`). Each shape now has its own
  `fill="none"`. Check: these icons now show only their lines; `Icon` itself is unchanged.
- **`TabWidget` segments have no grey frame on Android.** With `appearance="outline"` every segment
  had an elevation to stay above the indicator, and Android painted that elevation's shadow through
  the transparent segment: a grey frame inside every tab, selected or not. The segments now have no
  elevation, and the indicator's shadow is a `boxShadow` that matches iOS. Check: on Android, the
  selected tab is a white pill with a soft shadow and the others have none. React Native draws
  `boxShadow` on Android 9 (API 28) and later, with the New Architecture; elsewhere the pill has no
  shadow.
- **Toasts sit below the status bar on Android.** A toast was placed 30 points from the top of the
  window. On iOS the toast library pads the part that overlaps the safe area, so a toast starts at
  the larger of 30 points and the top inset (62 points on a phone with a Dynamic Island). Android
  got no such padding, so in an app that draws under the status bar (edge to edge) the toast covered
  it. On Android a toast now starts at the larger of 30 points and the top inset plus 8 points; iOS
  is unchanged. An app that is not edge to edge has a top inset of 0 on Android and keeps 30, and so
  does a `NotificationProvider` with no `SafeAreaProvider` above it. A hand-written mock of
  `react-native-safe-area-context` in an app's tests that has the hooks but neither
  `SafeAreaFrameContext` nor `SafeAreaInsetsContext` works too: the toast keeps 30. Check: on
  Android edge to edge, toasts appear lower, 8 points below the status bar.
- **`Input type="otp"` keeps digits typed with no pause.** After every caret move the field sent a
  caret that was not at the end of the shown code back to that end. With a parent that renders the
  new value late (a value kept in navigation params or a store), the shown code was shorter than
  the typed one, so a burst of digits (a hardware keyboard, a scanner, automation) moved the caret
  back into the code and the last digits were lost. Only a caret before the end of the shown code is
  moved now. Check: a tap in the middle of the code still puts the caret back at the end.
- **`Input type="phone"` keeps all ten digits of a pasted number.** A number pasted or autofilled
  with `+90` (or `0090`, or `90` without a plus) went through the mask before the country code was
  removed, so the code took the place of the first two digits and the last two were lost
  (`+90 532 123 45 67` became `0905321234`). The native `maxLength` of 16 also cut a 17-character
  paste. The country code is now read before the mask, and only a `maxLength` below 16 reaches the
  native field (the mask keeps the text to 16). A leading `0` worked and still does. Check: snapshot
  tests of a phone input lose `maxLength={16}`.
- **`Input type="phone"` drops a country code once, when the number arrives.** The code was looked
  for again in the field's text on every change, so a pasted `905321234567` turned into another
  number while it was deleted, and the code stayed visible while the parent had not yet rendered the
  reported value. Now only a number put in whole (into an empty field, over a selected number, or a
  whole number pasted into the field) loses its `+90`, `0090`, `90` or `0`; the field then shows
  `0(532) 123 45 67`, and typing or deleting works digit by digit. A number such as `0(905) …` stays
  whole. Deleting a bracket or a space deletes the digit in front of it. A `value` with a country
  code is shown without it. The field also works without `value` (it kept no text before); a `value`
  that goes back to `undefined` clears it, as in the email input. The digits after the fixed `0`
  never start with another `0` (a `0` typed in front of them, or brought there by a deletion, is
  dropped), so a controlled parent that passes the reported value straight back always sees the same
  number. A `90` typed by hand in front of the number is read as the country code once the number
  runs past ten digits: typing `905321234567` ends as `0(532) 123 45 67`, while a complete ten-digit
  number that starts with `90` stays as it is. Check:
  an emptied field reports `''`; it reported `'0'`. A complete number is reported as before.
- **`Avatar` initials are letters only.** The initials took the first character of the first and
  the last word, so an emoji or a hyphen could be an initial (`😀 Ali` gave `😀A`). They now take the
  first letter of the first and of the last word that have one; a name without letters shows the
  icon, and the avatar is still named by `name`. Check: such names now show other initials or the
  icon.
- **`Skeleton` is still when the phone asks for less motion.** Its shimmer ran even with Reduce
  Motion (iOS) or Remove animations (Android) on, unlike the library's other animated components. It
  now shows a still placeholder then, and stops if the setting is turned on while it shows. Only a
  skeleton that may shimmer reads the setting: one with `noAnimation`, or one that is not shown, does
  not, so it is not drawn a second time when the answer arrives. Check: with the setting on,
  skeletons no longer shimmer; a test that renders a shimmering skeleton and does not wait may report
  an update not wrapped in `act`, which a still one does not.
- **`Header` titles, `ActionMenu` items and the `DateInput` field have roles and names.** The
  `Header` title now has `accessibilityRole="header"`. Each `ActionMenu` item is a button named by its
  `title`. The `DateInput` field (not the picker inside its modal) is a button that reads its own
  text, the date or the placeholder. The input's visible `label` is read on its own before it, as
  for the text inputs, so the field is not named after it again. An app's `accessibilityLabel` names
  the field, and the shown date is then its `accessibilityValue`. A disabled field is announced as
  disabled, and its calendar icon is then no button. Check: snapshot tests of a `Header` with a
  title (also `ResultScreen`) and of an `ActionMenu` gain these props, a disabled `DateInput` gains
  `disabled`; a test that looks for a button by role may now find more than one.
- **`DateInput`'s `date` prop opens the picker at that day.** The prop was passed to the picker,
  which reads only `value`, so it did nothing. An empty field now opens at `date`, on iOS and
  Android, and fills nothing until the person confirms; a `value` wins over it, and a day outside
  `minimumDate`/`maximumDate` becomes the nearest allowed one. Without `date` an empty field opens
  at now, as before.
- **`DateInput` in `date` mode keeps a calendar day.** The picker got dates at midnight, and the
  phone and the JavaScript engine can disagree about the offset of a past date by an hour or two:
  an engine may use today's offset where the platform uses the one that applied then, wherever a
  time zone's offset has changed. The native wheel then saw the evening before, so a field opened
  a day early, a `maximumDate` excluded its own day (and allowed the day before) and turning only
  the year of a stored value could move its day; on Android the dialog's limits moved the same way.
  In `date` mode every date the picker gets (the value, the opening day, `minimumDate`,
  `maximumDate`) now sits at noon of its day, and the limits are compared by day.
  `onDateChange` still gives midnight of the chosen day on the app's clock, and the field still
  shows `value` as given. `time` and `datetime` modes are unchanged. Check: a test that reads the
  picker's `value`, `minimumDate` or `maximumDate` in `date` mode now sees noon of the day.
- **The `help`, `id-card` and `share` icons are lines in the asked colour.** Their lines were
  spelled `stroke="black"`, which the SVG transformer does not map to a prop, and their shape had no
  `fill` of its own. In stroke mode the shape was painted solid black (`help` was a black disc); in
  fill mode, the default, it was filled with the asked colour and outlined in black, so the lines
  inside disappeared. The lines now use `#000`, the colour mapped to the fill colour, and the shape
  has `fill="none"`: in both modes the icons are lines in the asked colour, as the other line icons
  are in stroke mode. Check: these icons in fill mode, among them the read-only `SelectInput`'s
  `id-card`, now show lines instead of a filled shape.
- **`DateInput` lets a person pick a date on Android.** Android's picker is a system dialog, but
  the library drew it inside the sheet it uses for the iOS wheel, so the sheet's dim layer and an
  empty white sheet lay over the dialog: a touch on the dialog closed both, and only the sheet's
  OK, which filled the preset day, did anything. On Android the field now opens only the system
  dialog. Its OK fills the field in the same shape as on iOS; cancel, back and a touch outside
  change nothing; with `allowClear` and a value its third button clears. `datetime` asks for the
  day, then the time (Android has no combined dialog); cancelling the time changes nothing.
  `minimumDate`, `maximumDate` and `date` work as on iOS. A double tap opens one dialog, and it
  closes when the field unmounts or becomes `disabled`. The buttons read OK, Cancel and Clear in
  the library's language (they followed the phone's language); `positiveButton`, `negativeButton`
  and `neutralButton` change them. `display` now reaches the dialog (`spinner` stays the default)
  where it fits: `calendar` only for days, `clock` only for times, so it cannot make the dialog
  fail to open; `is24Hour`, `minuteInterval`, `firstDayOfWeek` and the Material options still do, and they are
  now typed, for every 8.x of the picker. The `modal-*` lists and iOS are unchanged. Check: on Android `date-input-modal`,
  `date-input-confirm-button`, `date-input-clear-button` and the picker's `date-input-test-id` are
  no longer elements; the `testID` goes to the system dialog. A test still taps
  `date-input-value-container`, spies on `DateTimePickerAndroid.open` to read the dialog's options,
  and answers through the `onChange` it was given (see
  [Testing on Android](./components/input-date.md#testing-on-android)).
- **Built-in icons take the asked colour in every app.** The SVG transformer config that turns the
  icons' `#000` into the `fill` prop and `#999` into the `stroke` prop (`.svgrrc`) was not in the
  package, so in an app without its own copy, which the installation guide never asked for, every
  built-in icon kept its literal black or grey and ignored `variant` and `color`. The package now
  ships it; the transformer reads it from the package before any config of the app. Check: an app
  that has its own `.svgrrc` with other values (other colours mapped, or other options such as
  `dimensions` or `svgProps`) no longer applies them to Rott UI's icons; it still applies them to
  its own. The installation guide now says when an app's own icons need a `.svgrrc`, and names the
  right `react-native-svg-transformer` version (1.5.1 or later; it said 5.0.0, which does not
  exist).
- **`Pressable` and `Tab` round their corners.** Both took `borderRadius` and the four corner radii
  (`borderTopStartRadius` and the rest) from the common props but never drew them, so a pressable
  card or a pill-shaped tab stayed square. They are now drawn, as `Item` draws them. Check: a
  `Header` `leftIcon` or `rightIcon` with `rounded` or `borderRadius` and a `backgroundColor` now
  shows a circle or a rounded background behind the icon; a `CommonItem` given `borderRadius` now
  draws it on its row; any other `Pressable` or `Tab` that passes a radius now has round corners.
- **`Tab` takes the `width` it is given.** Its default width (159.5 at the reference device) was set
  after the common props, so `width` and `size` were ignored and three tabs did not fit across a
  phone. A given width now wins; without one the default stays. Check: a `Tab` that passes a
  `width` or `size` it did not mean to apply now takes it.
- **`opacity` is a typed common prop.** Components that take the common props already applied
  `opacity`, but the type did not list it, so TypeScript rejected it everywhere but `Item` and
  `Icon`. It is now declared as a number or a numeric string (`'0.5'` is read as `0.5`, as `Icon`
  already did). Check: `Item`'s own `opacity` was `number` and is now `number | string`, so code
  that reads that type into a React Native style (for example a wrapper that puts a
  `ComponentProps<typeof Item>['opacity']` into `style`) needs a number: parse it or narrow the type.
- **A tap on a `ChipGroup` chip reaches the chip while the keyboard is up.** The chips sit in a
  horizontal scroll view that let the keyboard take the first tap, so with a field focused the
  first tap on a chip only closed the keyboard. The scroll view now passes taps on to the chips, as
  `Container` and `ModalContainer` already do. Check: where the group sits in a `Container`, a
  `ModalContainer` or a scroll view with `keyboardShouldPersistTaps='handled'`, one tap on a chip
  now selects it with the keyboard up, and the keyboard stays open; a scrolling `Content` now passes
  taps on as well (see its entry under Breaking changes). Inside a scroll view that keeps React
  Native's default the first tap still only closes the keyboard, because the outer scroll view
  takes it. A tap on the row between chips still closes the keyboard.
- **`useTimer` starts on return to the foreground only if it was counting.** Leaving the app
  stopped the timer and coming back started it, whatever it was doing before, so a timer that was
  never started or was paused began to count by itself. Now only a timer that was counting when
  the app left goes on, less the time away, as before. Check: a timer that waits for `start()`, or
  one paused with `stop()`, stays where it was after the app comes back, and a timer never started
  no longer reports `finished: true` once the app has been left.
- **`List`'s built-in empty state fits a short list.** The empty state was at least 283 points
  tall and centred in that height, so in a list held to less (by `height`, `itemsToShow` or a
  numeric `maxHeight`) its bottom, the title included, was cut off and could not be scrolled to.
  In such a list the empty state now takes the list's height, and its picture shrinks so that the
  text stays whole. Taller lists, lists without a height of their own and an `emptyState` given as
  an element are unchanged. A list counts as short when it is less than 283 points tall on the
  reference device, scaled to the screen like the empty state itself (about 312 on a 430-point-wide
  phone, 272 on a 375-point one). Check: such an empty list shows a smaller picture with its title;
  a snapshot test of such a list gains `flexShrink: 1` on the empty state and on its image, and the
  empty state's height becomes the list's. In any list with a height of its own the empty state is
  never taller than the list.
- **`SelectInput` shows the description of its `emptyState`.** The empty state of the option list
  showed the app's `title` twice, the second time in place of the `description`, which was dropped.
  Check: an `emptyState` with a `title` and a `description` now shows each once; one with only a
  `title` no longer repeats it below. A `backgroundColor` in it paints the empty state as before.
- **`List` hands every prop of an `emptyState` object to the empty state.** Only a fixed set
  (`name`, `icon`, `title`, `description`, the actions and a few more) reached it, so `imageProps`
  and the style props, such as `marginTop` or `paddingHorizontal`, were dropped. They now go to the
  `EmptyState`, and its `backgroundColor` still paints the frame around it. Check: a list whose
  `emptyState` passes `imageProps` or style props now shows them, which can move or resize the
  picture or the text; a list that passes neither looks as before.
- **`Badge` grows with its label when the system text is larger.** The badge had a fixed height (20
  for `sm`, 24 for `md`), so with a larger system text size its label stuck out of the bottom: from
  about 1.5 times the default on Android and from the first accessibility size on iOS. Above the
  default size the height is now a minimum, so the badge grows with its label, and a `pill` badge
  keeps round ends however tall it grows. A `minHeight` prop larger than the badge's height stays
  its minimum; a badge given a numeric `height` or a `maxHeight` prop, or a percentage
  `minHeight`, keeps the box it has at the default size. The label is unchanged: it stays on one
  line and ends in "..." when its parent is too narrow for it, as before. Nothing shrinks. At the default text size and
  below nothing changes. Check: with a larger system text size a badge is taller than 20 or 24
  points and holds its whole label; a `rounded` badge keeps its 4-point corners and a `pill` badge
  has fully round ends. Tests: see the large-text entry under [Breaking changes](#breaking-changes).
- **`Chip` grows with its label when the system text is larger.** The touch row (44 points) and the
  pill drawn in it (32 for `sm`, 40 for `md`) had fixed heights, so from the iOS accessibility size
  AX3 (about 2.6 times the default) the label stuck out of the pill, and from AX4 (about 3.1 times)
  out of the row. Above the default size those heights are now minimums: the body is padded by the
  pill's distance from the row's edges, so the row grows to the label plus that distance on each
  side, and the pill keeps the distance instead of a height, wraps the label and keeps round ends.
  A `minHeight` prop larger than 44 stays the row's minimum; a chip given a numeric `height` or a
  `maxHeight` prop, or a percentage `minHeight`, keeps the box it has at the default size. The label is
  unchanged: it stays on one line and ends in "..." when the row is too narrow for it, as before.
  Nothing shrinks. At the default text size and below nothing changes. Check: with the largest iOS
  text sizes a chip is taller than 44 points, its pill wraps the whole label, descenders included,
  with fully round ends, and a `ChipGroup` in wrap mode spaces its rows by the taller chips. Tests:
  see the large-text entry under [Breaking changes](#breaking-changes).
- **Bar labels stay whole when the system text is larger.** The title and subtitle of `Header`, the
  tab titles of `TabWidget`, the item titles of `BottomMenu` and the `trailingText` of `CommonItem`
  are one line in a place of fixed height, so with a larger system text size they ended in "...".
  They now grow up to 1.3 times their size and no further, and the bars keep their height. The title
  of a `Modal`'s header is a `Header` title and follows. Nothing is measured and nothing shrinks. At
  the default text size and below nothing changes. Check: at large text these labels are smaller
  than body text; to let them grow freely set `layout.barMaxFontSizeMultiplier` to `0`. Tests: a
  snapshot of a screen with one of these labels gains `maxFontSizeMultiplier={1.3}`.
- **`Button` grows with its label when the system text is larger.** The label is held to one line
  in a button of fixed height, with the overflow hidden, so from the iOS accessibility size AX3
  (about 2.6 times the default) the `xs` and `sm` sizes cut the label at the top and bottom. Above
  the default size a button with a label grows with it: its height is a minimum, and a `minHeight`
  prop larger than the size stays the minimum. A `circle` button, a button without a label, a
  button given a `maxHeight` prop or a percentage `minHeight`, and a button whose `style` sets
  `height`, `minHeight` or `maxHeight` keep their height. The label is unchanged: it stays on one
  line and a label wider than the button ends in "..." ("Send mo..." in half a row from about 2
  times the default), as before. Nothing shrinks. At the default text size and below nothing
  changes. Check: with a larger system text size a button can be taller than its size, which moves
  what is below it; the buttons of `ButtonGroup`, `AlertDialog`, `ActionMenu`, `EmptyState` and
  `ResultScreen` do the same. Tests: see the large-text entry under [Breaking
  changes](#breaking-changes).
- **`Input` labels now use the same indent as their field on every screen size.** The label's
  indent was scaled twice and the field's once, so they matched only on a 390×844 screen. The label
  moves by about 2–3 points on phones (430×932: 20 to 18; 375×667: 13 to 16) and more on tablets
  (1024×1366: 69 to 42). Check: snapshots that contain an `Input` label change in
  `paddingHorizontal`, and a label you aligned by hand to the old indent may need a nudge. `otp`
  labels do not move. On Android the native text field adds 4dp of its own side padding, as before, so
  the text still starts 4dp to the right of the label there.
- **`Input type="default" multiline` is no longer stuck at the single-line height.** See "Multiline"
  below. Check: an existing multiline field without a `style` now gets taller and grows as the user
  types; pass `maxHeight` to limit it. Multiline fields with their own `style` behave as before.
- `Input type="default"` keeps its text style when `style` is passed as `undefined`; it used to lose
  its height, font and colour.

### Added {#added-0180}

- **iPhone Duo support.** It needs a build with Xcode 27.1 or later. Without code changes, controls
  keep the size they have on an ordinary iPhone, the `Container` keeps the side strip free, `Header`
  buttons and `BottomMenu` items move into a side bar when the phone is closed or held sideways, and
  sheets, dialogs, menus and toasts stay off the fold. An app that moves to Xcode 27 also has two
  steps of its own to take; see the [iPhone Duo guide](./guides/iphone-duo.md). A `fullScreen` modal
  fills the window with its background and keeps its header and content clear of the status area and
  the strip, also when the phone folds or turns while it is open; it cannot draw content under the
  status area there, so use React Native's own `Modal` for full-bleed media, and give a `Header` or
  `BottomMenu` in it `sideBar='off'`. A `TabWidget` with a pager sizes its tabs by its tab bar on a
  Duo, not by the window. Check: open your full-screen modals on the Duo simulator, and give each the
  `backgroundColor` of its content and the `headerBackgroundColor` of its header, which fill the
  space kept clear. Other devices are unchanged.
- **`layout.sideBar`** in `rott.config` and `RottProvider` (`'auto'` by default). `'off'` keeps bars
  horizontal and turns the system's vertical bar off for the whole app, so there is no strip at the
  side; your app writes no native code. See
  [Turn the side bar off](./guides/iphone-duo.md#turn-the-side-bar-off).
- **`layout.barMaxFontSizeMultiplier`** in `rott.config` and `RottProvider` (`1.3` by default): how
  far the labels in bars grow with the system text size; `0` removes the limit. A
  `maxFontSizeMultiplier` given with a `Header`'s `title` or `subTitle`, or with a `CommonItem`'s
  `trailingText`, wins for that label. See [Layout](./theming/rott-config.md#layout).
- **`sideBar` on `Header` and `BottomMenu`** (`'auto'` by default). `'off'` keeps that one bar
  horizontal on a Duo, for example inside React Native's own `Modal` in a `Container`. A `Header`
  with it lends its back button to no `TwoPane`.
- **[`TwoPane`](./components/two-pane.md)** shows two related parts of a screen, side by side or one
  above the other where there is room, and one at a time with Back where there is not. On an upright
  Duo, when the keyboard leaves too little of the lower part, only the part being typed in shows, above
  the keyboard.
- **A built-in text, `COMMON.MORE`** ("More" / "Diğer"), for the side bar's last item. The side bar
  reads it from the library's own language files, so your app has nothing to add.
- **`Tab` takes the colours of its titles.** `titleVariant` sets the colour of an unselected title
  and `selectedTitleVariant` that of the selected one; both take a theme colour name. The defaults
  stay `grey-100` and `grey-900`, so a `Tab` without them looks as before. With them, the titles of
  tabs on a light ground can be read; see [Tab](./components/tab.md#title-colours).
- **Multiline text areas.** With `multiline`, `rows` (or `numberOfLines`) is the minimum number of
  visible lines, the field grows with its text, and `maxHeight` makes it scroll inside instead. Text
  starts at the top, icons sit on the first line, the minimum height follows the system font size,
  and `keyboard="alphanumeric"` keeps line breaks. See
  [Input](./components/input.md#multiline).
- **Label `inset`**: `'field'` (default) lines the label up with the text inside the field,
  `'border'` puts it flush with the field's outer edge, and a number sets the inset.
- **`Content` `scrollViewProps`**: `onScroll`, `ref`, `onMomentumScrollEnd` and the other props of the
  inner scroll view, for infinite scrolling or scrolling from code. `Content` keeps control of
  `children`, `contentContainerStyle`, `refreshControl`, `enabled` and `extraKeyboardSpace`. See
  [Content](./components/content.md#scroll-events-and-ref).

### Screen readers {#screen-readers-0180}

The controls the library draws are now named and exposed to VoiceOver and TalkBack. The full
description, and what was checked on devices, is in the
[Accessibility Guide](./guides/accessibility.md#names-for-screen-readers).

- Sheets and dialogs are no longer read as one element on iOS: each control in them can be reached.
  A scrim that closes a sheet is a button named "Close" / "Kapat".
- Text fields are named by their visible `label`. The icons the library draws itself (password eye,
  calendar, contacts, IBAN clear and QR, back, search clear) have translated names, with six new
  [`A11Y.*` keys](./guides/internationalization.md#screen-reader-keys).
- Icons that cannot be pressed and have no `accessibilityLabel` are hidden from screen readers.
- A pressable, named icon inside a `CommonItem`, select, checkbox or `ToggleRow` row is an
  accessibility action of the row. `ToggleRow` no longer names an icon by its file name.
- `label.icon` of `Input` takes an `accessibilityLabel`.
- A `Button` that is loading without `loadingText` keeps its label's text as its name.
- In development, a `[rott-ui]` warning names the controls that only your app can name.

### Deprecated

These options never had an effect. They will be removed in a future release, so remove them from
your code:

- `options.hasNotch` and `options.hasDynamicIsland` in the theme config. The values are detected;
  read them with `useRottContext`.
- `fontWeights` in the theme config.
- `favorite` on `CommonItem`.
- `fullScreen` on `Container`. Use `disableSafeAreaView` to remove the top inset.
- `isModalScreen` on `Container`.
- `disableSafeAreaView` on `ImageBackground`.
- `visible` and `maxVisibleItemCount` on `ActionMenu`. Use `maxItem` to limit the visible items.
- `flex` on `Label`. It is typed through the shared props, but a `Label` never applied it. Pass it
  in `style` instead. Check: a `Label` that passes `flex` looks as before; moving the value into
  `style` makes it take effect and can change the layout.

### Needs a device check

- iPhone Duo, on the simulator (iOS 27.3, Xcode 27.3): closed upright and sideways, open sideways
  and upright, half open sideways and upright, and Split View with the app on the left and on the
  right. Not every component was tried in every one of these; the
  [iPhone Duo guide](./guides/iphone-duo.md#what-was-checked) lists what was seen. Still to check: a
  real iPhone Duo, a build with Xcode 26, an app that also targets iPad, VoiceOver (only the
  accessibility tree was read; the reading order was not heard), the inner camera while it is active
  (the system reserves a 58 x 37 point area inside the safe area that the library does not move
  content away from; it cannot be tried on the simulator), the `sideBar` prop of a `BottomMenu` on a
  device (tests only), and `layout.sideBar: 'off'` in Split View with the app on the right. The
  build made with Xcode 27.3 also ran on iOS 26.0 and iOS 18.6 simulators and, as an iPhone-only
  app, on an iPad simulator.
- Checked on the iOS simulator (Release): another reference device, mapped fonts, percentage sizes, a
  modal without `visible`, that the linked Public Sans files load (including `ş ğ ı İ`) and that a
  bundled `rott-*` image renders, that an empty `List` shows the sleeping dog and `AlertDialog` the
  curious one, and that text, icons and the spinner are readable on `secondary` and `warning`
  surfaces.
- Checked on the Android emulator (API 35, Release): that the linked Public Sans and Bricolage
  Grotesque files load (including `ş ğ ı İ`), that a palette passed to `RottProvider` recolours the
  whole app, the place of toasts, the `outline` `TabWidget`, and picking a date with `DateInput`.
- Still to check, with a larger system text size (iOS Larger Text up to the largest accessibility
  size, Android font size at its largest): that `Badge`, `Chip` and `Button` grow with their labels,
  that a grown `pill` badge and every grown chip pill have fully round ends, and that their labels
  are drawn as at the default size otherwise (one line, "..." when they do not fit). Also that a
  `Button` `loadingText`, which is not held to one line, wraps and the button grows with it; in a
  button that keeps its height (a `circle`, a button without `text` or children, or one whose
  `style` or props fix its height as listed above) the lines that do not fit are cut, as the button
  hides its overflow. Known limits, not changed in this release: the labels of `Header`,
  `TabWidget` and `BottomMenu` and a `CommonItem`'s trailing text still end in "..." when they do
  not fit, as in earlier versions, and those bars do not grow.
- Still to check: everything on real devices; on Android, the bundled images, the default empty
  states and the readable colours on `secondary` and `warning` surfaces; on iOS, the readable
  colours on `info` surfaces beyond the legacy `Alert`.
- Still to check, on iOS and Android, because Jest draws no layout and shows no keyboard: that the
  built-in `List` empty state in a list held to less than its height (by `height`, `itemsToShow` or
  a `maxHeight`) shrinks its picture and shows its whole title, on a phone wider and one narrower
  than 390 points; and that with the keyboard up one tap on a button or chip inside a scrolling
  `Content` acts, a tap on empty space closes the keyboard, and a sheet opened from such a button
  appears with the keyboard still up unless the app dismisses it.
- Bar labels with a larger system text size were seen on an iPhone simulator (iOS 27.3) at the
  accessibility sizes, on the iPhone Duo simulator closed (the side bar) and on an Android emulator
  (API 35) at font scale 2.0, where the idle app used no CPU. Still to check: a real phone.
- Multiline text areas, label insets and `Content` `scrollViewProps` were checked on the iOS
  simulator and the Android emulator (Debug): row count, growth, `maxHeight`, icons, label insets,
  `onScroll` and `scrollTo`. Still to check for these: Release builds, real devices, tablets and
  large system font sizes.

## 0.16.1

**OTP input focuses on any tap.** A fix release; no API changes.

### Fixed

- **`Input type="otp"` now opens the keyboard on a tap anywhere on its cells, including between
  them.** When a parent shrink-wraps the input (for example `alignItemsCenter`) and no `cellWidth`
  is set, the row and the hidden field collapsed to a narrow strip while the cells drew at their
  full width, so on iOS and Android only taps in the middle of the row reached the field. The row
  now keeps a minimum width of all cells plus their gaps (`length × 44 + gaps`), so the field covers
  every cell. Check: in a shrink-wrapping parent the input now reports its real width to layout, so
  anything placed beside it moves to make room; full-width layouts and `cellWidth` are unchanged.

### Needs a device check

- Checked on the iOS simulator (Debug and Release) and the Android emulator (Debug). An Android
  Release build and real devices are still to check.

## 0.16.0

**More control over open modals and dialogs.** `Modal` can change its close settings while it is
open, report when it has left the stack, and size itself to its content; `AlertDialog` can show
button texts untranslated and report a dismissal; `DateInput` takes a picker `modalId`. Two default
behaviours were also fixed; they are listed first, with what to check.

### Fixed

- **A `slideToClose` swipe now calls `onClose` and then hides the modal**, like an outside tap.
  Before, with `onClose` set, a swipe called only `onClose`; an `onClose` that did not hide left an
  invisible sheet in the stack that blocked touches. Check: an `onClose` that already hides by
  `id` keeps working (the second hide finds nothing); one that deliberately keeps the sheet open
  after a swipe now sees it close, so keep it open by not setting `slideToClose` instead.
- **`Modal.updateModal` applies `height` and `header` without a new `children` reference.** Before,
  an update with the same children was ignored silently. Check: calls that relied on being ignored
  (for example updating on every render with an unchanged `height`) now take effect.
- `Modal.updateModal(modal, id)` forwards `id`; the second argument used to be dropped.
- A closing `slide-fade` sheet ignores touches, and further outside taps or back presses during
  the exit do not call `onClose` again.

### Added

- **`updateModal` applies `slideToClose`, `disableOutsideClick`, `onClose`, `sheetAnimation` and `onDismissed`**
  whenever the key is present on the object (`undefined` clears it). `children`, `header` and
  `height` keep the old value when `undefined`.
- **`onDismissed` on `Modal`**: called once, after the modal has left the stack, whatever closed it
  (after the exit for `slide-fade`). A closing sheet replaced by a re-show of its id is not
  dismissed. With the default `animationType: 'fade'` the native fade may still be running.
- **`SHEET_ANIMATION_DURATION`** (250) exported from the package root.
- **`height: 'auto'` on `Modal`**: sized to the content, at most 90% of the device height, scrolls
  at the cap. `sticksToKeyboard` works with it, and its cap shrinks while the keyboard is open so
  the sheet stays below the top safe area. `height` is now typed `number | 'auto'`, so code that
  reads `ModalProps['height']` as a number may need a narrowing.
- **`translate: false` on `AlertDialog`**: button texts are shown as given; `text` accepts any
  string. `buttons: null` is typed (no buttons, `Promise<boolean>`).
- **`onDismiss` on `AlertDialog`**: called once when the dialog starts closing without a button
  press (outside tap, back, swipe, escape, `autoClose`, `hide(id)`, `hide()`).
- **`modalId` on `DateInput`**, replacing the id of the picker modal in show and hide.
- When the stack empties after a `slide-fade` root sheet, the native modal closes without its own
  fade.

### Needs a device check

- The empty-stack close without the native fade (iOS and Android).
- `height: 'auto'` layout, and the keyboard cap with `sticksToKeyboard` (on Android the sheet
  shrinks once the keyboard is fully up).

### Documentation

- `Modal`, `AlertDialog` and `DateInput` pages: updating an open modal, `onDismissed`, auto height,
  `translate`, `buttons: null`, `onDismiss` and `modalId`, in English and Turkish.
- Example app: scenarios for `updateModal` dismissibility, `onDismissed`, `height: 'auto'` with an
  input, and `AlertDialog` `translate: false` and `onDismiss`.

## 0.15.0

**A sheet animation where the card slides and the scrim fades.** `Modal` and `AlertDialog`
sheets can now open the way platform sheets do: the card slides up from the bottom edge while
the dimmed backdrop fades in, and the reverse on close. The option is opt-in; nothing changes
for a modal or dialog that does not pass it.

### Added

- **`sheetAnimation: 'slide-fade'` on `Modal`.** Scrim opacity 0 → 1 and the card slides up
  together (250 ms); every close plays the reverse, including `Modal.hideModal(id)`. A
  `slideToClose` drag fades the scrim with the card. With reduce motion on, the sheet only
  fades. Ignored for `fullScreen`; `animationType` is ignored while it is set. A closing sheet
  stays in `modals` until its exit ends (about 250 ms); `hasModalById` is already `false` then,
  and `onClose` runs as the close starts.
- **`sheetAnimation: 'slide-fade'` on `AlertDialog` sheets** (`presentation: 'sheet'`; ignored
  for `'dialog'`). The same animation; a button press still resolves at the press, and every
  other close resolves its closed value after the exit.
- **`SheetAnimation` type** exported from the package root.

### Documentation

- `Modal` and `AlertDialog` pages: a "Sheet animation" section, in English and Turkish.
- Example app: `slide-fade` cases in the Modal and AlertDialog scenario screens.

## 0.14.0

**New components, and a pass over how existing ones behave.** `Badge` (with configurable theme
tones), `Avatar`, `Chip` / `ChipGroup`, `ToggleRow` and an OTP `Input` are new. `EmptyState`,
`CommonItem`, `AlertDialog`, `TabWidget`, `Alert`, `Toggle`, `ToggleInput` and `Modal` gain
props. Several existing behaviours changed so that props now do what their types promised;
they are listed first, with the migration step.

### Breaking changes

- **`TabWidgetProps` no longer accepts a colour `variant`.** It now extends
  `Omit<CommonUiProps, 'variant'>`, because `variant` is now `'underline' | 'segmented'`.
  `TabWidget` never read the old colour `variant`, so nothing changes at runtime. Migration:
  remove a colour `variant` from `TabWidget`; the type check points at each one.
- **`react-native-tab-view` is now an optional peer dependency.** Without it, `TabWidget`
  renders a plain mode (no swipeable pages) and logs a one-time `__DEV__` warning; using
  `TabWidgetItem` without it throws. Migration: keep the package installed if you want
  swipeable pages. Metro needs `transformer.allowOptionalDependencies` (on in
  `@react-native/metro-config`); on Expo, set the flag or install the package.
- **`Toggle` behaves differently in three ways.**
  - A disabled `Toggle` is dimmed (opacity 0.4); it used to look like an enabled one.
  - A controlled `Toggle` (`isOn` set) no longer moves on press until the parent changes
    `isOn`. Migration: update `isOn` from `onToggleChange` (optimistically, and revert on
    failure).
  - An uncontrolled `Toggle` (no `isOn`) now flips back off; every press used to report
    `true`.
- **`ToggleInput` changes.**
  - The whole top row now toggles (`pressableRow` defaults to `true`); before, only a string
    label did. Migration: pass `pressableRow={false}` to keep the old press area.
  - An `InputLabelProps` object `label` now renders its `text`; it used to render nothing.
  - Row icons (`leftIcon` / `rightIcon`) default to `grey-800` instead of the white `Icon`
    default, which was invisible on the white row. An explicit `variant` or `color` still wins.
- **`Modal` sheets without a header now have rounded top corners** (24, or `sheetRadius`).
  The container's radius never reached its style before. `fullScreen` stays square.
  Migration: if you relied on square corners, set `sheetRadius={0}`.
- **Modal stack and `AlertDialog` changes.**
  - `AlertDialog.show()` returns a Promise instead of `void`. Code using
    `no-floating-promises`, and typed mocks of `AlertDialogContextModel`, may need updating.
  - `hideModal` / `hideAllModal` apply to the latest stack, so two id-less `hideModal()` calls
    in one tick close two modals, and an id-less hide in the same tick as a `showModal` removes
    the modal just shown. Migration: hide by id where the order matters.
  - Auto-issued modal ids are `max(stack ids) + 1` and restart at 1 when the stack empties;
    `ModalContext` has a new `reserveModalId()` member.
  - Array-form `AlertDialog` buttons used to be invisible and untappable; they now render
    full width, and a button without a `variant` uses `danger`.
- **`Alert` layout props now reach the root.** `marginTop`, `marginBottom`, `marginLeft`,
  `marginRight`, `marginVertical`, `marginHorizontal`, `flex` and `position` were accepted
  by the types but ignored. Migration: remove them from `Alert` where you did not want them
  applied.
- **`CommonItem` changes.**
  - A plain-string `title` / `subTitle` no longer draws the loading skeleton bar under the
    text; it shows only for an empty title or a `LabelProps` object without `text`.
  - Tapping a left or right icon now calls `onPress(value)` like a row tap; it passed
    nothing before.
  - Rows inside a fixed-height parent no longer collapse to empty.
  - Check selection boxes no longer collapse or clip: the right-hand box stays inside the row
    padding and the left-hand box no longer overlaps the title.
- **`EmptyState` changes.** React elements passed as `title` / `description` render as given
  instead of being wrapped in the default styled `Label`. `ResultScreen` passes them through
  without spacer elements, so title-only or description-only result screens are slightly
  shorter. `EmptyStateProps['size']` accepts `'inline'`, so `EmptyStateProps` is no longer
  assignable to `CommonUiProps` in generic code.

### Added

- **Badge and theme tones:** `Badge`, plus a `tones` section in `rott.config` and
  `RottProvider config`, and the exported `resolveTone`. 15 new palette keys (`-100`, `-700`,
  `-800`); no existing colour changed.
- **EmptyState:** `icon` (a key or a render function) in a tone-tinted circle, `tone`,
  `iconSize`, `action`, `secondaryAction` and an `inline` size.
- **Avatar:** photo, initials or placeholder icon in a tone-tinted circle; sizes `xs` to
  `xxl` or a number.
- **CommonItem:** `badge`, `badgePosition`, `trailingText` and `showChevron`, and a new
  `CommonItemGroup` (title, `inset` card, separators).
- **AlertDialog:** `show()` resolves with the result (`true` / `false`, or the button index
  for the array form), plus `buttonLayout`, `presentation: 'sheet'`, `dismissible`, `content`
  and `closeOnPress`.
- **Input:** `type="otp"` with `length`, `characters`, `onComplete`, `blurOnComplete`, error
  state, masked mode, sizing and colour props, and SMS autofill. New i18n keys
  `INPUT.OTP_LABEL` and `INPUT.OTP_PROGRESS`.
- **Chip and ChipGroup:** single or multiple selection, `outline` / `soft` / `solid`
  appearances, `count`, `onRemove`, `icon` / `leading`. New i18n key `CHIP.REMOVE`.
- **TabWidget:** `variant="segmented"` with `appearance`, `tone` and `fit`; `pager` to make
  the pager optional; controlled `index`; `animationDuration`.
- **Alert:** `title`, `action`, `onClose`, `autoDismissMs`, `appearance="soft"`, `tone`,
  `announce` and `closeAccessibilityLabel`. New i18n key `COMMON.CLOSE`. `variant` is now
  optional.
- **ToggleRow:** a full-width settings row with `description`, `locked`, `lockedLabel`,
  `pressableRow` and `bottomSeparator`. `Toggle` gains `size="sm"`, switch accessibility
  props and `hitSlop`; `ToggleInput` gains `description`, `locked`, `lockedLabel`,
  `pressableRow` and `accessibilityLabel`.
- **Modal:** `sheetRadius`, `showHandle` and `handleVariant` (`'strip'` or `'pill'`), with
  app-wide defaults in a new `rott.config` `modal` section.
- **Example app:** opens on a scenario menu; `yarn typecheck:examples` and a CI step
  typecheck it.

### Fixed

- `Modal`: simultaneous `hideModal` / `showModal` calls no longer overwrite each other. A
  dialog opened from another dialog's button now appears, and a dialog and a plain modal can
  no longer get the same id.
- `AlertDialog` with `dismissible` can close on an outside tap; the dialog used to cover
  Modal's own backdrop.
- `Toggle`: an interrupted animation no longer leaves a grey track with the thumb on the
  right.
- `ToggleInput`: a pressable right icon without an `accessibilityLabel` is no longer announced
  as "input-left-icon".
- `Alert`: the existing docs listed a wrong `variant` default, a `size` default that does not
  exist and icon names that do not exist.
- `EmptyState`: the title `testID` fallback read `description.testID`.
- `Avatar`: type-checks with a consumer `rott.config` theme.
- `Chip`: a chip disabled mid-press no longer stays dimmed; an unknown tone named like a theme
  colour renders as neutral; a reordered multi-select value no longer scrolls the row;
  `backgroundColor`, `borderColor` and `borderWidth` apply to the visible pill.

### Documentation

- New pages for Badge, Avatar, Chip, ToggleRow and the OTP input; the EmptyState page is
  rewritten (it documented props that never existed).
- A "Closing Modals" section on the Modal page, and a `modal` section in the `rott.config`
  guide.

## 0.13.0

**Layout props on a scrolling `Content` now reach its children.** With `scrollEnabled` or
`keyboardAvoidingView`, props such as `gap`, `alignItems*`, `justifyContent*`, `row` and
`flexWrap` were applied to an outer view whose only child is the scroll view. They now lay
out the children, the same way they do without scrolling.

### Breaking changes

- **Layout props now apply to a scrolling `Content`.** With `scrollEnabled` or
  `keyboardAvoidingView`, `gap`, `alignItems*`, `justifyContent*`, `row` and `flexWrap` used
  to land on the outer view, whose only child is the scroll view. They now go to the scroll
  view's content container, and the outer view stays a column. Visible effects:
  - `gap`, `justifyContent*`, `row` and `flexWrap` used to do nothing and now apply.
  - `alignItemsCenter` used to shrink the scroll view to its content width and centre it, so
    the children read as one left-aligned block. Now the scroll view is full width and each
    child is centred on its own.
  - `Footer` passes every prop to `Content`, so a scrolling `Footer` changes the same way.
  - Migration: if a screen passed these props without wanting them, remove them. For raw
    layout styles, use `contentContainerStyle`; it overrides the props. A layout key passed
    through `style` still stays on the outer view.

### Fixed

- `Content` in scroll mode lays out its children the same way as without scrolling
  ([#27](https://github.com/Tans-uk/rott-ui/issues/27)).

### Documentation

- The Content page has a "Layout in Scroll Mode" section.
- The "Horizontal Layout" example no longer scrolls.
- The basic-usage and Pull to Refresh examples now set `scrollEnabled`; without it they never
  scrolled or refreshed.
- The props table's `scrollEnabled` default is corrected to `false`.

## 0.12.0

**Borders that were never drawn, and Input label options.** Border props passed to `Item`
and the components built on the same styles were silently dropped; they now render, and
their colors accept theme color names. `Button` resolves theme color names in its border
and fill. `Input` labels can keep their case and set their own spacing.

### Breaking changes

- **Border props now render.** `borderWidth` and `borderColor` never reached the style of
  `Item` and the other components that take the common UI props, and `Item` also dropped
  `borderRadius` and the corner radius props. These borders now appear, including ones the
  library's own components asked for: the `CheckBoxInput` box, the radio rings in
  `CommonItem` and `DateInput`, the `border` prop of `Input`, and the corner radii in
  `ActionMenu`, `Alert`, `AlertDialog`, `Modal`, `Notification` and `Skeleton`. If a screen
  passed these props without wanting a border, remove them.

### Added

- `Input` label options, on an object `label`: `uppercase` (default `true`; `false` keeps the
  text and `description` as written), `gap` (default `0`, the space between the label and
  its field) and `marginTop` (default `16`, the space above the label). The defaults keep
  today's look.

### Fixed

- `Button` resolves theme color names in `borderColor` and `backgroundColor`. It passed
  them on unchanged, so a name such as `"surface"` reached React Native as an invalid
  color; literal colors still pass through.
- `borderColor` accepts theme color names wherever the common UI props are accepted, the
  same way `backgroundColor` does.

### Documentation

- The Button page lists `backgroundColor` and says both colors take theme color names;
  the Item page has a bordered example; the Colors page shows `borderColor` with a theme
  color; the Input page lists the label options.

## 0.11.0

**FlashList 2.x support.** `List` works with `@shopify/flash-list` 1.x (from 1.8.0) and
2.x, and both are type-checked and tested on every change. FlashList 2.x runs only on the
New Architecture, so apps on the old architecture stay on 1.x. The peer range is
unchanged (`>=1.8.0`).

### Breaking changes

- **`headerSeparator` and `footerSeparator` draw next to your own header and footer.**
  When you passed `ListHeaderComponent` together with `headerSeparator`, your header
  replaced the separator. Now both render, in the order header, separator, items,
  separator, footer; the same goes for `ListFooterComponent` and `footerSeparator`. Your
  header keeps its state across renders. To keep only your header, drop
  `headerSeparator`.

### Added

- Support for FlashList 2.x in `List`, next to 1.x.
- `skeletonCount` on `List` sets how many skeleton rows render while `isLoading`. When
  unset, the count still falls back to `estimatedItemSize`, then to 1, so existing
  screens render the same. Set it wherever you pass `estimatedItemSize`. A loading list
  always renders at least one row, so a count of 0 no longer shows the empty state.

### Fixed

- `estimatedItemSize` on `List` type-checks with FlashList 2.x. It failed with TS2322
  because FlashList 2.x removed it from its props. FlashList 1.x uses it for layout;
  2.x measures items itself and ignores it.

### Documentation

- The List page no longer marks `estimatedItemSize` as required, and describes
  `itemsToShow` as the list height it sets rather than a skeleton count. Its loading
  examples rendered one skeleton row per pixel of `estimatedItemSize`; they now use
  `skeletonCount`. New sections cover header and footer separators and FlashList 1.x
  and 2.x.

### Tooling

- Development uses FlashList 2.3.3; 1.8.3 stays installed as `@shopify/flash-list-v1`.
  `yarn typecheck` checks both versions, and `yarn test:flashlist-v1` runs the suites
  that render a list against 1.x with their own snapshots, also in CI.

## 0.10.0

**Correctness fixes.** Crashes, money bugs and several silent failures found in a
review of 0.9.0. Every fix comes with a regression test, and the test setup no longer
mocks `React.useContext`, which had been hiding the crashes. Some fixes change behavior
an app may rely on, so this is a minor release.

### Breaking changes

- **Notifications no longer block the app.** While a toast was visible, every touch in
  the app was ignored. The app now stays interactive by default. To keep the old
  behavior, pass `blockTouchesWhileNotificationVisible` to `RottProvider`. In the default
  mode a toast now responds to touch: tapping it closes it and runs its `onPress`, and
  swiping it sideways dismisses it. Before, it could not be touched.
- **A loading `Button` ignores presses.** Pressing a button while `isLoading` no longer
  calls `onPress`, so a slow request cannot be submitted twice. It looks the same. If a
  loading button doubled as a cancel control, render a separate control for that.
- **`EmailInput` follows its `value` prop.** When you pass `value`, the field shows it,
  so form resets work. A `value` without `onChangeText` now makes the field read-only,
  as with any controlled React input. An app that passed `value` only as an initial
  value, while `onChangeText` updated other state, now gets a field that does not accept
  typing. Feed the typed text back through `value`, or leave `value` unset. Setting
  `value` back to `undefined` clears the field.
- **A missing `rott.config` keeps the default assets.** When `rott.config` cannot be
  resolved at runtime, the built-in icons and images are used instead of disappearing.
  An explicitly empty config still means consumer-scanned assets only.
- **`AmountInput` now shows its currency icon.** In 0.9.0 the icon was looked up under
  the upper-case currency code (`'TL'`), which matches no built-in icon, so no glyph was
  drawn. It is now looked up under the built-in keys `tl`, `usd` and `euro`, so an
  `AmountInput` shows its glyph: `TL` by default, or `USD` or `EUR` through
  `currencyType`. An icon your app registered under the currency code itself (`TL`)
  still takes precedence. An app whose `rott.config` leaves out the built-in icons and
  registers no such icon shows no glyph. To hide the glyph, pass `currencyType={null}`.
- **`AmountInput` reports nothing when it mounts without a value.** It reported `"0.00"`
  through `onChangeText` before the user typed anything. If your form relied on that
  report, set its initial amount yourself.
- **`Header` calls `goBackFunction` on back press.** Before, `goBackFunction` was
  ignored and the theme's `goBack` always ran. Now, when `goBackFunction` is passed, it
  runs instead of the theme's `goBack`. To keep the theme navigation, drop the prop, or
  navigate from the function.
- **`formatMessage` no longer re-renders its caller when the language changes.** It
  reads the active language when it is called. The library's own components still follow
  a runtime language change, but text you render with `formatMessage` in your components
  keeps the old language until that component re-renders for another reason. Components
  that must follow a runtime language change should use `useTranslator`.

### Added

- **`Footer` is exported from the package root.** It is a container for a screen's
  bottom actions that renders a `Content`, so it takes every `Content` prop. Its
  defaults, all overridable, are `minHeight` 128, `paddingTop` 24, `gap` 16 and
  `useBottomInset` on, which reserves the device's bottom safe-area inset. It has no
  background of its own. See the [Footer](./components/footer.md) page.

### Fixed

- The CVC info button and every `modal-*` mode of `DateInput` crashed with "Invalid hook
  call". `formatMessage` is no longer a hook and works anywhere.
- `AmountInput` multiplied its value by 100 when it mounted with a value it had emitted
  (`"1234.50"` became `"123450.00"`). It now reads a dot decimal with any number of
  decimals (`"1234.5000"` is 1234.50; decimals beyond the second are cut), the Turkish
  format (`"1.234,50"`), comma-grouped thousands (`"1,234.50"`) and values with
  surrounding spaces. A value it cannot read leaves the field empty instead of becoming
  another amount.
- Clearing an `AmountInput` reports `"0.00"` through the current `onChangeText`; it used
  the handler from the first render.
- Two `DateInput`s on one screen no longer overwrite each other's date.
- A `DateInput` whose `value` changes after it mounts confirms the new value; confirming
  without scrolling committed the date it had at mount.
- A date-only `DateInput` value such as `"2026-01-10"` is that calendar day in every time
  zone. Behind UTC it became the previous day, and the input reported that day on mount.
- A disabled `DateInput` with `viewType="button"` no longer opens the picker.
- An `EmailInput` whose `value` goes back to `undefined` clears; it showed stale text.
- `Notification.hideAll()` hides the toasts; it did nothing before.
- `Notification` calls work from a component's first-mount effect; they threw a
  `TypeError`. With `blockTouchesWhileNotificationVisible`, blocking follows the toasts
  on screen, so a toast that never appears or closes twice no longer leaves the app
  blocked or releases it while another toast is visible.
- The `onPress` passed to `Notification.success`, `warning`, `danger` and `info`, or to
  `Notification.show` with one of those variants, runs when the toast is tapped.
- `Button` applies its `fontFamily` prop.
- `Image` renders local `require()` sources and source arrays. It keeps the `cache` policy
  a remote source sets, and no longer adds `cache: 'reload'` to `file://` or `data:` uris.
- `List` no longer throws a `RangeError` when `isLoading` is set with a fractional
  `estimatedItemSize`.
- `TabWidget` keeps tab content mounted across re-renders.
- Colors added through `RottProvider config` resolve as variants. Changing or removing
  `config` no longer leaves the previous config's values in effect.
- The library's `Array` and `String` helpers are no longer enumerable, so `for...in` over
  your arrays and strings stops listing them.

### Documentation

- The Notification page documented `Notification.error` and `Notification.custom`, which
  do not exist; it now lists the real methods. The Notification README that ships in the
  package listed `error` and `custom` too and is corrected.
- The Container page listed `showStatusBar` as defaulting to `true`; the status bar is
  hidden unless you set it.
- The Internationalization guide showed `const { t } = useTranslator()`; the hook returns
  `translator`.
- The Button, Amount input, Email input, Image, Header, Configuration, Installation,
  Notification and rott.config pages describe the behavior above.

### Tooling

- The `publish` script is now `release:npm`. npm runs a package's `publish` script after
  every `npm publish`, even `--dry-run`, so the old name started a second, nested
  publish.

## 0.9.0

**Button prop contract.** Two props that the public surface declared but the
renderer ignored, and one size token that was not the size it claimed to be.
Both defects were silent: the code type-checked, rendered, and warned about
nothing while producing the wrong style.

### Breaking changes

**`size="full"` is now relative to its container, not a fixed width.**

It previously resolved to a fixed `342px`, scaled from a 390pt reference device,
with no parent width anywhere in the path — so it tracked the screen rather than
the container and overflowed any parent narrower than the reference content box.
It now resolves to `100%` of the parent.

On a full-width page the two are the same pixels, so page-level buttons are
unchanged. Only nested cases move — which were the broken ones.

```tsx
// Was: a fixed 342, spilling out of the card's padding.
// Now: fills the card's content box.
<Item paddingHorizontal={24}>
  <Button size="full">Continue</Button>
</Item>
```

If a call site deliberately relied on `full` being a fixed width, pass it
explicitly:

```tsx
<Button size="full" width={342}>Continue</Button>
```

**`xl` and `xxl` are distinct sizes.**

They previously shared a branch with `full` and the default, making all four
indistinguishable. They now resolve their widths from `sizeToPercentage`, the
same table every other component uses, and carry their own heights.

| Size | Width | Height |
|------|-------|--------|
| `xs` | 85.5 | 36 |
| `sm` | 114 | 40 |
| `md` | 171 | 48 |
| `lg` | 228 | 56 |
| `xl` | 85% of parent | 64 |
| `xxl` | 92.5% of parent | 72 |
| `full` | 100% of parent | 56 |

`xs` through `lg` remain fixed widths, expressed against a 390pt reference
device and scaled to the actual screen width.

:::note
Percentage widths need a parent with a resolved width. Inside a parent that
sizes to its content — a column with `alignItems: center` and no width, for
instance — a percentage resolves against that shrunken box. The old fixed width
was indifferent to this; the new one is not.
:::

**A button with no `size` prop is now full width.**

The default is `{height: 'lg'}`, which previously fell through to the same fixed
`342px`. It now resolves to `100%` of the parent, with an unchanged height of
`56`.

### Fixed

- **`borderWidth` and `borderColor` are honored on every variant.**
  ([#8](https://github.com/Tans-uk/rott-ui/issues/8))
  Both props were declared on the public surface but never read — the border was
  derived solely from the variant name, so a caller passing them got no warning
  and no effect. Explicit props now win, with the `*-outline` border kept as the
  fallback when neither is passed.

  This matters for controls whose fill is fixed by a brand guideline. The border
  is then the only thing separating the control from the page, and
  [WCAG 2.1 SC 1.4.11](https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast)
  asks for at least 3:1 contrast on that boundary. A white button on a
  near-white page previously shipped with no border at all.

  ```tsx
  <Button backgroundColor="#FFFFFF" color="#1F1F1F" borderWidth={1} borderColor="#747775">
    Sign in with Google
  </Button>
  ```

- **Non-outline variants no longer carry a hardcoded white border colour.**
  ([#8](https://github.com/Tans-uk/rott-ui/issues/8))
  `borderColor` defaulted to `'white'` on every non-outline variant. It was
  invisible only because `borderWidth` happened to be undefined, and it silently
  overwrote any colour a caller supplied. The default is now unset.

  If you were relying on that white edge by passing only `borderWidth`, pass
  `borderColor="white"` explicitly — an unset colour renders in React Native's
  default black.

- **`size="full"` no longer overflows padded parents.**
  ([#9](https://github.com/Tans-uk/rott-ui/issues/9))
  See the breaking-change note above.

### Documentation

- The Button page documents the border props, the full size table, and which
  widths are fixed versus parent-relative.
- Corrected: the props table gave the `size` default as `'md'`; it is
  `{height: 'lg'}`. `xxl` was missing from the documented sizes entirely.
- This release notes page.

### Still open

Both issues expose wider gaps that are **not** closed by this release:

- `commonUiStyleProperties` maps only the five `border*Radius` props. The
  remaining 14 border props declared on `CommonUiProps` — widths and colours —
  still have no path to a style on components other than Button.
- The fixed `342` reference-device width remains hardcoded in `Notification`,
  `ActionMenu`, `ActionMenuHeader`, and `ToggleInput`.

## Earlier releases

Releases up to and including `0.8.0` predate this page, and only `v0.6.0`,
`v0.5.2` and `v0.4.1` carry git tags — `0.7.0` and `0.8.0` were published to npm
without one, so there is no commit range to link for them. Every published
version is listed on
[npm](https://www.npmjs.com/package/@tansuk/rott-ui?activeTab=versions).

Summarised from the commits that carried each version bump:

- **`0.8.0`** — `leftIcon` / `rightIcon` slots across all input types
  (`amountInput`, `ibanInput`, `dateInput`, `selectInput`, `checkBoxInput`,
  `toggleInput`); optional-callback guards so `DateInput`, `SelectInput` and
  `ToggleInput` no longer throw when their handler is omitted.
- **`0.7.0`** — `rott.config` and `Icon` runtime-resolution fixes;
  `RottProvider` merges config into `themeConfig` deterministically per render.
- **`0.6.0` and earlier** — see the
  [tags](https://github.com/Tans-uk/rott-ui/tags).

Tagging resumes with this release.
