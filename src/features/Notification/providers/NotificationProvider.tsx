import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type FC,
  type PropsWithChildren,
} from 'react'

import {NotificationContext, NotificationModel, notificationRef} from '..'
import {Item} from '../../Item'
import {useNotification} from '../hooks'
import {ToastOutlet} from '../toasts/ToastOutlet'
import {createToastStore, type ToastStore} from '../toasts/toastStore'
import {ToastStoreContext} from '../toasts/ToastStoreContext'

const createStore = () => {
  const store = createToastStore()
  // Nothing here asks for the screen reader yet, and a toast with onPress would wait for the answer.
  store.setScreenReader(false)

  return store
}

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
  storeRef.current ??= createStore()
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
    ({title, description, variant, onPress}: NotificationModel) =>
      goneRef.current ? '' : store.show({title, description, variant, onPress}),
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

  return (
    <NotificationContext.Provider value={contextValues}>
      <ToastStoreContext.Provider value={store}>
        <InitializeNotificationRef onMountedChange={onMountedChange} />
        <Item flex={1} pointerEvents={blockTouches ? 'box-only' : 'box-none'}>
          {children}
          <ToastOutlet />
        </Item>
      </ToastStoreContext.Provider>
    </NotificationContext.Provider>
  )
}
