import { libraryLanguage, type Language } from '../../i18n/LanguageProvider';

/** A letter with the marks that belong to it, such as an e and its accent. */
const LETTER = /\p{L}\p{M}*/u;

/** The name as it is kept: trimmed, with one space between words. */
export const cleanName = (name: string) =>
  name.normalize('NFC').trim().split(/\s+/).filter(Boolean).join(' ');

/** What is wrong with a name: nothing but spaces, or not a single letter. */
export function nameProblem(name: string): 'empty' | 'noLetter' | null {
  const clean = cleanName(name);
  if (clean === '') {
    return 'empty';
  }

  return LETTER.test(clean) ? null : 'noLetter';
}

/**
 * The initials of a name, one letter per entry: the first letter of the first word, and of the
 * last word when there are more. A word without a letter (an emoji, a lone hyphen) does not count,
 * and the letter is the first one in the word, so "(Ada)" gives A. Upper case follows the
 * language: "ilgaz ışık" is İI in Turkish and II in English.
 *
 * The library's `Avatar` takes the first character of each word whatever it is, so an emoji or a
 * hyphen would become an initial; the app works them out here instead.
 */
export function initials(name: string, language: Language): string[] {
  const letters = cleanName(name)
    .split(' ')
    .map(word => LETTER.exec(word)?.[0])
    .filter((letter): letter is string => !!letter);
  if (letters.length === 0) {
    return [];
  }
  const picked =
    letters.length === 1 ? letters : [letters[0], letters[letters.length - 1]];

  return picked.map(letter =>
    letter.toLocaleUpperCase(libraryLanguage[language]),
  );
}

/** Digits of a phone number after the leading 0, as the library's phone field takes them. */
export const PHONE_DIGITS = 10;

/** How many digits the number still needs. */
export const phoneMissing = (digits: string) =>
  Math.max(PHONE_DIGITS - digits.length, 0);

/** The number as the library's phone field writes it: 0(555) 010 20 30. */
export const shownPhone = (digits: string) =>
  `0(${digits.slice(0, 3)}) ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8)}`;

/** A calendar day, "YYYY-MM-DD". */
export type Day = string;

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * The calendar day of a moment on the phone's own clock. Never through UTC: a day picked at
 * midnight in a zone ahead of UTC would become the day before.
 */
export const dayOf = (date: Date): Day =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Year, month (1 to 12) and day of a calendar day that exists, or null. */
function partsOf(day: string): [number, number, number] | null {
  const match = DAY.exec(day);
  if (!match) {
    return null;
  }
  const [year, month, date] = match.slice(1).map(Number) as [
    number,
    number,
    number,
  ];
  // A date of noon, so no clock change can move it to another day.
  const check = new Date(year, month - 1, date, 12);
  const real =
    check.getFullYear() === year &&
    check.getMonth() === month - 1 &&
    check.getDate() === date;

  return real ? [year, month, date] : null;
}

/** The age a person has to be to open an account. */
export const ADULT = 18;

/**
 * What is wrong with a date of birth on a given day: none given, a day that does not exist, a
 * day still to come, or someone younger than 18. Days are compared as calendar days, so no time
 * zone shifts them. Born on the 29th of February, a person turns 18 on the 1st of March in a year
 * without one.
 */
export function bornProblem(
  born: Day | null,
  today: Day,
): 'missing' | 'invalid' | 'future' | 'young' | null {
  if (born === null) {
    return 'missing';
  }
  const birth = partsOf(born);
  const now = partsOf(today);
  if (!birth || !now) {
    return 'invalid';
  }

  const order = (a: number[], b: number[]) =>
    a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
  if (order(birth, now) > 0) {
    return 'future';
  }
  // The 18th birthday as year, month and day, compared field by field: the 29th of February
  // of a year without one lies after the 28th and before the 1st of March.
  const adult = [birth[0] + ADULT, birth[1], birth[2]];

  return order(adult, now) > 0 ? 'young' : null;
}

/** Today, as a calendar day on the phone's clock. */
export const today = (): Day => dayOf(new Date());
