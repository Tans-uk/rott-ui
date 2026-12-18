import { StackActions } from '@react-navigation/native';

import { navigationRef } from '../../navigation/ref';

/**
 * Opens Checkout at the cart from a toast. It works from the root, so the toast still works after
 * the product page that showed it has gone. A Checkout already on top stays as it is (its params
 * change as soon as it opens, so `useOpen` would push another); one further down is gone back to.
 */
export function openCart() {
  const state = navigationRef.isReady()
    ? navigationRef.getRootState()
    : undefined;
  if (!state) {
    return;
  }
  if (state.routes[state.index]?.name === 'Checkout') {
    return;
  }
  navigationRef.dispatch(
    state.routes.some(route => route.name === 'Checkout')
      ? StackActions.popTo('Checkout')
      : StackActions.push('Checkout'),
  );
}
