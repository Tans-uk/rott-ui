import React from 'react'

import {StyleSheet, Text, type StyleProp, type ViewStyle} from 'react-native'

import {render, waitFor} from '../../../__tests__/utils/testUtils'
import {themeConfig} from '../../../providers'
import {display} from '../../../utils'
import {Separator} from '../../Separator'
import {List} from '../components'

describe('List -> Custom Component', () => {
  const customSeparatorTestId = 'custom-separator-test-id'

  const data = [
    {id: 1, name: 'Item 1'},
    {id: 2, name: 'Item 2'},
    {id: 3, name: 'Item 3'},
  ]

  it('list matches the snapshot on first render', async () => {
    const renderedList = await render(
      <List
        data={data}
        estimatedItemSize={100}
        renderSeparator={true}
        separatorWidth={2}
        separatorHeight={20}
        renderItem={undefined}
      />
    )

    expect(renderedList).toMatchSnapshot()
  })

  it('does not show the separator item', async () => {
    const {queryByTestId} = await render(
      <List
        data={data}
        estimatedItemSize={100}
        renderSeparator={false}
        separatorWidth={2}
        separatorHeight={20}
        renderItem={undefined}
      />
    )

    const separator = queryByTestId(customSeparatorTestId)

    expect(separator).toBeNull()
  })

  it('renders the list items correctly', async () => {
    const {getByText} = await render(
      <List
        data={data}
        horizontal={false}
        numColumns={1}
        renderItem={({item}) => <Text>{item.name}</Text>}
      />
    )

    data.forEach((itemText) => {
      const itemElement = getByText(itemText.name)
      expect(itemElement).toBeDefined()
    })
  })

  it('renders the list correctly once items arrive', async () => {
    const {getByText} = await render(
      <List data={data} renderSeparator={true} renderItem={({item}) => <Text>{item.name}</Text>} />
    )

    for (const item of data) {
      await waitFor(() => {
        const itemText = getByText(item.name)
        expect(itemText).toBeDefined()
      })
    }
  })

  it('renders the loading skeleton for a fractional estimatedItemSize', async () => {
    await expect(
      render(<List isLoading estimatedItemSize={55.5} data={[]} renderItem={() => null} />)
    ).resolves.toBeTruthy()
  })
})

describe('List -> loading skeleton', () => {
  const skeleton = <Text testID='skeleton-row'>loading</Text>

  it('renders skeletonCount rows', async () => {
    const {getAllByTestId} = await render(
      <List isLoading skeletonCount={3} listSkeletonItem={skeleton} data={[]} renderItem={null} />
    )

    expect(getAllByTestId('skeleton-row')).toHaveLength(3)
  })

  it('takes skeletonCount over estimatedItemSize', async () => {
    const {getAllByTestId} = await render(
      <List
        isLoading
        skeletonCount={2}
        estimatedItemSize={5}
        listSkeletonItem={skeleton}
        data={[]}
        renderItem={null}
      />
    )

    expect(getAllByTestId('skeleton-row')).toHaveLength(2)
  })

  it('falls back to estimatedItemSize when skeletonCount is not set', async () => {
    const {getAllByTestId} = await render(
      <List
        isLoading
        estimatedItemSize={4}
        listSkeletonItem={skeleton}
        data={[]}
        renderItem={null}
      />
    )

    expect(getAllByTestId('skeleton-row')).toHaveLength(4)
  })

  it('renders at least one row, not the empty state, for a zero skeletonCount', async () => {
    const {getAllByTestId, queryByTestId} = await render(
      <List isLoading skeletonCount={0} listSkeletonItem={skeleton} data={[]} renderItem={null} />
    )

    expect(getAllByTestId('skeleton-row')).toHaveLength(1)
    expect(queryByTestId('list-empty-test-id')).toBeNull()
  })

  it('renders one row when neither is set', async () => {
    const {getAllByTestId} = await render(
      <List isLoading listSkeletonItem={skeleton} data={[]} renderItem={null} />
    )

    expect(getAllByTestId('skeleton-row')).toHaveLength(1)
  })
})

// The render result's tree nodes are untyped (react-test-renderer ships no types).
type RenderedNode = {type: unknown; props: {children?: unknown}}

describe('List -> empty state forwarding', () => {
  it('forwards icon and action to the empty state instead of the image', async () => {
    const onPress = jest.fn()
    const {getByTestId, queryByTestId} = await render(
      <List
        data={[]}
        renderItem={() => <Text>row</Text>}
        emptyState={{
          icon: 'search' as any,
          title: 'No results',
          action: {text: 'Clear', onPress, testID: 'clear'},
        }}
      />
    )

    expect(getByTestId('empty-state-icon-test-id', {includeHiddenElements: true})).toBeTruthy()
    expect(getByTestId('clear')).toBeTruthy()
    expect(queryByTestId('empty-state-image-test-id')).toBeNull()
  })
})

