import { useEffect } from 'react';

import { Notification } from '@tansuk/rott-ui';

/** The toasts the component pages have shown and not yet hidden, by the ids the library gave. */
const shown = new Set<string>();

/**
 * Notes a toast a component page has shown, so that it goes when the page does. Wraps the
 * library's call: `pageToast(Notification.info(…))`. Returns the id the call returned.
 */
export function pageToast(id: string | undefined): string | undefined {
  if (id) {
    shown.add(id);
  }

  return id;
}

/**
 * Hides the toasts the page showed when the page goes: back to the components, or a remount after
 * a coat or language change. A screen pushed on top leaves the page mounted, so its toasts stay.
 * Only the page's own toasts are hidden: one a real screen showed (a product added to the cart,
 * say) is not the page's to take away.
 */
export function useHidePageToasts() {
  useEffect(
    () => () => {
      shown.forEach(id => Notification.hide(id));
      shown.clear();
    },
    [],
  );
}
