import type { ProductId } from '../navigation/types';
import type { Cents } from './money';

/**
 * The demo data the app starts with, from the canvas. Names of people and shops and the amounts
 * stay as they are in both languages; everything a person reads as a sentence (dates, notes,
 * messages) is a key or a value here, and the words come from `src/i18n`.
 */

/** A theme tone: the colour of a person's or a shop's initials. */
export type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

/** When something happened, in words the current language writes. */
export type Day =
  | { kind: 'now' }
  | { kind: 'today'; time: string }
  | { kind: 'yesterday' }
  /** `month` is 1 to 12. */
  | { kind: 'date'; day: number; month: number };

/** Titles of transactions that are not a name. */
export type TransactionText = 'transitPass' | 'shopOrder';

export interface Transaction {
  id: string;
  /** A person or a shop, shown as it is; or a key for a title in words. */
  title: { name: string } | { text: TransactionText };
  tone: Tone;
  day: Day;
  /** Money in is positive, money out negative. */
  amount: Cents;
  pending?: boolean;
  /** What the person wrote when sending money. */
  note?: string;
}

export type ContactNote = 'paidBack' | 'sharedBill' | 'rent' | 'newContact';

export interface Contact {
  name: string;
  tone: Tone;
  note: ContactNote;
  favourite: boolean;
}

export interface CartLine {
  id: ProductId;
  /** The chosen length, for a product that has lengths. */
  length?: string;
  quantity: number;
}

export interface Product {
  id: ProductId;
  price: Cents;
  category: 'walk' | 'meals' | 'play' | 'rest';
  /** Lengths to choose from; the first is the default. */
  lengths?: string[];
}

/** The Everyday card. */
export interface CardState {
  frozen: boolean;
  online: boolean;
  contactless: boolean;
}

export type SlotId =
  | 'tomorrowMorning'
  | 'tomorrowAfternoon'
  | 'fridayMorning'
  | 'saturday';

export type MessageKind = 'moneyIn' | 'shipped' | 'billDue' | 'statement' | 'order';

export interface Message {
  id: string;
  kind: MessageKind;
  tone: Tone;
  unread: boolean;
  /** For an order: what it cost and when it comes. */
  total?: Cents;
  slot?: SlotId;
}

export interface User {
  signedIn: boolean;
  name: string;
  news: boolean;
}

export interface DemoState {
  balance: Cents;
  /** Newest first. */
  transactions: Transaction[];
  contacts: Contact[];
  cart: CartLine[];
  card: CardState;
  /** The last four digits of each card added, oldest first. */
  cards: string[];
  user: User;
  /** Newest first. */
  messages: Message[];
  alerts: { payments: boolean; haptics: boolean };
  /** The number in the id of the next transaction or message. */
  next: number;
}

export const products: Record<ProductId, Product> = {
  lead: {
    id: 'lead',
    price: 3800,
    category: 'walk',
    lengths: ['1.2 m', '1.8 m', '2.4 m'],
  },
  bowl: { id: 'bowl', price: 1800, category: 'meals' },
  toy: { id: 'toy', price: 1200, category: 'play' },
  bed: { id: 'bed', price: 8400, category: 'rest' },
  collar: { id: 'collar', price: 2900, category: 'walk' },
  flask: { id: 'flask', price: 2400, category: 'meals' },
};

export const slots: SlotId[] = [
  'tomorrowMorning',
  'tomorrowAfternoon',
  'fridayMorning',
  'saturday',
];

/** Delivery is free from this subtotal, otherwise it costs `DELIVERY`. */
export const FREE_DELIVERY_FROM: Cents = 5000;
export const DELIVERY: Cents = 500;

/** The Everyday card: a made-up number that is not a valid card number. */
export const everyday = {
  number: '0000 0000 0000 4821',
  last4: '4821',
  holder: 'Mara Lindqvist',
  expires: '08/29',
  /** A day. */
  limit: 50000 as Cents,
};

export const seed: DemoState = {
  balance: 421860,
  transactions: [
    {
      id: 't1',
      title: { name: 'Green Market' },
      tone: 'neutral',
      day: { kind: 'today', time: '09:14' },
      amount: -2340,
      pending: true,
    },
    {
      id: 't2',
      title: { name: 'Jonas Okafor' },
      tone: 'warning',
      day: { kind: 'yesterday' },
      amount: 4000,
    },
    {
      id: 't3',
      title: { name: 'City Electric' },
      tone: 'primary',
      day: { kind: 'date', day: 12, month: 12 },
      amount: -6210,
    },
    {
      id: 't4',
      title: { name: 'Northside Studio' },
      tone: 'success',
      day: { kind: 'date', day: 10, month: 12 },
      amount: 185000,
    },
    {
      id: 't5',
      title: { text: 'transitPass' },
      tone: 'info',
      day: { kind: 'date', day: 9, month: 12 },
      amount: -4500,
    },
    {
      id: 't6',
      title: { name: 'Selin Ilgaz' },
      tone: 'success',
      day: { kind: 'date', day: 7, month: 12 },
      amount: 1850,
    },
  ],
  contacts: [
    { name: 'Jonas Okafor', tone: 'warning', note: 'paidBack', favourite: false },
    { name: 'Selin Ilgaz', tone: 'success', note: 'sharedBill', favourite: false },
    { name: 'Priya Bose', tone: 'info', note: 'rent', favourite: false },
    { name: 'Tomas Keller', tone: 'neutral', note: 'newContact', favourite: false },
  ],
  cart: [
    { id: 'lead', length: '1.2 m', quantity: 1 },
    { id: 'bowl', quantity: 1 },
  ],
  card: { frozen: false, online: true, contactless: true },
  cards: [],
  user: { signedIn: true, name: 'Mara Lindqvist', news: false },
  messages: [
    { id: 'jonas', kind: 'moneyIn', tone: 'warning', unread: true },
    { id: 'shipped', kind: 'shipped', tone: 'primary', unread: true },
    { id: 'bill', kind: 'billDue', tone: 'info', unread: false },
    { id: 'statement', kind: 'statement', tone: 'success', unread: false },
  ],
  alerts: { payments: true, haptics: false },
  next: 1,
};
