## List

`List` is a `FlashList` with separators, loading rows and an empty state built in. Its props and
examples are on the docs site, under Components > List (`docs/docs/components/list.md`).

Rows are any element `renderItem` returns, often a `CommonItem`:

```tsx
<List
  data={cards}
  renderItem={({item}) => (
    <CommonItem title={item.title} leftIcon={item.icon} showChevron onPress={item.open} />
  )}
  estimatedItemSize={65}
  renderSeparator
  headerSeparator
  showsVerticalScrollIndicator={false}
  separatorVariant='grey-100'
/>
```

### FavoriteSwipeComponent

The action a swipe reveals at the end of a row: a star that adds the row to the favourites or
removes it. The library has no swipe of its own, and neither `List` nor `CommonItem` takes swipe
props; put this component in the swipe wrapper your app uses.

| Prop                   | Type                                          | Required             | Description                                              |
| ---------------------- | --------------------------------------------- | -------------------- | -------------------------------------------------------- |
| `index`                | `number`                                      | :white_check_mark:   | The row's index, passed back to `handleFavoriteChange`   |
| `favorite`             | `boolean`                                     | :white_check_mark:   | Whether the row is a favourite now                       |
| `handleFavoriteChange` | `(itemIndex: number, itemFavorite: boolean) => void` | :white_check_mark: | Called with the row's index and the new favourite state |

```tsx
const [data, setData] = useState(cards)

<FavoriteSwipeComponent
  index={index}
  favorite={item.favorite}
  handleFavoriteChange={(itemIndex, itemFavorite) =>
    setData(data.map((card, i) => (i === itemIndex ? {...card, favorite: itemFavorite} : card)))
  }
/>
```
