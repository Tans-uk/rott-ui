import React, { useState } from 'react';

import {
  Avatar,
  EmptyState,
  FavoriteSwipeComponent,
  Icon,
  Item,
  Label,
  List,
  Separator,
  Skeleton,
} from '@tansuk/rott-ui';

import { SwipeRow } from '../../../ui/SwipeRow';
import type { ComponentPage } from '../types';

interface ListState {
  state: 'data' | 'loading' | 'empty';
  separator: boolean;
}

type Tone = 'warning' | 'success' | 'info';

interface Contact {
  name: string;
  tone: Tone;
}

const contacts: Contact[] = [
  { name: 'Jonas Okafor', tone: 'warning' },
  { name: 'Selin Ilgaz', tone: 'success' },
  { name: 'Priya Bose', tone: 'info' },
];

/** A row's height; the list shows three of them, so it needs no scrolling of its own. */
const ROW = 60;

/** A contact's row, as `renderItem` draws it in the preview and as the snippet check declares it. */
const renderContact = ({ item }: { item: Contact }) => (
  <Item row alignItemsCenter gap={12} height={ROW} paddingHorizontal={16}>
    <Avatar name={item.name} tone={item.tone} size={36} />
    <Label flex={0} variant="grey-900" fontSize={16} fontFamily="semiBold">
      {item.name}
    </Label>
  </Item>
);

/** The shape of a row while the contacts load. */
const loadingRow = (
  <Item row alignItemsCenter gap={12} height={ROW} paddingHorizontal={16}>
    <Skeleton show width={36} height={36} radius={18} />
    <Skeleton show width={150} height={16} />
  </Item>
);

const LOADING_ROW_CODE = [
  '  listSkeletonItem={',
  `    <Item row alignItemsCenter gap={12} height={${ROW}} paddingHorizontal={16}>`,
  '      <Skeleton show width={36} height={36} radius={18} />',
  '      <Skeleton show width={150} height={16} />',
  '    </Item>',
  '  }',
];

/**
 * No contacts. The list's own empty state is at least 283 points tall, more than this list of
 * three rows, so the page passes an `EmptyState` of its own, which the list draws as it is.
 */
const noContacts = (
  <EmptyState
    icon="user"
    iconSize={56}
    title={{ text: 'No contacts yet', variant: 'grey-900' }}
  />
);

const codeOf = ({ state, separator }: ListState) =>
  [
    '<List',
    `  data={${state === 'data' ? 'contacts' : '[]'}}`,
    '  renderItem={renderContact}',
    `  estimatedItemSize={${ROW}}`,
    '  itemsToShow={3}',
    '  backgroundColor="white"',
    '  borderRadius={12}',
    ...(separator ? ['  renderSeparator'] : []),
    ...(state === 'loading'
      ? ['  isLoading', '  skeletonCount={3}', ...LOADING_ROW_CODE]
      : []),
    ...(state === 'empty'
      ? [
          '  emptyState={',
          '    <EmptyState',
          '      icon="user"',
          '      iconSize={56}',
          "      title={{text: 'No contacts yet', variant: 'grey-900'}}",
          '    />',
          '  }',
        ]
      : []),
    '/>',
  ].join('\n');

/** The list the code describes, prop for prop. Three rows fit, so it does not scroll. */
function ListPreview({ state, separator }: ListState) {
  const loading = state === 'loading';

  // The column a screen would give it: the list takes its width and its own height.
  return (
    <Item flex={0} width="100%">
      <List
        data={state === 'data' ? contacts : []}
        renderItem={renderContact}
        estimatedItemSize={ROW}
        itemsToShow={3}
        backgroundColor="white"
        borderRadius={12}
        renderSeparator={separator || undefined}
        isLoading={loading || undefined}
        skeletonCount={loading ? 3 : undefined}
        listSkeletonItem={loading ? loadingRow : undefined}
        emptyState={state === 'empty' ? noContacts : undefined}
      />
    </Item>
  );
}

/** How wide the favourite action is; the library draws it 48 wide. */
const ACTION_WIDTH = 48;

/**
 * Contacts that a swipe to the left slides open to uncover the library's favourite action,
 * `FavoriteSwipeComponent`. The library has no swipe, so the app builds it (`SwipeRow`) from React
 * Native's own horizontal scroll view. Pressing the action toggles the favourite and closes the
 * row; a screen reader reaches the action from the row's actions, without a swipe.
 */
