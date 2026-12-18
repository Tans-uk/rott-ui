import React from 'react';

import {
  Alert,
  Button,
  EmptyState,
  Icon,
  Item,
  Label,
  Pressable,
  type IconKeys,
} from '@tansuk/rott-ui';

import { ProductArt } from '../../../art/products';
import { DogFace } from '../../../art/DogFace';
import { formatMoney } from '../../../data/money';
import type { CartLine } from '../../../data/seed';
import { cartTotals, MAX_QUANTITY, useDemo } from '../../../data/store';
import { useText } from '../../../i18n/LanguageProvider';
import { lineOption, productName, productPrice, tileColor } from '../catalog';
import { Sums } from './Sums';
import { DISPLAY_TEXT_LIMIT, useSmallButtonWidth } from '../../../ui/useLargeText';

/** A control of 44 points with an icon. */
function StepButton({
  icon,
  label,
  disabled = false,
  onPress,
}: {
  icon: IconKeys;
  label: string;
  disabled?: boolean;
  onPress(): void;
}) {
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
      onPress={onPress}
    >
      <Icon
        name={icon}
        width={20}
        height={20}
        variant={disabled ? 'grey-200' : 'grey-900'}
      />
    </Pressable>
  );
}

/** A line of the cart: the drawing, name, length or size, price, and the quantity. */
function Line({ line, last }: { line: CartLine; last: boolean }) {
  const texts = useText();
  const t = texts.checkout;
  const { dispatch } = useDemo();
  const name = productName(texts, line.id);
  const option = lineOption(texts, line);
  const setQuantity = (quantity: number) =>
    dispatch({
      type: 'setQuantity',
      id: line.id,
      option: line.option,
      quantity,
    });

  return (
    <Item
      flex={0}
      row
      alignItemsCenter
      gap={12}
      paddingVertical={12}
      paddingLeft={12}
      paddingRight={4}
      borderBottomWidth={last ? 0 : 1}
      borderColor="neutral-alpha-200"
    >
      <Item
        flex={1}
        row
        alignItemsCenter
        gap={12}
        accessible
        accessibilityLabel={t.line(
          name,
          option,
          productPrice(line.id),
          line.quantity,
        )}
      >
        <Item
          flex={0}
          width={72}
          height={72}
          borderRadius={10}
          backgroundColor={tileColor[line.id]}
          justifyContentCenter
          alignItemsCenter
        >
          <ProductArt id={line.id} size={56} />
        </Item>
        <Item flex={1}>
          <Label
            flex={0}
            variant="grey-900"
            fontSize={16}
            fontFamily="semiBold"
          >
            {name}
          </Label>
          {option && (
            <Label
              flex={0}
              variant="neutral-alpha-900"
              fontSize={14}
              marginTop={2}
            >
              {option}
            </Label>
          )}
          <Label
            flex={0}
            variant="grey-900"
            fontSize={16}
            fontFamily="bold"
            marginTop={4}
          >
            {productPrice(line.id)}
          </Label>
        </Item>
      </Item>
      <Item flex={0} row alignItemsCenter>
        <StepButton
          icon="minus"
          label={t.less(name)}
          onPress={() => setQuantity(line.quantity - 1)}
        />
        <Label
          flex={0}
          minWidth={20}
          textCenter
          variant="grey-900"
          fontSize={16}
          fontFamily="bold"
          importantForAccessibility="no"
          accessibilityElementsHidden
        >
          {String(line.quantity)}
        </Label>
        <StepButton
          icon="plus"
          label={t.more(name)}
          disabled={line.quantity >= MAX_QUANTITY}
          onPress={() => setQuantity(line.quantity + 1)}
        />
      </Item>
    </Item>
  );
}

/** No lines: the sad dog and the way back to the Shop. */
function EmptyCart({ onShop }: { onShop(): void }) {
  const t = useText().checkout;
  const buttonWidth = useSmallButtonWidth();

  return (
    <EmptyState
      flex={1}
      paddingVertical={24}
      title={
        <Item flex={0} alignItemsCenter gap={12}>
          <DogFace width={230} mood="sad" />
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
            {t.empty}
          </Label>
          <Button
            variant="primary"
            size={{ width: buttonWidth, height: 'md' }}
            onPress={onShop}
          >
            {t.backToShop}
          </Button>
        </Item>
      }
    />
  );
}

/**
 * Step 1, the cart: the store's lines with their quantities, the subtotal, delivery (free from
 * $50, otherwise $5) and the total, and how much more makes delivery free. An empty cart costs
 * nothing and offers the way back to the Shop. The cart half of Checkout: it reads the store only.
 */
export function CartStep({ onShop }: { onShop(): void }) {
  const t = useText().checkout;
  const { cart } = useDemo().state;
  const totals = cartTotals(cart);

  if (cart.length === 0) {
    return <EmptyCart onShop={onShop} />;
  }

  return (
    <>
      <Item flex={0} borderRadius={12} backgroundColor="white" overflowHidden>
        {cart.map((line, i) => (
          <Line
            key={`${line.id}-${line.option ?? ''}`}
            line={line}
            last={i === cart.length - 1}
          />
        ))}
      </Item>
      <Sums
        rows={[
          { title: t.subtotal, value: formatMoney(totals.subtotal) },
          {
            title: t.delivery,
            value:
              totals.delivery === 0 ? t.free : formatMoney(totals.delivery),
          },
        ]}
        total={formatMoney(totals.total)}
      />
      {totals.toFreeDelivery > 0 && (
        <Alert
          size="full"
          appearance="soft"
          tone="primary"
          leftIcon={{ name: 'fast-delivery' }}
          text={t.toFree(formatMoney(totals.toFreeDelivery))}
        />
      )}
    </>
  );
}
