---
sidebar_position: 7
title: iPhone Duo
description: "What Rott UI does with bars, modals and two-pane screens on iPhone Duo, and what your React Native app has to do to support it."
---

# iPhone Duo

iPhone Duo has a small outer screen for when it is closed and a large inner screen for when it is
open. The system reserves a strip at one side of the window for its own controls. A fold runs across
the middle of the inner screen.

iPhone Duo support was checked on the simulator only, not on a real device, and not every case. See
[What was checked](#what-was-checked).

## What your app must do {#what-your-app-must-do}

- Build with Xcode 27.1 or later (the iOS 27.1 SDK). An app built with an older Xcode is meant to
  keep its earlier behaviour; a build with Xcode 26 has not been checked.
- Reinstall pods and rebuild. Rott UI contains native code, and a JavaScript update alone does not
  bring it. It supports the New Architecture only. The Duo support is iOS code; Android has native
  code too, for the phone field's contacts button and for the navigation bar that
  [SystemBars](./system-bars.md) colours, so rebuild there as well.

```bash
cd ios && pod install
```

When an app moves to Xcode 27, it has to do two more things itself, with or without Rott UI. Both
were measured with Xcode 27.3 and React Native 0.80.

### Adopt the UIScene life cycle {#adopt-the-uiscene-life-cycle}

UIKit stops an app at launch when it is built with the iOS 27 SDK and does not adopt the scene life
cycle. Add the scene manifest to `Info.plist`:

```xml
<key>UIApplicationSceneManifest</key>
<dict>
  <key>UIApplicationSupportsMultipleScenes</key>
  <false/>
  <key>UISceneConfigurations</key>
  <dict>
    <key>UIWindowSceneSessionRoleApplication</key>
    <array>
      <dict>
        <key>UISceneConfigurationName</key>
        <string>Default Configuration</string>
        <key>UISceneDelegateClassName</key>
        <string>$(PRODUCT_MODULE_NAME).SceneDelegate</string>
      </dict>
    </array>
  </dict>
</dict>
```

Then create the window in a `SceneDelegate`. The `AppDelegate` still creates the React Native
factory, but no longer creates the window or starts React Native. This is the code of the example
app, in `AppDelegate.swift`; put your own module name in place of `YourApp`:

```swift
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?

  func scene(
    _ scene: UIScene,
    willConnectTo session: UISceneSession,
    options connectionOptions: UIScene.ConnectionOptions
  ) {
    guard let windowScene = scene as? UIWindowScene,
      let app = UIApplication.shared.delegate as? AppDelegate,
      let factory = app.reactNativeFactory
    else { return }

    let window = UIWindow(windowScene: windowScene)
    self.window = window
    // Some libraries still look for the window on the app delegate.
    app.window = window

    factory.startReactNative(
      withModuleName: "YourApp",
      in: window,
      launchOptions: nil
    )
  }
}
```

Links change too. With scenes, UIKit delivers links opened while the app runs to the scene delegate
(`scene(_:openURLContexts:)` and `scene(_:continue:)`), not to the app delegate's
`application(_:open:options:)` and `application(_:continue:restorationHandler:)`. An app that
forwards links to React Native's `RCTLinkingManager` from the app delegate must forward them from the
scene delegate too. The link the app was cold-started with arrives in the scene's `connectionOptions`;
the code above does not pass it on. None of this was tried in this work, and the example app has no
links.

### Raise old pod deployment targets {#raise-old-pod-deployment-targets}

Xcode 27 refuses to build a target whose deployment target is below iOS 15, and some pods still
declare one. Raise them in the `post_install` block of your `Podfile`, after
`react_native_post_install`:

```ruby
installer.pods_project.targets.each do |target|
  target.build_configurations.each do |config|
    if config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'].to_f < min_ios_version_supported.to_f
      config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = min_ios_version_supported
    end
  end
end
```

With React Native 0.80 and 0.81 (tried on 0.80 and 0.81.6) you also need a workaround to build with
Xcode 27, and the example app needs it: the `fmt` pod that comes with them (11.0.2) does not compile
with the newer compiler. The same is
[reported for Xcode 26.4](https://github.com/facebook/react-native/issues/55601), which was not checked
here. Build that one pod as C++17, in the same `post_install` block:

```ruby
installer.pods_project.targets.each do |target|
  if target.name == 'fmt'
    target.build_configurations.each do |config|
      config.build_settings['CLANG_CXX_LANGUAGE_STANDARD'] = 'c++17'
    end
  end
end
```

## What changes by itself {#what-changes-by-itself}

These need no code changes. Nothing is meant to change on other iPhones, on iPads or on Android.

- **Sizes.** Controls keep the size they have on an ordinary iPhone, closed and open. The sizes you
  give components stay right when the phone folds.
- **The strip.** The [Container](../components/container.md#iphone-duo) keeps it free.
- **The side bar.** When the phone is closed, or open and held sideways, the buttons of a
  [Header](../components/header.md#iphone-duo) and the items of a
  [BottomMenu](../components/bottom-menu.md#iphone-duo) move into a vertical bar in the strip. Held
  upright while open, they are horizontal again. In Split View the app has the bar too.
- **Overlays.** When the phone is open, sheets, dialogs, action menus and toasts use one half of the
  screen: the half next to the side bar when held sideways, the lower half when upright. Closed, they
  use the width beside the strip. In Split View they use the app's window beside the side bar, and
  keep clear of the fold while the phone is half open. They do not sit under the strip. The scrim
  covers the whole screen.
- **Toasts above a sheet.** A toast shown while a sheet, dialog, action menu or full-screen modal is
  open appears above it, in the same place. In a `pageSheet` or `formSheet` card it stands at the top
  of the card, across its width, clear of the strip; on the open phone it lies across the fold there,
  as the card's own content does.
- **The keyboard.** A sheet follows the keyboard unless you pass `sticksToKeyboard: false`; see
  [Sheet heights](#sheet-heights).
- **Folding.** An open sheet stays open and keeps the text typed in it.
- **Orientation.** On a Duo, a library overlay opened while the app is held in landscape no longer turns it to
  portrait. Your `Info.plist` still limits the orientations.

A [`fullScreen` modal](../components/modal.md#full-screen-on-iphone-duo) fills the window with its
background, and keeps its header and its content clear of the status area and of the strip.

Your own layout code is yours to check. A value read once with `Dimensions.get` keeps the size of the
window the app started with; use `useWindowDimensions`. After the phone opens,
`Dimensions.get('screen')` still reports the outer screen.

Inside a `Container` on a Duo, `useSafeArea()` still returns the strip's inset although the `Container`
already keeps the strip free, so do not pad by it again there; inside the library's `fullScreen` modal
the top and side values are 0.

## Which bars move {#which-bars-move}

- Only the outermost `Container` of a screen has the side bar and keeps the strip free.
- A `Container` inside another one does neither, and bars inside it stay horizontal. So an app with a
  root `Container` around its navigator keeps horizontal bars.
- A `Header` or `BottomMenu` outside a `Container`, for example a navigator's own tab bar, stays where
  it is.
- Such a bar, a `BottomMenu` or a tab bar of your own, spans the whole window, the strip included.
  When the phone is closed and held sideways, the camera can be at the bottom of the strip, at the end
  of that bar: keep the last item clear of it, or put the screen's bars in a `Container`.
- Bars inside a [Content](../components/content.md) stay where they are. This includes bars in the
  `children` of a `Header`, in a `Footer` and in a `ButtonGroup`.
- Bars inside the library's [Modal](../components/modal.md) stay horizontal.
- A `Header` or `BottomMenu` in React Native's own `Modal`, or in a portal, inside a `Container`
  still belongs to that `Container`: its buttons or items go to the bar behind the modal. Set
  `sideBar='off'` on it. It then stays horizontal where it is, and such a `Header` lends its back
  button to no [TwoPane](../components/two-pane.md#back).
- React Native's own `Modal` covers the whole window, the strip included, and the system takes the
  touches under its status items. So pad the modal's content by the insets, read in the screen
  outside the modal: without the padding a button at the end of that `Header` lies under the status
  items and cannot be pressed.

```tsx
import { Modal, View } from 'react-native';

import { Header, useSafeArea } from '@tansuk/rott-ui';

// In the screen, outside the modal.
const insets = useSafeArea();

<Modal visible={isOpen} onRequestClose={close}>
  <View
    style={{
      flex: 1,
      paddingTop: insets.top,
      paddingLeft: insets.left,
      paddingRight: insets.right,
    }}
  >
    <Header
      title="Photo"
      sideBar="off"
      rightIcon={{ name: 'remove-big', onPress: close, accessibilityLabel: 'Close' }}
    />
  </View>
</Modal>
```

## Turn the side bar off {#turn-the-side-bar-off}

Set [`layout.sideBar`](../theming/rott-config.md#layout) to `'off'` in `rott.config`, or in the
`config` of `RottProvider`. The library's bars stay horizontal, and it also turns the system's own
vertical bar off: the status items go to the top of the window and no strip is kept at the side. Your
app writes no native code.

```typescript title="rott.config.ts"
import { defineRottConfig } from '@tansuk/rott-ui';

export const config = defineRottConfig({
  layout: {
    sideBar: 'off',
  },
});
```

- It applies to the whole app, also to screens that do not use the library.
- The choice is remembered on the device and applied when the app starts, so only the first launch
  after the setting changes shows the status area move.
- An app whose native code was not rebuilt keeps the earlier behaviour: the bars are horizontal and
  the strip is kept free.
- A view controller of your app that overrides `preferredVerticalBarBehavior` itself keeps its own
  answer.
- Without a strip, overlays on an open phone held sideways use the right half.

To keep only one `Header` or `BottomMenu` out of the side bar, set its `sideBar` prop to `'off'`.

## Sheet heights {#sheet-heights}

On a Duo, a numeric `height` of a sheet is a percentage of the area the sheet is laid out in: one
half of the open screen, or the window beside the strip. It is not a percentage of a full phone
screen, so the same number gives a lower sheet. For example, `height: 40` in the closed landscape
window, which is 466 points high, is about 186 points.

On a Duo a sheet that is not `fullScreen` follows the keyboard, also without `sticksToKeyboard`,
because the keyboard takes the half of the screen the sheet is in. Pass `sticksToKeyboard: false` to
keep it where it is. On other devices `sticksToKeyboard` stays off unless you pass it.

A numeric sheet does not scroll. When it follows the keyboard, it also gets lower while the keyboard
is up, if there is not room for both. Use `height: 'auto'` for forms:

```tsx
import { Content, Input, Modal } from '@tansuk/rott-ui';

Modal.showModal({
  id: 1,
  height: 'auto',
  sticksToKeyboard: true,
  header: { title: 'Change the address' },
  closeButton: true,
  children: (
    <Content paddingHorizontal={24}>
      <Input name="address" type="default" placeholder="Address" />
    </Content>
  ),
});
```

The library's own sheets that are as high as their content (select, date and action menu) keep their
phone sizes where they fit. When the phone is upright, a sheet that follows the keyboard may rise
above the fold.

## Two related parts: TwoPane {#twopane}

Content that is not in a [TwoPane](../components/two-pane.md) simply runs across the fold. Use a
`TwoPane` for two related parts, such as a list and its detail, and to keep forms and key actions
next to what they belong to.

While the phone is upright the two parts are stacked. When the keyboard leaves too little of the
lower one, only the part being typed in shows, above the keyboard. See
[Stacked parts and the keyboard](../components/two-pane.md#stacked-keyboard).

The example app has a screen that shows the bars, a `TwoPane` and every overlay together: "iPhone
Duo" in its "Library checks" list
(`examples/consumer-app/src/features/checks/duo-scenarios/components/DuoScenariosScreen.tsx`).

## Values that arrive a moment late {#values-that-arrive-late}

After a fold or a turn, the size of the window is known at once. The side of the strip and the place
of the fold arrive 100 to 600 ms later. In that time no bar is drawn where nothing is reserved, and
the first button of the side bar can sit at the distance from the top that the previous posture had.

## Screens that cover the page {#screens-that-cover-the-page}

The library learns the window's insets from the safe-area provider of the page. While something other
than the library's own `Modal` covers the page completely, the page is out of the window, and that
provider is not told of a fold or a turn:

- a native-stack route presented as `fullScreenModal`;
- React Native's own `Modal` without `transparent`.

The provider still reads its insets again when the keyboard shows, hides or changes its frame, and the
library takes what it reports, although a page outside the window has no meaningful insets. So a
`Container` or an overlay on such a screen may have old or wrong insets until the screen closes. The
library's own `fullScreen` modal does not have this limit.

This is read from the code and from how UIKit presents full-screen modals; it was not seen on the
simulator.

## Known limits {#known-limits}

While an app uses the inner camera of an open Duo, the system reserves a small area inside the safe
area (58 x 37 points). The library does not move its content away from it. It cannot be tried on the
simulator.

## What was checked {#what-was-checked}

On the iPhone Duo simulator (iOS 27.3, Xcode 27.3), with a Release build of the example app, on its
"iPhone Duo" check screen and its other screens:

- Postures: closed upright, and closed sideways in both directions; open sideways; open upright; half
  open, sideways and upright; Split View with the app on the left and on the right.
- The side bar with "More", an item chosen there included.
- `layout: { sideBar: 'off' }`, set in `RottProvider` and in `rott.config`: the first and the second
  launch, a sheet and a full-screen modal while it is off, the phone open and sideways, Split View
  with the app on the left, and back to `'auto'`.
- A `Header` with `sideBar='off'` in React Native's own `Modal`, while closed.
- A scrolling `Content` on screens without bars in Split View with the app on the left: at the
  window's full width.
- `TwoPane`: its Back in the bar and in the `Header`, its state kept across folds, and the keyboard
  while the parts are stacked, half open and flat.
- A sheet, a dialog, an action menu and a select sheet while open and sideways, and in Split
  View with the app on the right; a sheet and a dialog with the app on the left.
- A sheet with the keyboard while the phone is upright, half open and flat, and in Split View with
  the app on the right.
- A sheet staying open with its text across a fold and a turn.
- A full-screen modal while closed, open sideways, open upright and in Split View on the right.
- Toasts: in the page while closed, open, turned and while the phone opens; above a sheet closed and
  open; in a `pageSheet` and a `formSheet`; and one up in a sheet while the phone closes.
- A `TabWidget` with a pager while closed, and inside a part of a `TwoPane` while closed and while
  open and sideways.

On other devices the same screens run as ordinary screens: iPhone simulators on iOS 27.3, iOS 26.0
and iOS 18.6, an iPad simulator (iPadOS 27.3) with the iPhone-only example app, and an Android
emulator (API 35). The simulators ran the build made with Xcode 27.3.

Not checked:

- a real iPhone Duo;
- a build with Xcode 26;
- an app that also targets iPad;
- VoiceOver: only the accessibility tree was read, where the side bar's buttons have roles and
  labels; the reading order was not heard;
- the inner camera while it is active;
- the `sideBar` prop of a `BottomMenu` on a device (tests only);
- `layout.sideBar: 'off'` in Split View with the app on the right;
- toasts above a sheet while the phone is turned.
