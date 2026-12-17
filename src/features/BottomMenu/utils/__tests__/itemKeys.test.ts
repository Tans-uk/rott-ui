import type {BottomMenuItemModel} from '../../models'
import {itemKeys} from '../itemKeys'

const keys = (items: BottomMenuItemModel[]) => itemKeys(items).map(({key}) => key)

describe('BottomMenu itemKeys', () => {
  it.each([[['a', 'a', 'a-1']], [['a-1', 'a', 'a']], [['a', 'a-1', 'a', 'a']]])(
    'gives unique keys for the titles %j',
    (titles) => {
      const result = keys(titles.map((title) => ({title})))

      expect(new Set(result).size).toBe(titles.length)
    }
  )

  it('gives unique keys when a testID equals another item title', () => {
    const result = keys([{testID: 'home'}, {title: 'home'}, {}, {}])

    expect(new Set(result).size).toBe(4)
  })

  it("keeps an untitled item's key when its icon changes for the selected state", () => {
    const before = keys([{title: 'Home'}, {icon: {name: 'send-outline' as never}}])
    const after = keys([{title: 'Home'}, {icon: {name: 'send-filled' as never}}])

    expect(after).toEqual(before)
  })

  it("keeps an untitled item's key when its image changes", () => {
    const before = keys([{image: {name: 'a' as never}}])
    const after = keys([{image: {name: 'b' as never}}])

    expect(after).toEqual(before)
  })

  it('keeps the keys of titled items when an untitled one is added after them', () => {
    const before = keys([{title: 'Home'}, {title: 'Cards'}])
    const after = keys([{title: 'Home'}, {title: 'Cards'}, {icon: {name: 'x' as never}}])

    expect(after.slice(0, 2)).toEqual(before)
  })
})
