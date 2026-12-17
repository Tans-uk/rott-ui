/**
 * The person behind Account and Sign in: names, initials, phone numbers and dates of birth.
 *
 * @format
 */

import {
  bornProblem,
  cleanName,
  dayOf,
  initials,
  nameProblem,
  phoneMissing,
  shownPhone,
} from '../src/features/account/person';

describe('names', () => {
  it.each([
    ['', 'empty'],
    ['   ', 'empty'],
    [' \t ', 'empty'],
    ['😀', 'noLetter'],
    ['- -', 'noLetter'],
    ['42', 'noLetter'],
    ['Ada', null],
    ['  ilgaz ışık ', null],
    ['😀 Ada', null],
  ])('"%s" is %s', (name, problem) => {
    expect(nameProblem(name)).toBe(problem);
  });

  it('is kept trimmed, with one space between words', () => {
    expect(cleanName('  ilgaz \t  ışık  ')).toBe('ilgaz ışık');
  });
});

describe('initials', () => {
  it.each([
    ['Mara', 'en', 'M'],
    ['Mara Lindqvist', 'en', 'ML'],
    ['Mara Lin Lindqvist', 'en', 'ML'],
    ['ilgaz ışık', 'tr', 'İI'],
    ['ilgaz ışık', 'en', 'II'],
    ['  ada   ross ', 'en', 'AR'],
    ['😀 Ada Ross', 'en', 'AR'],
    ['Ada Ross 👍🏽', 'en', 'AR'],
    ['Anne-Marie Ross', 'en', 'AR'],
    ['- Ross', 'en', 'R'],
    ['Ada -', 'en', 'A'],
    ['(Ada) Ross', 'en', 'AR'],
    // An e and a combining acute accent: one letter.
    ['émile zola', 'en', 'ÉZ'],
    ['😀', 'en', ''],
    ['', 'en', ''],
  ] as const)('"%s" in %s is "%s"', (name, language, expected) => {
    expect(initials(name, language).join('')).toBe(expected);
  });
});

describe('phone numbers', () => {
  it('says how many digits are missing', () => {
    expect(phoneMissing('')).toBe(10);
    expect(phoneMissing('555')).toBe(7);
    expect(phoneMissing('5550102030')).toBe(0);
  });

  it('is written as the library field writes it', () => {
    expect(shownPhone('5550102030')).toBe('0(555) 010 20 30');
  });
});

describe('dates of birth', () => {
  /**
   * A moment as a phone in another time zone sees it: its own calendar fields, and the UTC
   * instant behind them. Jest's workers keep the machine's zone whatever TZ says, so the zone is
   * stood in for here rather than switched.
   */
  const seenIn = (utc: string, [year, month, day]: [number, number, number]) =>
    Object.assign(new Date(utc), {
      getFullYear: () => year,
      getMonth: () => month - 1,
      getDate: () => day,
    });

  it('is the calendar day picked on a phone ahead of UTC', () => {
    // Midnight of 29 February at UTC+14 is still the 28th in UTC.
    expect(dayOf(seenIn('2008-02-28T10:00:00Z', [2008, 2, 29]))).toBe(
      '2008-02-29',
    );
  });

  it('is the calendar day picked on a phone behind UTC', () => {
    // A minute before midnight on 1 January at UTC-11 is already the 2nd in UTC.
    expect(dayOf(seenIn('1990-01-02T10:59:00Z', [1990, 1, 1]))).toBe(
      '1990-01-01',
    );
  });

  it.each([
    [null, '2026-12-17', 'missing'],
    ['2026-12-18', '2026-12-17', 'future'],
    ['2026-12-17', '2026-12-17', 'young'],
    ['2008-12-18', '2026-12-17', 'young'],
    ['2008-12-17', '2026-12-17', null],
    ['1990-05-14', '2026-12-17', null],
    // Born on the 29th of February: 18 on the 1st of March in a year without one.
    ['2008-02-29', '2026-02-28', 'young'],
    ['2008-02-29', '2026-03-01', null],
    ['2008-02-29', '2028-02-28', null],
    ['2010-02-29', '2028-03-01', 'invalid'],
    ['not a date', '2026-12-17', 'invalid'],
  ])('%s on %s is %s', (born, today, problem) => {
    expect(bornProblem(born, today)).toBe(problem);
  });
});
