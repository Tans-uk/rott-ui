import React from 'react';

import {
  Button,
  EmptyState,
  Input,
  Item,
  Label,
  Pressable,
} from '@tansuk/rott-ui';

import { DogFace } from '../../art/DogFace';
import { useOpen } from '../../navigation/useOpen';
import { registry } from '../components/registry';
import {
  categories,
  type Category,
  type ComponentPage,
  type TileTone,
} from '../components/types';
import { EdgeChips } from '../../ui/EdgeChips';
import { matches } from '../../ui/search';
import { FIELD_BORDER } from '../../ui/fieldLabel';
import { DISPLAY_TEXT_LIMIT, NAME_MIN_SCALE } from '../../ui/useLargeText';

export interface GalleryFilters {
  query: string;
  /** `null` is every category. */
  category: Category | null;
}

interface GalleryProps {
  filters: GalleryFilters;
  onFilters(change: Partial<GalleryFilters>): void;
}

type Page = ComponentPage<object>;

/** The name's colour on each tile colour: a pair the spec allows. */
const inkOn: Record<TileTone, 'white' | 'grey-900' | 'primary-800'> = {
  'grey-900': 'white',
  primary: 'white',
  secondary: 'grey-900',
  'grey-100': 'grey-900',
  'primary-100': 'primary-800',
};

/** Whether a page answers to what was typed: by its name or one of its extra words. */
const found = (page: Page, query: string) =>
  [page.name, ...(page.keywords ?? [])].some(word => matches(word, query));

/**
 * A component's tile: the real component, small, under its name. The component cannot be
 * touched and screen readers skip it; the tile is one button named after the component.
 */
function Tile({ page }: { page: Page }) {
  const open = useOpen();
  const { span, tone, render } = page.tile;

  return (
    <Pressable
      testID={`component-tile-${page.name}`}
      accessibilityRole="button"
      accessibilityLabel={page.name}
      flex={span}
      height={span === 2 ? 176 : 152}
      borderRadius={20}
      overflowHidden
      backgroundColor={tone}
      onPress={() => open('Component', { page: page.name })}
    >
      <Item
        testID="component-tile-inside"
        absolute
        top={0}
        left={0}
        right={0}
        bottom={34}
        justifyContentCenter
        alignItemsCenter
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {render()}
      </Item>
      <Label
        absolute
        left={14}
        right={14}
        bottom={11}
        flex={0}
        variant={inkOn[tone]}
        fontFamily="display"
        fontSize={18}
        maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
        letterSpacing={-0.4}
        // A name is one word: in half a row, or with large text, it gets smaller, never broken.
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={NAME_MIN_SCALE}
      >
        {page.name}
      </Label>
    </Pressable>
  );
}

/** Tiles two to a row; a tile of span 2 has a row of its own, and a lone small tile keeps its half. */
function rowsOf(pages: Page[]): Page[][] {
  const rows: Page[][] = [];
  let half: Page | null = null;
  for (const page of pages) {
    if (page.tile.span === 2) {
      rows.push([page]);
    } else if (half) {
      rows.push([half, page]);
      half = null;
    } else {
      half = page;
    }
  }
  if (half) {
    rows.push([half]);
  }

  return rows;
}

/** Nothing matches: the curious dog and a way to clear the search and the category. */
function NoMatch({ onClear }: { onClear(): void }) {
  return (
    <EmptyState
      flex={0}
      paddingVertical={16}
      title={
        <Item flex={0} alignItemsCenter gap={12}>
          <DogFace width={200} mood="curious" testID="gallery-dog" />
          <Label
            flex={0}
            variant="grey-900"
            fontFamily="display"
            fontSize={22}
            maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
            textCenter
            accessibilityRole="header"
          >
            Nothing by that name
          </Label>
          <Button
            variant="primary"
            size={{ width: 'full', height: 'md' }}
            onPress={onClear}
          >
            Clear the search
          </Button>
        </Item>
      }
    />
  );
}

/**
 * The second half of Components: a search, the categories, and a tile for every component page,
 * by category. Only pages that exist have tiles, and a category without one is not shown. It
 * holds no state; the parent keeps the filters, so that they survive a coat or language change.
 */
export function Gallery({ filters, onFilters }: GalleryProps) {
  const { query, category } = filters;
  const pages = registry as Page[];
  const present = categories.filter(c => pages.some(p => p.category === c));
  const shown = pages.filter(
    page =>
      (category === null || page.category === category) && found(page, query),
  );

  return (
    <Item
      flex={0}
      paddingHorizontal={16}
      paddingTop={18}
      paddingBottom={24}
      gap={14}
    >
      <Input
        name="component-search"
        type="default"
        placeholder={`Search ${pages.length} components`}
        accessibilityLabel="Search components"
        autoComplete="off"
        leftIcon={{ name: 'search' }}
        border={FIELD_BORDER}
        value={query}
        onChangeText={text => onFilters({ query: text })}
      />
      <EdgeChips
        testID="component-categories"
        accessibilityLabel="Category"
        items={[
          { value: null, label: 'All' },
          ...present.map(value => ({ value, label: value })),
        ]}
        value={category}
        onChange={value => onFilters({ category: value as Category | null })}
      />
      {present.map(group => {
        const inGroup = shown.filter(page => page.category === group);
        if (inGroup.length === 0) {
          return null;
        }

        return (
          <Item key={group} flex={0} gap={12} paddingTop={6}>
            <Label
              flex={0}
              variant="grey-900"
              fontFamily="display"
              fontSize={24}
              maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
              letterSpacing={-0.6}
              accessibilityRole="header"
            >
              {group}
            </Label>
            {rowsOf(inGroup).map(row => (
              <Item key={row.map(p => p.name).join('-')} flex={0} row gap={10}>
                {row.map(page => (
                  <Tile key={page.name} page={page} />
                ))}
                {row.length === 1 && row[0].tile.span === 1 && (
                  <Item flex={1} />
                )}
              </Item>
            ))}
          </Item>
        );
      })}
      {shown.length === 0 && (
        <NoMatch onClear={() => onFilters({ query: '', category: null })} />
      )}
    </Item>
  );
}
