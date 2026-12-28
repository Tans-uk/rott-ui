import {changeAt, charactersBehind, textChange} from '../textChange'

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
    // The texts alone would take the common 0 for one that was there before.
    ['a paste in front of an equal character', '0(5', '00490(5', [0, 0], '', '0049'],
    ['a paste over a selection', '0(5) 1', '021 1', [1, 4], '(5)', '21'],
    ['a paste with the same end as the text', '0(5) 1', '+4 1', [0, 6], '0(5) 1', '+4 1'],
    ['the same text again', '12', '12', [0, 2], '12', '12'],
    ['a deleted character', '112', '12', [1, 1], '1', ''],
    ['a deleted selection', '1-23', '13', [1, 3], '-2', ''],
  ])('is %s', (_what, before, after, [start, end], removed, inserted) => {
    const change = changeAt(before, after, {start: start!, end: end!})!

    expect([change.removed, change.inserted]).toEqual([removed, inserted])
    expect(before.slice(0, change.start) + removed).toBe(
      before.slice(0, before.length - change.end)
    )
    expect(after.slice(0, change.start) + inserted).toBe(after.slice(0, after.length - change.end))
  })

  it.each([
    ['the change was elsewhere', '1-23', '1-2', [1, 1]],
    ['the whole text was replaced', '0(5', '+49', [3, 3]],
    ['the selection is outside the text', '12', '132', [5, 5]],
  ])('is nothing when %s', (_what, before, after, [start, end]) => {
    expect(changeAt(before, after, {start: start!, end: end!})).toBeUndefined()
  })
})

describe('charactersBehind', () => {
  it.each([
    ['a typed character', '1-2', '13-2', [1, 1], 2],
    ['a deleted character', '1-2', '-2', [1, 1], 2],
    ['a deleted separator', '1-2', '12', [2, 2], 1],
    ['a deleted selection', '1-23', '13', [1, 3], 1],
    ['a paste over a selection', '1-23', '15553', [1, 3], 1],
    ['the first of equal characters', '111', '11', [1, 1], 2],
    ['one more of equal characters', '111', '1111', [1, 1], 2],
  ])('counts from the selection after %s', (_what, before, after, [start, end], behind) => {
    expect(charactersBehind(before, after, {start: start!, end: end!})).toBe(behind)
  })

  it.each([
    ['the change was elsewhere', '1-23', '1-2', [1, 1]],
    ['more than one character went', '1-23', '3', [3, 3]],
    ['delete had nothing in front of it', '12', '2', [0, 0]],
    ['the selection is outside the text', '12', '132', [5, 5]],
    ['another text came', '1234', '5674', [2, 2]],
    ['the text before was not there yet', '4444-3', '444433', [6, 6]],
  ])('gives nothing when %s', (_what, before, after, [start, end]) => {
    expect(charactersBehind(before, after, {start: start!, end: end!})).toBeUndefined()
  })

  it('counts from the texts without a selection', () => {
    expect(charactersBehind('1-23', '1-3')).toBe(1)
    expect(charactersBehind('1-23', '1-234')).toBe(0)
  })
})
