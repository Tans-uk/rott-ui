import React from 'react';

import { StyleSheet } from 'react-native';
import {
  Badge,
  Button,
  Content,
  Footer,
  Icon,
  Item,
  Label,
  Notification,
  Pressable,
  TabWidget,
  themeConfig,
  type IconKeys,
} from '@tansuk/rott-ui';

import { ProductArt } from '../../art/products';
import { EdgeChips } from '../../ui/EdgeChips';
import { DISPLAY_TEXT_LIMIT, useLargeText } from '../../ui/useLargeText';
import { formatShort } from '../../data/money';
import { FREE_DELIVERY_FROM, products, type OptionId } from '../../data/seed';
import { MAX_QUANTITY, quantityIn, useDemo } from '../../data/store';
import { useText } from '../../i18n/LanguageProvider';
import type { ProductId } from '../../navigation/types';
import { productName, productPrice, tileColor } from './catalog';
import { openCart } from './openCart';

const styles = StyleSheet.create({ stretch: { alignSelf: 'stretch' } });

export type ProductTab = 'details' | 'care' | 'delivery';
const tabs: ProductTab[] = ['details', 'care', 'delivery'];

/** What the person has chosen on the page so far. */
export interface ProductChoice {
  option?: OptionId;
  quantity: number;
  tab: ProductTab;
}

interface ProductDetailProps {
  id: ProductId;
  choice: ProductChoice;
  onChoice(change: Partial<ProductChoice>): void;
  onBack(): void;
}

/** A white round control on the drawing, 44 points. */
function RoundButton({
  icon,
  label,
  selected,
  iconVariant,
  onPress,
}: {
  icon: IconKeys;
  label: string;
  selected?: boolean;
  iconVariant: 'grey-900' | 'secondary' | 'grey-200';
  onPress(): void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      flex={0}
      width={44}
      height={44}
      borderRadius={22}
      backgroundColor="white"
      justifyContentCenter
      alignItemsCenter
      onPress={onPress}
    >
      <Icon name={icon} width={22} height={22} variant={iconVariant} />
    </Pressable>
  );
}

/** One less, the number, one more; within 1 and 99. */
function Quantity({
  value,
  onChange,
}: {
  value: number;
  onChange(quantity: number): void;
}) {
  const t = useText().product;
  const step = (icon: IconKeys, label: string, to: number) => {
    const disabled = to < 1 || to > MAX_QUANTITY;

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        flex={0}
        width={44}
        height={44}
        justifyContentCenter
        alignItemsCenter
        onPress={() => onChange(to)}
      >
        <Icon
          name={icon}
          width={20}
          height={20}
          variant={disabled ? 'grey-200' : 'grey-900'}
        />
      </Pressable>
    );
  };

  return (
    <Item
      flex={0}
      row
      alignItemsCenter
      height={56}
      paddingHorizontal={4}
      borderWidth={1}
      borderRadius={8}
      borderColor="grey-200"
    >
      {step('minus', t.less, value - 1)}
      <Label
        flex={0}
        minWidth={24}
        textCenter
        variant="grey-900"
        fontSize={16}
        fontFamily="bold"
        accessibilityLabel={t.quantityIs(value)}
      >
        {String(value)}
      </Label>
      {step('plus', t.more, value + 1)}
    </Item>
  );
}

/**
 * A product's page: its drawing, stock, name and price, the length or size, what to know about
 * it, and the quantity with "Add for $…". Adding puts it in the store's cart and shows the
 * library's toast, which opens the cart when pressed.
 *
 * The back and favourite controls sit at the bottom of the drawing, not at the top as on the
 * canvas: the library's toast appears at the top of the screen, just below the status bar, and
 * cannot be moved, so it would cover them.
 */
