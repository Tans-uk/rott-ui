/**
 * Letters that a person may type either way. A phone set to Turkish lowers "I" to "ı" and raises
 * "i" to "İ", so `toLocaleLowerCase` would find "Ilgaz" by "ilgaz" on one phone and not on
 * another. Every form of i, and the Turkish letters with marks, become one plain letter here.
 */
const PLAIN: Record<string, string> = {
  İ: 'i',
  I: 'i',
  ı: 'i',
  Ş: 's',
  ş: 's',
  Ç: 'c',
  ç: 'c',
  Ğ: 'g',
  ğ: 'g',
  Ö: 'o',
  ö: 'o',
  Ü: 'u',
  ü: 'u',
};

/** Text as search compares it: the same in every phone language. */
export function fold(text: string): string {
  // `toLowerCase`, unlike `toLocaleLowerCase`, ignores the phone's language.
  return text.replace(/[İIıŞşÇçĞğÖöÜü]/g, letter => PLAIN[letter]).toLowerCase();
}

/** Whether `text` contains what was typed, ignoring case, spaces around it and Turkish marks. */
export function matches(text: string, query: string): boolean {
  return fold(text).includes(fold(query.trim()));
}
