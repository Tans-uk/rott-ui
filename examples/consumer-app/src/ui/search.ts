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

/** Combining marks, such as the dot of İ or the cedilla of ş when typed as a second character. */
const MARKS = /[\u0300-\u036f]/g;

/**
 * Text as search compares it: the same in every phone language. A letter typed with a separate
 * combining mark ("I" + U+0307, "s" + U+0327) is decomposed and loses its mark too. Hermes has
 * `normalize` (checked with the app's Hermes build on macOS); should it be missing, the table above
 * still covers the letters as one character.
 */
export function fold(text: string): string {
  const plain = text.replace(/[İIıŞşÇçĞğÖöÜü]/g, letter => PLAIN[letter]);
  const bare =
    typeof plain.normalize === 'function'
      ? plain.normalize('NFD').replace(MARKS, '')
      : plain;

  // `toLowerCase`, unlike `toLocaleLowerCase`, ignores the phone's language.
  return bare.toLowerCase();
}

/** Whether `text` contains what was typed, ignoring case, spaces around it and Turkish marks. */
export function matches(text: string, query: string): boolean {
  return fold(text).includes(fold(query.trim()));
}
