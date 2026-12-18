import React from 'react';

import {
  Badge,
  Button,
  ChipGroup,
  Content,
  EmptyState,
  Input,
  Item,
  Label,
  Pressable,
} from '@tansuk/rott-ui';

import { Lead } from '../../art/Lead';
import { ProductArt } from '../../art/products';
import { DogFace } from '../../art/DogFace';
import {
  categories,
  productIds,
  products,
  type Category,
} from '../../data/seed';
import { useText } from '../../i18n/LanguageProvider';
import type { ProductId } from '../../navigation/types';
import { FIELD_BORDER } from '../../ui/fieldLabel';
import { matches } from '../../ui/search';
import { productName, productPrice, tileColor } from './catalog';
import { tapsThroughKeyboard } from '../../ui/tapsThroughKeyboard';
import { DISPLAY_TEXT_LIMIT, useSmallButtonWidth } from '../../ui/useLargeText';

export interface ShopFilters {
  query: string;
  /** `null` is everything. */
  category: Category | null;
}

interface ShopListProps {
  filters: ShopFilters;
  onFilters(change: Partial<ShopFilters>): void;
  onOpen(id: ProductId): void;
}

/** A tile's name for screen readers: what it is, what it costs, and "New". */
function useTileLabel(id: ProductId) {
  const texts = useText();

  return [
    productName(texts, id),
    productPrice(id),
    products[id].isNew ? texts.shop.isNew : null,
  ]
    .filter(Boolean)
    .join(', ');
}

/** The lead across the whole width, on the coat's tan, with its name large. */
function LeadTile({ onOpen }: { onOpen(id: ProductId): void }) {
  const texts = useText();

  return (
    <Pressable
      testID="product-tile-lead"
      accessibilityRole="button"
      accessibilityLabel={useTileLabel('lead')}
      flex={0}
      height={208}
      overflowHidden
      backgroundColor={tileColor.lead}
      onPress={() => onOpen('lead')}
    >
      <Item absolute right={-24} top={-26}>
        <Lead size={262} />
      </Item>
      <Label
        absolute
        top={16}
        left={16}
        flex={0}
        variant="grey-900"
        fontSize={18}
        fontFamily="extraBold"
      >
        {productPrice('lead')}
      </Label>
      <Label
        absolute
        left={16}
        bottom={16}
        flex={0}
        variant="grey-900"
        fontFamily="display"
        fontSize={42}
        maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
        letterSpacing={-1.7}
      >
        {texts.seed.product.lead.hero}
      </Label>
    </Pressable>
  );
}

/** A product in the grid: its drawing on its colour, the name and the price. */
function Tile({ id, onOpen }: { id: ProductId; onOpen(id: ProductId): void }) {
  const texts = useText();

  return (
    <Pressable
      testID={`product-tile-${id}`}
      accessibilityRole="button"
      accessibilityLabel={useTileLabel(id)}
      flex={1}
      gap={8}
      onPress={() => onOpen(id)}
    >
      <Item
        flex={0}
        height={150}
        borderRadius={12}
        backgroundColor={tileColor[id]}
        justifyContentCenter
        alignItemsCenter
      >
        <ProductArt id={id} size={104} />
        {products[id].isNew && (
          <Item absolute top={8} left={8}>
            <Badge label={texts.shop.isNew} tone="primary" appearance="solid" />
          </Item>
        )}
      </Item>
      <Item flex={0}>
        <Label flex={0} variant="grey-900" fontSize={15} fontFamily="semiBold">
          {productName(texts, id)}
        </Label>
        <Label flex={0} variant="neutral-alpha-900" fontSize={15} marginTop={2}>
          {productPrice(id)}
        </Label>
      </Item>
    </Pressable>
  );
}

/** Nothing matches: the curious dog and a way to clear the search and the category. */
function NoMatch({ onClear }: { onClear(): void }) {
  const t = useText().shop;
  const buttonWidth = useSmallButtonWidth();

  return (
    <EmptyState
      flex={0}
      paddingVertical={40}
      title={
        <Item flex={0} alignItemsCenter gap={12}>
          <DogFace width={230} mood="curious" />
          <Label
            flex={0}
            variant="grey-900"
            fontFamily="display"
            fontSize={28}
            maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
            letterSpacing={-0.8}
            textCenter
            accessibilityRole="header"
          >
            {t.nothing}
          </Label>
          <Label flex={0} variant="grey-900" fontSize={16} textCenter>
            {t.nothingText}
          </Label>
          <Button
            variant="primary"
            size={{ width: buttonWidth, height: 'md' }}
            onPress={onClear}
          >
            {t.clear}
          </Button>
        </Item>
      }
    />
  );
}

/** Pairs of tiles, two to a row; an odd one out keeps its half. */
const rowsOf = (ids: ProductId[]) =>
  Array.from({ length: Math.ceil(ids.length / 2) }, (_, i) =>
    ids.slice(i * 2, i * 2 + 2),
  );

/**
 * The Shop's list: search, categories and the products, the lead first and across the width.
 * It holds no state; the parent keeps the filters, so that it can stand beside a product page.
 */
export function ShopList({ filters, onFilters, onOpen }: ShopListProps) {
  const texts = useText();
  const t = texts.shop;
  const { query, category } = filters;

  const shown = productIds.filter(
    id =>
      (category === null || products[id].category === category) &&
      matches(productName(texts, id), query),
  );
  const grid = shown.filter(id => id !== 'lead');

  return (
    // The side space is on the parts inside the scroll view, not on the scroll view: the lead and
    // the chips reach the screen's edges, as on the canvas.
    // The search is above the products: a tap on one goes through while the search has the keyboard.
    <Content
      flex={1}
      scrollEnabled
      noPadding
      gap={16}
      backgroundColor="white"
      scrollViewProps={tapsThroughKeyboard}
    >
      <Item flex={0} paddingHorizontal={16} paddingTop={4}>
        <Input
          name="search"
          type="default"
          placeholder={t.search}
          accessibilityLabel={t.search}
          autoComplete="off"
          leftIcon={{ name: 'search' }}
          border={FIELD_BORDER}
          value={query}
          onChangeText={text => onFilters({ query: text })}
        />
      </Item>
      <ChipGroup
        contentPaddingHorizontal={16}
        accessibilityLabel={t.category}
        items={[
          { value: null, label: t.everything },
          ...categories.map(value => ({
            value,
            label: texts.seed.category[value],
          })),
        ]}
        value={category}
        onChange={value => onFilters({ category: value as Category | null })}
      />
      {shown.includes('lead') && <LeadTile onOpen={onOpen} />}
      <Item flex={0} paddingHorizontal={16} paddingBottom={24}>
        {grid.length > 0 && (
          <Item flex={0} gap={20}>
            {rowsOf(grid).map(row => (
              <Item key={row.join('-')} flex={0} row gap={12}>
                {row.map(id => (
                  <Tile key={id} id={id} onOpen={onOpen} />
                ))}
                {row.length === 1 && <Item flex={1} />}
              </Item>
            ))}
          </Item>
        )}
        {shown.length === 0 && (
          <NoMatch onClear={() => onFilters({ query: '', category: null })} />
        )}
      </Item>
    </Content>
  );
}
