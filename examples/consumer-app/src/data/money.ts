/** An amount in whole cents. Every amount in the app is one; only this file turns text into cents and back. */
export type Cents = number;

/** U+2212, the minus sign, which screen readers read as "minus". */
const MINUS = '−';

/**
 * Whole dollars with commas between groups of three: "1,000", "1,234,567". The first group starts
 * with 1 to 9, so "0,500" and "007,000" are not thousands (and, with three decimals, not amounts).
 */
const GROUPED = /^([1-9]\d{0,2}(?:,\d{3})+)(?:\.(\d{0,2}))?$/;
/** Whole dollars, then a point or a comma and at most two decimals: "40", "12,5", ".5". */
const PLAIN = /^(\d*)(?:[.,](\d{0,2}))?$/;

/**
 * What a person typed, in cents, or `null` when it is not an amount. A comma followed by exactly
 * three digits groups thousands ("1,000.50"); any other comma is the decimal point, as Turkish
 * writes it ("12,5"). Text that could be read two ways or names a fraction of a cent ("1.005",
 * "1,00,0"), and an amount too large to count in cents exactly, return `null`: nothing is guessed.
 * The number is read as text, never as a float, so "0.1" is exactly 10.
 */
export function parseAmount(text: string): Cents | null {
  const trimmed = text.trim();
  const grouped = GROUPED.exec(trimmed);
  const match = grouped ?? PLAIN.exec(trimmed);
  if (!match) {
    return null;
  }

  const whole = (match[1] ?? '').replace(/,/g, '');
  const fraction = match[2] ?? '';
  if (whole === '' && fraction === '') {
    return null;
  }

  const cents =
    Number(whole || '0') * 100 + Number(`${fraction}00`.slice(0, 2));

  return Number.isSafeInteger(cents) ? cents : null;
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
