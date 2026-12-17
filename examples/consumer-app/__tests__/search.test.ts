/**
 * Search that finds the same things whatever language the phone is set to.
 *
 * @format
 */

import { fold, matches } from '../src/ui/search';

describe('matches', () => {
  it.each([
    ['Selin Ilgaz', 'ilgaz'],
    ['Selin Ilgaz', 'ILGAZ'],
    ['Selin Ilgaz', 'ılgaz'],
    ['Selin Ilgaz', 'İLGAZ'],
    ['İp oyuncak', 'ip'],
    ['İp oyuncak', 'IP'],
    ['Şehir', 'sehir'],
    ['Seyahat matarası', 'MATARASI'],
    ['Çelik mama kabı', 'celik'],
    ['Yün yatak', 'yun'],
    ['Leather lead', '  lead '],
  ])('finds %j by %j', (text, query) => {
    expect(matches(text, query)).toBe(true);
  });

  it('does not find what is not there', () => {
    expect(matches('Selin Ilgaz', 'zz')).toBe(false);
  });

  it('finds everything with an empty query', () => {
    expect(matches('Selin Ilgaz', '   ')).toBe(true);
  });

  it('does not depend on the phone language', () => {
    const lower = jest
      .spyOn(String.prototype, 'toLocaleLowerCase')
      .mockImplementation(function (this: string) {
        // How a phone set to Turkish lowers a capital I.
        return this.replace(/I/g, 'ı').toLowerCase();
      });

    expect(fold('ILGAZ')).toBe(fold('ilgaz'));
    expect(matches('Selin Ilgaz', 'ilgaz')).toBe(true);
    lower.mockRestore();
  });
});
