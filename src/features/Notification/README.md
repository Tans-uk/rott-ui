# Notification

Toast notifications. `RottProvider` sets them up; call the static methods anywhere once it
has rendered. The library draws the toasts itself, in the app's own window; no package is needed.

| Method    | Parameters                                                    | Description                                                                 |
| --------- | ------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `success` | `(title: string, description?: string, onPress?: () => void)` | Show a success toast                                                        |
| `warning` | `(title: string, description?: string, onPress?: () => void)` | Show a warning toast                                                        |
| `danger`  | `(title: string, description?: string, onPress?: () => void)` | Show an error toast                                                         |
| `info`    | `(title: string, description?: string, onPress?: () => void)` | Show an info toast                                                          |
| `show`    | `({title, description?, variant, onPress?})`                  | Show a toast; `variant` is one of the four kinds above, or a colour         |
| `hide`    | `(id: string)`                                                | Hide one toast; the methods above return its id                             |
| `hideAll` | `()`                                                          | Hide every visible toast                                                    |

#### Usage

```tsx
import {Notification} from '@tansuk/rott-ui'

Notification.success('Saved', 'Your changes were stored')
Notification.info('New message', 'Open your inbox', () => navigation.navigate('Inbox'))
```

#### How a toast behaves

- It closes after 3 seconds. The time stands still while a finger is on it.
- A tap runs `onPress` and closes it. A swipe up, to the left or to the right closes it too, without
  running `onPress`; one that ends too early, or a pull down, brings it back.
- At most three are open, the newest on top. A fourth closes the oldest.
- `show` takes any colour of your palette as `variant`: the same card in that colour, with the icon
  of `info`. A `variant` that is neither a kind nor a colour looks like `info`.
- With the system's reduced motion on, a toast fades in and out without sliding.

The app stays interactive while a toast is visible. To ignore touches until the last toast
closes, pass `blockTouchesWhileNotificationVisible` to `RottProvider`. See the Notification
page of the documentation for details.
