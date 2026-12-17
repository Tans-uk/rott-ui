import React from 'react';

import { StyleSheet } from 'react-native';

import { Item, Label } from '@tansuk/rott-ui';

const styles = StyleSheet.create({ value: { textAlign: 'right' } });

import { useText } from '../../../i18n/LanguageProvider';

/** A line of the sums, read as one: "Subtotal, $56.00". */
function Row({
  title,
  value,
  strong = false,
}: {
  title: string;
  value: string;
  strong?: boolean;
}) {
  const size = strong ? 18 : 14;
  const font = strong ? 'bold' : 'regular';

  return (
    <Item
      flex={0}
      row
      justifyContentSpaceBetween
      gap={12}
      accessible
      accessibilityLabel={`${title}, ${value}`}
    >
      <Label flex={0} variant="grey-900" fontSize={size} fontFamily={font}>
        {title}
      </Label>
      <Label
        flex={1}
        style={styles.value}
        variant="grey-900"
        fontSize={size}
        fontFamily={font}
      >
        {value}
      </Label>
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
