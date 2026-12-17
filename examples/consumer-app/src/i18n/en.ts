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
  /** The words a screen reader says for the sign of an amount. */
  sign: { minus: 'minus', plus: 'plus' },
  /** The Wallet's menu at the bottom of its screens. */
  walletMenu: {
    wallet: 'Wallet',
    cards: 'Cards',
    send: 'Send money',
    inbox: 'Inbox',
    account: 'Account',
  },
  wallet: {
    backToApps: 'Back to apps',
    inbox: 'Inbox',
    inboxUnread: (count: number) => `Inbox, ${count} unread`,
    totalBalance: 'Total balance',
    hideBalance: 'Hide balance',
    showBalance: 'Show balance',
    balanceHidden: 'Balance hidden',
    sendMoney: 'Send money',
    myCards: 'My cards',
    filter: { all: 'All', income: 'Income', spending: 'Spending' },
    pending: 'Pending',
  },
  cards: {
    back: 'Back',
    addCard: 'Add a card',
    cardName: 'Everyday',
    frozen: 'Frozen',
    /** The card as a screen reader says it. */
    cardLabel: (last4: string, holder: string, expires: string) =>
      `Everyday card ending in ${last4}, ${holder}, expires ${expires}`,
    settings: 'Card settings',
    freeze: 'Freeze card',
    freezeHint: 'Stops every payment until you turn it off',
    online: 'Online payments',
    contactless: 'Contactless',
    alerts: 'Payment alerts',
    required: 'Required',
    limit: 'Spending limit',
    perDay: (amount: string) => `${amount} a day`,
    copy: 'Copy card number',
    copied: 'Copied',
    freezeTitle: 'Freeze this card?',
    freezeText: 'Payments and withdrawals will be declined.',
    cancel: 'Cancel',
    freezeConfirm: 'Freeze',
    added: 'Card added',
    addedText: (last4: string) =>
      `The card ending in ${last4} is ready to use.`,
    sheet: {
      number: 'Card number',
      expires: 'Expires',
      cvc: 'CVC',
      add: 'Add card',
      close: 'Close',
    },
  },
  /** The words of the demo data: dates, titles, notes and messages. */
  seed: {
    day: {
      now: 'Just now',
      today: (time: string) => `Today, ${time}`,
      yesterday: 'Yesterday',
      /** `month` is 1 to 12. */
      date: (day: number, month: number) =>
        `${day} ${
          [
            'January',
            'February',
            'March',
            'April',
            'May',
            'June',
            'July',
            'August',
            'September',
            'October',
            'November',
            'December',
          ][month - 1]
        }`,
    },
    transaction: {
      transitPass: 'Transit pass',
      shopOrder: 'Shop order',
    },
    contactNote: {
      paidBack: 'Paid you back yesterday',
      sharedBill: 'Shared a bill last week',
      rent: 'Rent, every month',
      newContact: 'New contact',
    },
    slot: {
      tomorrowMorning: 'Tomorrow, 9 to 12',
      tomorrowAfternoon: 'Tomorrow, 14 to 18',
      fridayMorning: 'Friday, 9 to 12',
      saturday: 'Saturday, 10 to 14',
    },
    message: {
      moneyIn: {
        title: 'Jonas sent you $40',
        body: 'For dinner on Saturday. Thanks again!',
      },
      shipped: {
        title: 'Your order has shipped',
        body: 'The leather lead arrives tomorrow between 9 and 12.',
      },
      billDue: {
        title: 'Bill due on 24 December',
        body: 'City Electric, $62.10. Auto-pay is on.',
      },
      statement: {
        title: 'Statement ready',
        body: 'November is ready to read.',
      },
      order: {
        title: 'Order placed',
        body: (total: string, slot: string) =>
          `${total} in total. It arrives ${slot.toLowerCase()}.`,
      },
    },
  },
};

export type Texts = typeof en;
