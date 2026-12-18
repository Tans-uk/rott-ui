import React from 'react';

import {
  useNavigation,
  useRoute,
  type NavigationProp,
  type RouteProp,
} from '@react-navigation/native';
import {
  defaultThemeConfig,
  Icon,
  Item,
  Label,
  List,
  Pressable,
  type IconKeys,
} from '@tansuk/rott-ui';

import type { RootStackParamList } from '../../../navigation/types';
import type { ComponentPage } from '../types';

type Variant = 'primary' | 'grey-900' | 'danger' | 'success' | 'warning';

interface IconState {
  /** The icon picked under "Pick one"; not a control of its own. */
  name: IconKeys;
  size: 16 | 24 | 32 | 48 | 64;
  variant: Variant;
}

/** Every icon the library ships, in the order of its theme config. */
const ALL = Object.keys(defaultThemeConfig.icons) as IconKeys[];

/** Icons per column of the picker; one column is one item of the list. */
const PER_COLUMN = 4;
/** A cell is a touch target of its own: 48 points, the icon 24 in its middle. */
const CELL = 48;
const GAP = 4;

const columns: IconKeys[][] = Array.from(
  { length: Math.ceil(ALL.length / PER_COLUMN) },
  (_, i) => ALL.slice(i * PER_COLUMN, (i + 1) * PER_COLUMN),
);

const INITIAL: IconState = {
  name: 'menu-wallet',
  size: 48,
  variant: 'primary',
};

const codeOf = ({ name, size, variant }: IconState) =>
  [
    '<Icon',
    `  name="${name}"`,
    `  width={${size}}`,
    `  height={${size}}`,
    `  variant="${variant}"`,
    '/>',
  ].join('\n');

/**
 * The page's state is kept in the route's params (see the component screen), so the picker below
 * the code changes the preview and the code above it by setting them there.
 */
function usePicked(): [IconKeys, (name: IconKeys) => void] {
  const navigation =
    useNavigation<NavigationProp<RootStackParamList, 'Component'>>();
  const { state } =
    useRoute<RouteProp<RootStackParamList, 'Component'>>().params;
  const current: IconState = { ...INITIAL, ...state };

  return [
    current.name,
    name => navigation.setParams({ state: { ...current, name } }),
  ];
}

/**
 * All the built-in icons, four to a column, in a list that scrolls sideways. The list draws only
 * the columns near the screen, so it stays quick with every icon in it; sideways, it does not
 * fight the page for the vertical scroll.
 */
function PickOne() {
  const [picked, pick] = usePicked();

  return (
    <Item flex={0} gap={12}>
      <Label flex={0} variant="grey-900" fontSize={15}>
        {`${ALL.length} icons. Scroll sideways for more; the one you pick goes to the preview and the code.`}
      </Label>
      <List
        flex={0}
        horizontal
        height={PER_COLUMN * CELL + (PER_COLUMN - 1) * GAP}
        data={columns}
        extraData={picked}
        estimatedItemSize={CELL + GAP}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(column: IconKeys[]) => column[0] as string}
        renderItem={({ item: column }: { item: IconKeys[] }) => (
          <Item flex={0} gap={GAP} marginRight={GAP}>
            {column.map(name => (
              <Pressable
                key={name}
                testID={`icon-pick-${name}`}
                flex={0}
                width={CELL}
                height={CELL}
                borderRadius={8}
                borderWidth={2}
                borderColor={name === picked ? 'primary' : 'transparent'}
                justifyContentCenter
                alignItemsCenter
                accessibilityRole="radio"
                accessibilityLabel={name}
                accessibilityState={{ checked: name === picked }}
                onPress={() => pick(name)}
              >
                <Icon name={name} width={24} height={24} variant="grey-900" />
              </Pressable>
            ))}
          </Item>
        )}
      />
    </Item>
  );
}

export const iconPage: ComponentPage<IconState> = {
  name: 'Icon',
  category: 'Display',
  docs: 'icon',
  summary:
    'Every built-in SVG, tinted from your theme. Your own icons register in rott.config.',
  keywords: ['svg', 'glyph', 'symbol'],
  tile: {
    span: 2,
    tone: 'primary',
    render: () => (
      <Item flex={0} row gap={24}>
        <Icon name="star-fill" width={48} height={48} variant="white" />
        <Icon name="menu-wallet" width={48} height={48} variant="white" />
        <Icon name="qr" width={48} height={48} variant="white" />
      </Item>
    ),
  },
  initial: INITIAL,
  controls: [
    { label: 'size', key: 'size', values: [16, 24, 32, 48, 64] },
    {
      label: 'variant',
      key: 'variant',
      values: ['primary', 'grey-900', 'danger', 'success', 'warning'],
    },
  ],
  preview: ({ name, size, variant }) => (
    <Icon name={name} width={size} height={size} variant={variant} />
  ),
  code: codeOf,
  examples: [
    { title: 'Pick one (all built-in icons)', render: () => <PickOne /> },
  ],
};
