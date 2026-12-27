import {changeAt, textChange} from '../textChange'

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

describe('changeAt', () => {
  it.each([
    ['a typed character', '1-2', '13-2', [1, 1], {kept: 1, behind: 2, inserted: '3', size: 1}],
    ['a deleted character', '1-2', '-2', [1, 1], {kept: 0, behind: 2, inserted: '', size: 1}],
    ['a deleted separator', '1-2', '12', [2, 2], {kept: 1, behind: 1, inserted: '', size: 1}],
    ['a deleted selection', '1-23', '13', [1, 3], {kept: 1, behind: 1, inserted: '', size: 2}],
    [
      'a paste over a selection',
      '1-23',
      '15553',
      [1, 3],
      {kept: 1, behind: 1, inserted: '555', size: 5},
    ],
    [
      'the first of equal characters',
      '111',
      '11',
      [1, 1],
      {kept: 0, behind: 2, inserted: '', size: 1},
    ],
    [
      'one more of equal characters',
      '111',
      '1111',
      [1, 1],
      {kept: 1, behind: 2, inserted: '1', size: 1},
    ],
  ])('finds %s', (_what, before, after, [start, end], change) => {
    expect(changeAt(before, after, {start: start!, end: end!})).toEqual(change)
  })

  it.each([
    ['nothing changed', '12', '12', [2, 2]],
    ['the change was elsewhere', '1-23', '1-2', [1, 1]],
    ['more than one character went', '1-23', '3', [3, 3]],
    ['delete had nothing in front of it', '12', '2', [0, 0]],
    ['the selection is outside the text', '12', '123', [5, 5]],
    ['another text came', '1234', '5678', [2, 2]],
  ])('gives nothing when %s', (_what, before, after, [start, end]) => {
    expect(changeAt(before, after, {start: start!, end: end!})).toBeUndefined()
  })
})
