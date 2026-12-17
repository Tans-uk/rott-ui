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
    ['5.', 500],
    ['40', 4000],
    ['19.999', 1999],
    ['4218.60', 421860],
    ['4,218.60', null],
    ['12,5', 1250],
    [' 40 ', 4000],
  ])('reads %j as %j', (text, cents) => {
    expect(parseAmount(text)).toBe(cents);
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
