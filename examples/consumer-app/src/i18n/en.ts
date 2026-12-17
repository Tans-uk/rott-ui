/**
 * The English texts of Wallet, Shop, Account and the workflows. `Texts` is this object's shape:
 * plain strings, and functions for texts that carry values. Each screen adds its own texts when it
 * is built; the rest of the app is English and writes its texts in place.
 */
export const en = {
  /** Screen titles, shown until each screen is built. */
  screens: {
    Wallet: 'Wallet',
    Cards: 'Cards',
    SendMoney: 'Send money',
    Shop: 'Shop',
    Product: 'Product',
    Checkout: 'Checkout',
    SignIn: 'Sign in',
    Account: 'Account',
    Inbox: 'Inbox',
  },
};

export type Texts = typeof en;
