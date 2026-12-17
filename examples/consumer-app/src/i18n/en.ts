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
