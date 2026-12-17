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
  /** A workflow's header. */
  steps: {
    back: 'Back',
    previous: 'Previous step',
    of: (step: number, count: number) => `Step ${step} of ${count}`,
    /** What a screen reader says for it. */
    ofSpoken: (step: number, count: number) => `Step ${step} of ${count}`,
  },
  /** A six-digit code with its timer, in every workflow that asks for one. */
  code: {
    label: 'Confirmation code',
    sent: 'We sent a six-digit code to your phone.',
    anyDigits: 'Any six digits work here.',
    newCodeIn: 'New code in',
    /** The time left, as a screen reader says it. */
    left: (minutes: number, seconds: number) =>
      `New code in ${minutes} min ${seconds} s`,
    noCode: 'No code yet?',
    resend: 'Send a new one',
  },
  send: {
    contacts: 'Contacts',
    iban: 'IBAN',
    recipient: 'Recipient',
    search: 'Search contacts',
    noMatch: 'No contact by that name',
    holder: 'Account holder',
    holderPlaceholder: 'Full name',
    ibanHint: 'Any 24 digits work here. Nothing leaves the app.',
    continue: 'Continue',
    to: 'To',
    amount: 'Amount',
    quick: 'Quick amounts',
    overTitle: 'More than your balance',
    overText: (balance: string) => `You have ${balance} available.`,
    notAmount: 'Write an amount like 40 or 40.50.',
    fine: 'Arrives in a few seconds. No fee.',
    note: 'Note',
    notePlaceholder: 'What is it for?',
    sending: 'You are sending',
    from: 'From',
    card: (name: string, last4: string) => `${name} ${last4}`,
    noNote: 'None',
    fee: 'Fee',
    free: 'Free',
    favourite: 'Save as a favourite',
    send: 'Send money',
    confirm: 'Confirm',
    sent: 'Payment sent',
    received: (who: string, amount: string) => `${who} received ${amount}.`,
    done: 'Done',
    again: 'Send another',
    noRecipient: 'No recipient yet',
    noRecipientText: 'Choose who gets the money.',
    chooseRecipient: 'Choose a recipient',
    noAmount: 'No amount yet',
    noAmountText: 'Write how much to send.',
    changeAmount: 'Change the amount',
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
          `${total} in total. Delivery: ${slot}.`,
      },
    },
  },
};

export type Texts = typeof en;