describe('List -> empty state given as an object', () => {
  const flat = (node: {props: {style?: unknown}}) =>
    StyleSheet.flatten(node.props.style as StyleProp<ViewStyle>) ?? {}

  it("hands the app's imageProps on to the picture", async () => {
    const {getByTestId} = await render(
      <List
        data={[]}
        renderItem={() => <Text>row</Text>}
        emptyState={{imageProps: {marginBottom: 12, accessibilityLabel: 'A sleeping dog'}}}
      />
    )
    const image = getByTestId('empty-state-image-test-id')

    expect(flat(image).marginBottom).toBe(display.normalize(12))
    expect(image.props.accessibilityLabel).toBe('A sleeping dog')
  })

  it("hands the app's style props on to the empty state", async () => {
    const {getByTestId} = await render(
      <List
        data={[]}
        renderItem={() => <Text>row</Text>}
        emptyState={{marginTop: 8, paddingHorizontal: 4, opacity: 0.5}}
      />
    )
    const emptyState = flat(getByTestId('list-empty-test-id'))

    expect(emptyState.marginTop).toBe(display.normalize(8))
    expect(emptyState.paddingHorizontal).toBe(display.normalize(4))
    expect(emptyState.opacity).toBe(0.5)
  })

  it('paints its backgroundColor on the frame around the empty state, once', async () => {
    const {getByTestId} = await render(
      <List
        data={[]}
        renderItem={() => <Text>row</Text>}
        emptyState={{backgroundColor: 'grey-100'}}
      />
    )
    const emptyState = getByTestId('list-empty-test-id')
    let frame = emptyState.parent
    while (
      frame &&
      !(typeof frame.type === 'string' && flat(frame).paddingVertical !== undefined)
    ) {
      frame = frame.parent
    }

    expect(flat(frame!).backgroundColor).toBe(themeConfig.colors['grey-100'])
    expect(flat(emptyState).backgroundColor).toBeUndefined()
  })

  it('keeps the shrinking picture of a short list together with the app imageProps', async () => {
    const {getByTestId} = await render(
      <List
        data={[]}
        renderItem={() => <Text>row</Text>}
        height={120}
        emptyState={{imageProps: {marginBottom: 12}}}
      />
    )
    const image = flat(getByTestId('empty-state-image-test-id'))

    expect(image.flexShrink).toBe(1)
    expect(image.marginBottom).toBe(display.normalize(12))
  })
})

describe('List -> default empty state image', () => {
  it('shows the rott-asleep image when the list is empty', async () => {
    const {getByTestId} = await render(<List data={[]} renderItem={() => <Text>row</Text>} />)

    expect(JSON.stringify(getByTestId('empty-state-image-test-id').props.source)).toContain(
      'rott-asleep'
    )
  })

  it('shows the image an app asks for instead of the default', async () => {
    const {getByTestId} = await render(
      <List
        data={[]}
        renderItem={() => <Text>row</Text>}
        emptyState={{name: 'rott-sad', width: 100, height: 100}}
      />
    )

    expect(JSON.stringify(getByTestId('empty-state-image-test-id').props.source)).toContain(
      'rott-sad'
    )
  })
})

describe('List -> header and footer', () => {
  const data = [{id: 1, name: 'Item 1'}]
  const renderItem = ({item}: {item: {name: string}}) => <Text>{item.name}</Text>

  it('renders the consumer header and footer next to the separators', async () => {
    const {getByText, UNSAFE_getAllByType} = await render(
      <List
        data={data}
        renderItem={renderItem}
        headerSeparator
        footerSeparator
        ListHeaderComponent={<Text>Header</Text>}
        ListFooterComponent={() => <Text>Footer</Text>}
      />
    )

    expect(getByText('Header')).toBeTruthy()
    expect(getByText('Footer')).toBeTruthy()
    expect(UNSAFE_getAllByType(Separator)).toHaveLength(2)
  })

  it('puts the header separator between the header and the items', async () => {
    const {UNSAFE_root} = await render(
      <List
        data={data}
        renderItem={renderItem}
        headerSeparator
        ListHeaderComponent={<Text>Header</Text>}
      />
    )

    // findAll walks the tree depth-first, so the result follows render order.
    const order = UNSAFE_root.findAll(
      (node: RenderedNode) => node.type === Separator || node.type === Text
    ).map((node: RenderedNode) => (node.type === Separator ? 'separator' : node.props.children))

    expect(order).toEqual(['Header', 'separator', 'Item 1'])
  })

  it('renders the consumer header alone when headerSeparator is off', async () => {
    const {getByText, UNSAFE_queryAllByType} = await render(
      <List data={data} renderItem={renderItem} ListHeaderComponent={<Text>Header</Text>} />
    )

    expect(getByText('Header')).toBeTruthy()
    expect(UNSAFE_queryAllByType(Separator)).toHaveLength(0)
  })

  it('updates a consumer header and footer in place when the separators are on', async () => {
    const mounts = jest.fn()
    const Header = ({count}: {count: number}) => {
      React.useEffect(() => {
        mounts()
      }, [])

      return <Text>{`${count} results`}</Text>
    }
    const renderList = (items: typeof data) => (
      <List
        data={items}
        renderItem={renderItem}
        headerSeparator
        footerSeparator
        ListHeaderComponent={<Header count={items.length} />}
        ListFooterComponent={<Text>{`Footer ${items.length}`}</Text>}
      />
    )

    const {getByText, queryByText, rerenderAsync} = await render(renderList(data))
    await rerenderAsync(renderList([...data, {id: 2, name: 'Item 2'}]))

    expect(getByText('2 results')).toBeTruthy()
    expect(queryByText('1 results')).toBeNull()
    expect(getByText('Footer 2')).toBeTruthy()
    expect(mounts).toHaveBeenCalledTimes(1)
  })

  it('passes separator prop changes to the header and footer separators', async () => {
    const renderList = (separatorVariant: 'neutral-alpha-200' | 'danger') => (
      <List
        data={data}
        renderItem={renderItem}
        headerSeparator
        footerSeparator
        separatorVariant={separatorVariant}
      />
    )

    const {UNSAFE_getAllByType, rerenderAsync} = await render(renderList('neutral-alpha-200'))
    await rerenderAsync(renderList('danger'))

    const variants = UNSAFE_getAllByType(Separator).map(
      (separator: RenderedNode) => (separator.props as {variant?: string}).variant
    )

    expect(variants).toEqual(['danger', 'danger'])
  })
})
