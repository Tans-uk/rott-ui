/** An amount in whole cents. Every amount in the app is one; only this file turns text into cents and back. */
export type Cents = number;

/** U+2212, the minus sign, which screen readers read as "minus". */
const MINUS = '−';

/**
 * What a person typed, in cents, or `null` when it is not an amount. A comma counts as the decimal
 * point, as Turkish writes it; digit groups are not accepted. Digits after the second decimal are
 * dropped, so "19.999" is 1999. The number is read as text, never as a float, so "0.1" is exactly 10.
 */
export function parseAmount(text: string): Cents | null {
  const match = /^(\d*)(?:[.,](\d*))?$/.exec(text.trim());
  if (!match) {
    return null;
  }

  const [, whole = '', fraction = ''] = match;
  if (whole === '' && fraction === '') {
    return null;
  }

  const cents = `${fraction}00`.slice(0, 2);

  return Number(whole || '0') * 100 + Number(cents);
}

/** "$4,218.60", the same in both languages; a negative amount gets a minus sign. */
export function formatMoney(cents: Cents): string {
  const size = Math.abs(Math.round(cents));
  const dollars = Math.floor(size / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const rest = String(size % 100).padStart(2, '0');

  return `${cents < 0 ? MINUS : ''}$${dollars}.${rest}`;
}

/** An amount that moves money: "+$40.00" in, "−$23.40" out. */
export function formatSigned(cents: Cents): string {
  return cents < 0 ? formatMoney(cents) : `+${formatMoney(cents)}`;
}

/** "$500" for whole dollars, "$4.50" otherwise: prices and limits. */
export function formatShort(cents: Cents): string {
  const text = formatMoney(cents);

  return cents % 100 === 0 ? text.slice(0, -3) : text;
}
