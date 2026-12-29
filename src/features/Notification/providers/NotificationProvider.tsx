import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type FC,
  type PropsWithChildren,
} from 'react'

import {AccessibilityInfo} from 'react-native'

import {NotificationContext, NotificationModel, notificationRef} from '..'
import {useScreenReaderEnabled} from '../../Alert/hooks/useScreenReaderEnabled'
import {Item} from '../../Item'
import {useNotification} from '../hooks'
import {ToastOutlet} from '../toasts/ToastOutlet'
import {createToastStore, type ToastStore} from '../toasts/toastStore'
import {ToastStoreContext} from '../toasts/ToastStoreContext'
import {toastText} from '../toasts/toastText'

interface InitializeNotificationRefProps {
  /** Told that the provider is mounted, and that it has gone. */
  onMountedChange: (mounted: boolean) => void
}

/** Rendered before the app, so that its effects run before those of the app. */
const InitializeNotificationRef: FC<InitializeNotificationRefProps> = ({onMountedChange}) => {
  const notificationHook = useNotification()
  notificationRef.current = notificationHook

  useEffect(() => {
    onMountedChange(true)

    return () => onMountedChange(false)
  }, [onMountedChange])

  return null
}

export interface NotificationProviderProps extends PropsWithChildren {
  /**
   * When true, the whole tree ignores touches while a notification is visible — the
   * behavior before 0.10.0. Off by default, so the app and the toast stay pressable.
   */
  blockTouchesWhileVisible?: boolean
}

export const NotificationProvider: FC<NotificationProviderProps> = ({
  children,
  blockTouchesWhileVisible = false,
}) => {
  // This provider's own toasts. The store is there before any effect runs, so calls from
  // first-mount effects work, and a remounted provider never reaches the toasts of an old one.
  const storeRef = useRef<ToastStore>(null)
  storeRef.current ??= createToastStore()
  const store = storeRef.current
  // Toasts on screen, open or closing.
  const notifications = useSyncExternalStore(store.subscribe, () => store.getToasts().length)

  // An app may keep `show` longer than the provider lives. Nothing would draw that toast.
  const goneRef = useRef(false)
  const onMountedChange = useCallback(
    (mounted: boolean) => {
      goneRef.current = !mounted
      if (mounted) return

      // A moment later: StrictMode undoes every effect only to run it again at once, and what the
      // app showed in its first effect has to stay.
      void Promise.resolve().then(() => {
        if (goneRef.current) store.clear()
      })
    },
    [store]
  )

  const show = useCallback(
    ({title, description, variant, onPress}: NotificationModel) => {
      if (goneRef.current) return ''

      const notification = {title, description, variant, onPress}
      // Here and not where a toast is drawn: that happens again in every window it moves to.
      AccessibilityInfo.announceForAccessibilityWithOptions(toastText(notification), {queue: true})

      return store.show(notification)
    },
    [store]
  )

  const {hide, hideAll} = store

  const success = useCallback(
    (title: string, description?: string, onPress?: () => void) =>
      show({title, description, variant: 'success', onPress}),
    [show]
  )
  const warning = useCallback(
    (title: string, description?: string, onPress?: () => void) =>
      show({title, description, variant: 'warning', onPress}),
    [show]
  )
  const danger = useCallback(
    (title: string, description?: string, onPress?: () => void) =>
      show({title, description, variant: 'danger', onPress}),
    [show]
  )
  const info = useCallback(
    (title: string, description?: string, onPress?: () => void) =>
      show({title, description, variant: 'info', onPress}),
    [show]
  )

  const contextValues = useMemo(
    () => ({
      notifications,
      show,
      hide,
      hideAll,
      success,
      warning,
      danger,
      info,
    }),
    [notifications, show, hide, hideAll, success, warning, danger, info]
  )

  const blockTouches = blockTouchesWhileVisible && notifications > 0
  useEffect(() => store.setTouchesBlocked(blockTouches), [store, blockTouches])

  // Only a toast that can be pressed waits for a screen reader user, so nothing else asks for one.
  const mayWait = useSyncExternalStore(store.subscribe, () =>
    store.getToasts().some(({open, notification}) => open && !!notification.onPress)
  )
  const screenReader = useScreenReaderEnabled(mayWait)
  useEffect(() => store.setScreenReader(screenReader), [store, screenReader])

  return (
    <NotificationContext.Provider value={contextValues}>
      <ToastStoreContext.Provider value={store}>
        <InitializeNotificationRef onMountedChange={onMountedChange} />
        {/* React Native makes no native view for one that only does layout, and on 0.81 its
            `box-only` is lost with it. Kept from the start and not with each toast, which would move
            the app's native views into this one and out again. */}
        <Item
          flex={1}
          collapsable={blockTouchesWhileVisible ? false : undefined}
          pointerEvents={blockTouches ? 'box-only' : 'box-none'}>
          {children}
          <ToastOutlet />
        </Item>
      </ToastStoreContext.Provider>
    </NotificationContext.Provider>
  )
}
