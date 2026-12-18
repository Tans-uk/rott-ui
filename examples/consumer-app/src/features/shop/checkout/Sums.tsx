import React from 'react';

import { Item } from '@tansuk/rott-ui';

import { useText } from '../../../i18n/LanguageProvider';
import { TitleValue, type TextLook } from '../../../ui/TitleValue';

/**
 * A line of the sums, read as one: "Subtotal, $56.00". The value stays whole: with large text it
 * goes to the next line rather than being pushed out of the card.
 */
function Row({
  title,
  value,
  strong = false,
}: {
  title: string;
  value: string;
  strong?: boolean;
}) {
  const look: TextLook = {
    fontSize: strong ? 18 : 14,
    fontFamily: strong ? 'bold' : 'regular',
    fontWeight: undefined,
  };

  return (
    <Item flex={0} accessible accessibilityLabel={`${title}, ${value}`}>
      <TitleValue
        title={title}
        value={value}
        titleLook={look}
        valueLook={look}
      />
    </Item>
  );
}

/** A white card of sums: the rows, a line, and the total in bold. */
export function Sums({
  rows,
  total,
}: {
  rows: { title: string; value: string }[];
  total: string;
}) {
  const t = useText().checkout;

  return (
    <Item
      flex={0}
      gap={12}
      paddingHorizontal={16}
      paddingVertical={16}
      borderRadius={12}
      backgroundColor="white"
    >
      {rows.map(row => (
        <Row key={row.title} {...row} />
      ))}
      <Item flex={0} height={1} backgroundColor="neutral-alpha-200" />
      <Row title={t.total} value={total} strong />
    </Item>
  );
}
