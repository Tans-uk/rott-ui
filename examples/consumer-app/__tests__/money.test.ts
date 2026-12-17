/**
 * Amounts: text to whole cents and back, exactly.
 *
 * @format
 */

import {
  formatMoney,
  formatShort,
  formatSigned,
  parseAmount,
} from '../src/data/money';

describe('parseAmount', () => {
  it.each([
    ['', null],
    ['   ', null],
    ['.', null],
    [',', null],
    ['abc', null],
    ['1.2.3', null],
    ['-5', null],
    ['0', 0],
    ['0.1', 10],
    ['0.2', 20],
    ['0.10', 10],
    ['.5', 50],
    [',5', 50],
    ['5.', 500],
    ['40', 4000],
    ['4218.60', 421860],
    ['12,5', 1250],
    ['12,50', 1250],
    [' 40 ', 4000],
    [' 12 ', 1200],
    // A comma followed by exactly three digits groups thousands.
    ['1,000', 100000],
    ['1,000.50', 100050],
    ['4,218.60', 421860],
    ['1,234,567', 123456700],
    // Ambiguous or impossible: no guess.
    ['1.005', null],
    ['19.999', null],
    ['1,0000', null],
    ['1,00,0', null],
    ['1,000,5', null],
    ['12345,678', null],
    ['1,000,50', null],
    // A group of thousands starts with 1 to 9.
    ['0,500', null],
    ['007,000', null],
    ['0,000.50', null],
    ['1e3', null],
    ['Infinity', null],
    ['NaN', null],
    ['9'.repeat(400), null],
    ['90071992547409.92', null],
  ])('reads %j as %j', (text, cents) => {
    expect(parseAmount(text)).toBe(cents);
  });

  it('returns whole cents that are safe integers', () => {
    for (const text of ['0.1', '1,000.50', '9007199254740.99']) {
      expect(Number.isSafeInteger(parseAmount(text))).toBe(true);
    }
  });

  it('adds 0.1 and 0.2 to exactly 0.3', () => {
    expect((parseAmount('0.1') ?? 0) + (parseAmount('0.2') ?? 0)).toBe(
      parseAmount('0.3'),
    );
    expect(formatMoney(10 + 20)).toBe('$0.30');
  });
});

describe('formatMoney', () => {
  it.each([
    [421860, '$4,218.60'],
    [0, '$0.00'],
    [5, '$0.05'],
    [185000, '$1,850.00'],
    [123456789, '$1,234,567.89'],
    [-2340, '−$23.40'],
  ])('writes %j as %j', (cents, text) => {
    expect(formatMoney(cents)).toBe(text);
  });

  it('writes a sign in front of every amount that moves', () => {
    expect(formatSigned(4000)).toBe('+$40.00');
    expect(formatSigned(-2340)).toBe('−$23.40');
  });
});

describe('formatShort', () => {
  it('drops the cents of whole dollars only', () => {
    expect(formatShort(50000)).toBe('$500');
    expect(formatShort(3800)).toBe('$38');
    expect(formatShort(450)).toBe('$4.50');
    expect(formatShort(123400)).toBe('$1,234');
  });
});
