/**
 * The English texts of Wallet, Shop, Account and the workflows. `Texts` is this object's shape:
 * plain strings, and functions for texts that carry values. Each screen adds its own texts when it
 * is built; the rest of the app is English and writes its texts in place.
 */
export const en = {
  /** Screen titles, in the headers of Wallet, Shop, Account and the workflows. */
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
    frozenTitle: 'Your Everyday card is frozen',
    frozenSend:
      'Payments are declined while it is frozen. Unfreeze it in Cards to send this money.',
    frozenWallet:
      'Paying from the wallet is declined while it is frozen. Unfreeze it in Cards, or pay with another card.',
    toCards: 'Go to Cards',
    savedCards: 'Added cards',
    /** An added card, by the last four digits of its number. */
    savedCard: (last4: string) => `Card ending in ${last4}`,
    expiresOn: (expires: string) => `Expires ${expires}`,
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
    /** A contact saved as a favourite, as a screen reader names its star. */
    favouriteMark: 'Favourite',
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
  shop: {
    backToApps: 'Back to apps',
    search: 'Search gear',
    category: 'Category',
    everything: 'Everything',
    /** The cart button as a screen reader says it. */
    cart: (items: number) =>
      items === 0
        ? 'Cart, empty'
        : `Cart, ${items} ${items === 1 ? 'item' : 'items'}`,
    isNew: 'New',
    nothing: 'Nothing matches',
    nothingText: 'Try a shorter word or another category.',
    clear: 'Clear filters',
  },
  product: {
    back: 'Back to shop',
    favourite: 'Favourite',
    inStock: 'In stock',
    fewLeft: 'Only a few left',
    shipsTomorrow: 'Ships tomorrow',
    length: 'Length',
    size: 'Size',
    details: 'Details',
    care: 'Care',
    delivery: 'Delivery',
    deliveryText: (free: string) =>
      `Two to four days. Free over ${free}, returns within 30 days.`,
    quantityIs: (n: number) => `Quantity, ${n}`,
    less: 'One less',
    more: 'One more',
    add: (price: string) => `Add for ${price}`,
    added: 'Added to your cart',
    addedText: 'Press to open the cart.',
    /** Fewer were added than asked for: the line reached the most the cart takes. */
    addedSome: (count: number) => `Added ${count} to your cart`,
    limitText: (most: number) =>
      `${most} of one item is the most the cart takes. Press to open the cart.`,
    full: (most: number) => `Already ${most} in your cart`,
    fullText: (most: number) =>
      `${most} of one item is the most the cart takes.`,
  },
  checkout: {
    less: (name: string) => `One less ${name}`,
    more: (name: string) => `One more ${name}`,
    /** A line of the cart as a screen reader says it. */
    line: (
      name: string,
      option: string | null,
      price: string,
      quantity: number,
    ) =>
      [name, option, price, `quantity ${quantity}`].filter(Boolean).join(', '),
    subtotal: 'Subtotal',
    delivery: 'Delivery',
    free: 'Free',
    total: 'Total',
    toFree: (amount: string) => `Add ${amount} more for free delivery.`,
    empty: 'Your cart is empty',
    backToShop: 'Back to shop',
    continue: 'Continue',
    name: 'Full name',
    address: 'Address',
    addressPlaceholder: 'Street and number',
    time: 'Delivery time',
    note: 'Note for the courier',
    notePlaceholder: 'Gate code, floor',
    door: 'Leave it at the door',
    doorHint: 'No signature needed',
    close: 'Close',
    wallet: 'Wallet',
    available: (balance: string) => `${balance} available`,
    card: 'Another card',
    cardHint: 'Debit or credit card',
    pay: (total: string) => `Pay ${total}`,
    short: 'Not enough in your wallet',
    shortText: (balance: string, total: string) =>
      `You have ${balance} and the order is ${total}. Pay by card instead.`,
    emptied: 'Your cart is empty',
    emptiedText: 'Add something before you pay.',
    toCart: 'Back to the cart',
    missing: 'Delivery details missing',
    missingText: 'Add a name and an address.',
    toDelivery: 'Change the delivery',
    placed: 'Order placed',
    /** `slot` is from `seed.slotInSentence`. */
    arrives: (slot: string) =>
      `It arrives ${slot}. We will message you when it ships.`,
    apps: 'See example apps',
  },
  signIn: {
    numberTitle: 'What is your number?',
    numberText: 'We will text you a code. There is no password to remember.',
    phone: 'Phone number',
    phoneHint: 'Any ten digits work here. Nothing is sent.',
    /** Digits the number still needs. */
    phoneMissing: (count: number) =>
      count === 1 ? '1 more digit' : `${count} more digits`,
    terms: 'I agree to the terms',
    readTerms: 'Read the terms',
    termsTitle: 'Terms',
    termsText:
      'This is a demo app. The number, the code and your name stay on this phone and are gone ' +
      'when the app closes. No message is sent and nothing is charged.',
    close: 'Close',
    sendCode: 'Send the code',
    codeTitle: 'Nobody is looking',
    codeSent: (phone: string) => `Type the code we sent to ${phone}.`,
    continue: 'Continue',
    profileTitle: 'Nice to meet you',
    initialsHint: 'Your initials stand in until you add a photo.',
    name: 'Full name',
    namePlaceholder: 'First and last name',
    noName: 'Write your name with at least one letter.',
    born: 'Date of birth',
    bornPlaceholder: 'Choose a date',
    future: 'That date is still to come.',
    invalid: 'Choose the date again.',
    young: 'You need to be 18 or older to open an account.',
    news: 'Product news',
    newsHint: 'About one message a month',
    create: 'Create account',
  },
  account: {
    close: 'Close',
    verified: 'Verified',
    changePhoto: 'Change profile photo',
    photoTitle: 'Profile photo',
    takePhoto: 'Take a photo',
    choosePhoto: 'Choose from library',
    removePhoto: 'Remove photo',
    sampleAdded: 'Sample photo added',
    tookText: 'This demo opens no camera; a sample photo stands in.',
    choseText: 'This demo opens no photo library; a sample photo stands in.',
    removed: 'Photo removed',
    removedText: 'Your initials stand in again.',
    alerts: 'Alerts',
    payments: 'Payment alerts',
    paymentsHint: 'Every payment over $1',
    haptics: 'Haptics',
    signInAlerts: 'Sign-in alerts',
    required: 'Required',
    general: 'General',
    language: 'Language',
    /** Each language in its own words. */
    languageName: { en: 'English', tr: 'Türkçe' },
    cards: 'Cards',
    help: 'Help',
    helpSpoken: 'Help, opens the docs in your browser',
    helpFailed: 'The docs did not open',
    helpFailedText: (address: string) => `Open ${address} in a browser.`,
    signOut: 'Sign out',
    signOutTitle: 'Sign out?',
    signOutText: 'You will need a new code to get back in.',
    stay: 'Stay',
    nobody: 'Nobody is signed in',
    nobodyText: 'Sign in to see your account and its settings.',
    signIn: 'Sign in',
  },
  inbox: {
    back: 'Back',
    refresh: 'Refresh',
    filter: 'Messages to show',
    all: 'All',
    unread: 'Unread',
    isNew: 'New',
    markAll: 'Mark all as read',
    loading: 'Loading messages',
    caughtUp: 'You are all caught up',
    caughtUpText: 'New messages about payments and orders land here.',
    showAll: 'Show all messages',
    empty: 'No messages yet',
    backToList: 'Back to messages',
    from: (sender: string) => `From ${sender}`,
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
    category: { walk: 'Walk', meals: 'Meals', play: 'Play', rest: 'Rest' },
    option: {
      '1.2m': '1.2 m',
      '1.8m': '1.8 m',
      '2.4m': '2.4 m',
      small: 'Small',
      medium: 'Medium',
      large: 'Large',
    },
    /** The lead's `hero` is its name on the large tile of the Shop, with its line breaks. */
    product: {
      lead: {
        name: 'Leather lead',
        hero: 'Leather\nlead',
        details:
          'Vegetable-tanned leather with a solid brass clip. Softens with use.',
        care: 'Wipe with a damp cloth. Oil it twice a year.',
      },
      bowl: {
        name: 'Steel bowl',
        details:
          'Brushed steel on a rubber base that does not slide. Holds 1.2 litres.',
        care: 'Safe in the dishwasher.',
      },
      toy: {
        name: 'Rope toy',
        details:
          'Braided cotton rope with two rubber ends. Good for tug and fetch.',
        care: 'Wash it cold and let it dry in the air.',
      },
      bed: {
        name: 'Wool bed',
        details: 'A felted wool rim around a soft cushion that comes out.',
        care: 'Wash the cushion at 30 degrees.',
      },
      collar: {
        name: 'Waxed collar',
        details:
          'Waxed cotton that sheds rain, with a brass buckle and a ring for the tag.',
        care: 'Brush off dry mud. Wax it again each season.',
      },
      flask: {
        name: 'Travel flask',
        details: 'Half a litre of water, and a bowl that folds out of the lid.',
        care: 'Rinse it after each walk.',
      },
    },
    slot: {
      tomorrowMorning: 'Tomorrow, 9 to 12',
      tomorrowAfternoon: 'Tomorrow, 14 to 18',
      fridayMorning: 'Friday, 9 to 12',
      saturday: 'Saturday, 10 to 14',
    },
    /** The same times inside a sentence: "It arrives …". */
    slotInSentence: {
      tomorrowMorning: 'tomorrow, 9 to 12',
      tomorrowAfternoon: 'tomorrow, 14 to 18',
      fridayMorning: 'Friday, 9 to 12',
      saturday: 'Saturday, 10 to 14',
    },
    message: {
      moneyIn: {
        from: 'Jonas Okafor',
        title: 'Jonas sent you $40',
        body: 'For dinner on Saturday. Thanks again!',
      },
      shipped: {
        from: 'Leather lead',
        title: 'Your order has shipped',
        body: 'The leather lead arrives tomorrow between 9 and 12.',
      },
      billDue: {
        from: 'City Electric',
        title: 'Bill due on 24 December',
        body: 'City Electric, $62.10. Auto-pay is on.',
      },
      statement: {
        from: 'Wallet',
        title: 'Statement ready',
        body: 'November is ready to read.',
      },
      order: {
        from: 'Shop order',
        title: 'Order placed',
        body: (total: string, slot: string) =>
          `${total} in total. Delivery: ${slot}.`,
      },
    },
  },
};

export type Texts = typeof en;
