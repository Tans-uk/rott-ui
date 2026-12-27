import {textChange} from '../textChange'

describe('textChange', () => {
  it.each([
    ['nothing', '12', '12', {start: 2, end: 0, removed: '', inserted: ''}],
    ['the first text', '', '12', {start: 0, end: 0, removed: '', inserted: '12'}],
    ['everything', '12', '', {start: 0, end: 0, removed: '12', inserted: ''}],
    ['a character in the middle', '1-2', '1-32', {start: 2, end: 1, removed: '', inserted: '3'}],
    ['a separator', '1-2', '12', {start: 1, end: 1, removed: '-', inserted: ''}],
    ['a replaced part', '1-23', '1-453', {start: 2, end: 1, removed: '2', inserted: '45'}],
    // The common start is taken first, so the common end never counts a character twice.
    ['one of two equal characters', '11', '1', {start: 1, end: 0, removed: '1', inserted: ''}],
    ['another equal character', '11', '111', {start: 2, end: 0, removed: '', inserted: '1'}],
  ])('finds %s', (_what, before, after, change) => {
    expect(textChange(before, after)).toEqual(change)
  })
})