function SwipeToFavourite() {
  const [favourites, setFavourites] = useState<boolean[]>([false, true, false]);
  // Counts the presses of an action: each one closes the rows again.
  const [presses, setPresses] = useState(0);

  const toggle = (at: number, favourite: boolean) => {
    setFavourites(all => all.map((was, i) => (i === at ? favourite : was)));
    setPresses(count => count + 1);
  };

  return (
    <Item testID="swipe-to-favourite" gap={12}>
      <Label flex={0} variant="grey-900" fontSize={15}>
        Swipe a row to the left and press the star. The library draws the action
        but has no swipe, so this app builds the swipe from a sideways scroll
        view.
      </Label>
      <List
        data={contacts}
        extraData={favourites}
        estimatedItemSize={ROW}
        itemsToShow={3}
        renderSeparator
        borderRadius={12}
        keyExtractor={(item: Contact) => item.name}
        renderItem={({ item, index }: { item: Contact; index: number }) => {
          const favourite = !!favourites[index];

          return (
            <SwipeRow
              testID={`swipe-row-${index}`}
              label={`${item.name}${favourite ? ', favourite' : ''}`}
              actionLabel={
                favourite ? 'Remove from favourites' : 'Add to favourites'
              }
              onAction={() => toggle(index, !favourite)}
              closeKey={presses}
              actionWidth={ACTION_WIDTH}
              action={
                <FavoriteSwipeComponent
                  index={index}
                  favorite={favourite}
                  handleFavoriteChange={toggle}
                />
              }
            >
              <Item row alignItemsCenter backgroundColor="white">
                <Item flex={1}>{renderContact({ item })}</Item>
                {favourite && (
                  <Item paddingRight={16}>
                    <Icon
                      testID="favourite-star"
                      name="star-fill"
                      width={20}
                      height={20}
                      variant="warning"
                    />
                  </Item>
                )}
              </Item>
            </SwipeRow>
          );
        }}
      />
    </Item>
  );
}

/** A dot and a line, the shape of a row on the tile. */
const tileRow = (tone: 'primary' | 'secondary' | 'grey-200') => (
  <Item row alignItemsCenter gap={8}>
    <Item width={16} height={16} borderRadius={8} backgroundColor={tone} />
    <Item width={92} height={8} borderRadius={4} backgroundColor="grey-200" />
  </Item>
);

export const listPage: ComponentPage<ListState> = {
  name: 'List',
  category: 'Data & utility',
  docs: 'list',
  summary:
    'Long lists that stay fast, with separators, loading rows and an empty state built in.',
  keywords: ['flashlist', 'rows', 'virtualized'],
  tile: {
    span: 1,
    tone: 'grey-900',
    // Rows as a list draws them, without a list: a tile stays mounted and must not measure.
    render: () => (
      <Item width={124} gap={8}>
        {tileRow('primary')}
        <Separator width="100%" height={1} variant="neutral-grey-alpha-200" />
        {tileRow('secondary')}
        <Separator width="100%" height={1} variant="neutral-grey-alpha-200" />
        {tileRow('grey-200')}
      </Item>
    ),
  },
  initial: { state: 'data', separator: true },
  controls: [
    { label: 'state', key: 'state', values: ['data', 'loading', 'empty'] },
    {
      label: 'renderSeparator',
      key: 'separator',
      values: [true, false],
      name: on => (on ? 'on' : 'off'),
    },
  ],
  preview: state => <ListPreview {...state} />,
  code: codeOf,
  setup: [
    "type Contact = {name: string; tone: 'warning' | 'success' | 'info'};",
    'declare const contacts: Contact[];',
    'declare function renderContact(info: {item: Contact}): React.JSX.Element;',
  ].join('\n'),
  examples: [
    { title: 'Swipe to favourite', render: () => <SwipeToFavourite /> },
    {
      title: 'In a real screen',
      render: () => (
        <Label flex={0} variant="grey-900" fontSize={15}>
          Inbox shows the same three states: messages, loading rows and an empty
          state.
        </Label>
      ),
      open: { label: 'Open Inbox', screen: 'Inbox' },
    },
  ],
};
