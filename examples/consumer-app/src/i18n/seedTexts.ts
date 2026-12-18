import { formatMoney, formatSigned } from '../data/money';
import type { Day, Transaction } from '../data/seed';
import type { Texts } from './en';

/** When something happened, in the current language. */
export function dayText(texts: Texts, day: Day): string {
  const words = texts.seed.day;
  switch (day.kind) {
    case 'now':
      return words.now;
    case 'today':
      return words.today(day.time);
    case 'yesterday':
      return words.yesterday;
    case 'date':
      return words.date(day.day, day.month);
  }
}

/** A transaction's title: the name as it is, or the words for it. */
export function transactionTitle(
  texts: Texts,
  transaction: Transaction,
): string {
  return 'name' in transaction.title
    ? transaction.title.name
    : texts.seed.transaction[transaction.title.text];
}

/** An amount as a screen reader should say it: "minus $23.40", "plus $40.00". */
export function spokenAmount(texts: Texts, cents: number): string {
  return `${cents < 0 ? texts.sign.minus : texts.sign.plus} ${formatMoney(
    Math.abs(cents),
  )}`;
}

/**
 * A transaction as one sentence: title, day, amount with its sign, "Pending" if it is, and the
 * note the person wrote, if there is one.
 */
export function spokenTransaction(
  texts: Texts,
  transaction: Transaction,
): string {
  return [
    transactionTitle(texts, transaction),
    dayText(texts, transaction.day),
    spokenAmount(texts, transaction.amount),
    transaction.pending ? texts.wallet.pending : null,
    transaction.note ? `${texts.send.note}, ${transaction.note}` : null,
  ]
    .filter(Boolean)
    .join(', ');
}

/** The amount as it is shown: "−$23.40", "+$40.00". */
export const shownAmount = (transaction: Transaction) =>
  formatSigned(transaction.amount);