export function ProductDetail({
  id,
  choice,
  onChoice,
  onBack,
}: ProductDetailProps) {
  const texts = useText();
  const t = texts.product;
  const { state, run, read } = useDemo();
  const product = products[id];
  const words = texts.seed.product[id];
  const favourite = state.favourites.includes(id);
  const option = choice.option ?? product.choice?.initial;
  // With large text the quantity goes above the button: beside it, the price would be cut.
  const large = useLargeText();

  const copy = {
    details: words.details,
    care: words.care,
    delivery: t.deliveryText(formatShort(FREE_DELIVERY_FROM)),
  }[choice.tab];

  /**
   * Adds the quantity chosen and says what happened, counted on the store's newest data: all of
   * it, only up to the most the cart takes, or nothing because the line is already full.
   */
  const add = () => {
    const before = quantityIn(read().cart, id, option);
    run({ type: 'addToCart', id, option, quantity: choice.quantity });
    const added = quantityIn(read().cart, id, option) - before;

    if (added === 0) {
      Notification.warning(
        t.full(MAX_QUANTITY),
        t.fullText(MAX_QUANTITY),
        openCart,
      );
    } else if (added < choice.quantity) {
      Notification.success(
        t.addedSome(added),
        t.limitText(MAX_QUANTITY),
        openCart,
      );
    } else {
      Notification.success(t.added, t.addedText, openCart);
    }
  };

  return (
    <>
      <Content flex={1} scrollEnabled noPadding backgroundColor="white">
        <Item
          flex={0}
          height={336}
          overflowHidden
          backgroundColor={tileColor[id]}
          justifyContentCenter
          alignItemsCenter
        >
          <ProductArt id={id} size={id === 'lead' ? 330 : 240} />
          <Item
            absolute
            left={8}
            right={8}
            bottom={12}
            row
            justifyContentSpaceBetween
          >
            <RoundButton
              icon="chevron-left"
              label={t.back}
              iconVariant="grey-900"
              onPress={onBack}
            />
            <RoundButton
              icon="star-fill"
              label={t.favourite}
              selected={favourite}
              iconVariant={favourite ? 'secondary' : 'grey-200'}
              onPress={() => run({ type: 'toggleFavourite', id })}
            />
          </Item>
        </Item>
        <Item
          flex={0}
          paddingHorizontal={16}
          paddingTop={20}
          paddingBottom={24}
          gap={16}
        >
          <Item flex={0} gap={8}>
            {/* The badges wrap with large text rather than cutting their words. */}
            <Item flex={0} row flexWrap="wrap" gap={6}>
              {product.stock === 'few' ? (
                <Badge label={t.fewLeft} tone="warning" />
              ) : (
                <Badge label={t.inStock} tone="success" />
              )}
              <Badge label={t.shipsTomorrow} tone="neutral" />
            </Item>
            <Item flex={0} row alignItemsFlexEnd gap={12}>
              {/* The name wraps; the price beside it stays whole. */}
              <Label
                flexShrink={1}
                variant="grey-900"
                fontFamily="display"
                fontSize={38}
                maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
                letterSpacing={-1.5}
                accessibilityRole="header"
              >
                {productName(texts, id)}
              </Label>
              <Label
                flex={0}
                variant="grey-900"
                fontFamily="display"
                fontSize={38}
                maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
                letterSpacing={-1.5}
              >
                {productPrice(id)}
              </Label>
            </Item>
          </Item>
          {product.choice && (
            <Item flex={0} gap={6}>
              <Label
                flex={0}
                variant="grey-900"
                fontSize={14}
                fontFamily="semiBold"
              >
                {product.choice.kind === 'length' ? t.length : t.size}
              </Label>
              <EdgeChips
                accessibilityLabel={
                  product.choice.kind === 'length' ? t.length : t.size
                }
                items={product.choice.options.map(value => ({
                  value,
                  label: texts.seed.option[value],
                }))}
                value={option ?? null}
                onChange={value => onChoice({ option: value as OptionId })}
              />
            </Item>
          )}
          <TabWidget
            flex={0}
            variant="segmented"
            titles={[t.details, t.care, t.delivery]}
            index={tabs.indexOf(choice.tab)}
            onTabChange={index => onChoice({ tab: tabs[index] })}
          />
          <Label flex={0} minHeight={72} variant="grey-900" fontSize={16}>
            {copy}
          </Label>
        </Item>
      </Content>
      <Footer
        flex={0}
        minHeight={0}
        row={!large}
        alignItemsCenter
        gap={12}
        paddingTop={16}
        paddingHorizontal={16}
        backgroundColor="white"
        borderTopWidth={1}
        borderTopColor={
          (themeConfig.colors as Record<string, string>)['neutral-alpha-200']
        }
      >
        <Quantity
          value={choice.quantity}
          onChange={quantity => onChoice({ quantity })}
        />
        <Item flex={large ? 0 : 1} style={large ? styles.stretch : undefined}>
          <Button variant="primary" size="full" onPress={add}>
            {t.add(formatShort(product.price * choice.quantity))}
          </Button>
        </Item>
      </Footer>
    </>
  );
}
