import React from 'react';

import { StyleSheet } from 'react-native';

import { Item, Label, type LabelProps } from '@tansuk/rott-ui';

const styles = StyleSheet.create({
  // In points: the space between the two, and between the lines once the value wraps.
  row: { columnGap: 12, rowGap: 2 },
  value: { marginLeft: 'auto', textAlign: 'right' },
});

/** How one of the two texts is written. */
export type TextLook = Pick<
  LabelProps,
  'fontSize' | 'fontWeight' | 'fontFamily' | 'variant'
>;

const look: TextLook = { fontSize: 'md', fontWeight: 600, variant: 'grey-900' };

interface TitleValueProps {
  title: string;
  value: string;
  titleLook?: TextLook;
  valueLook?: TextLook;
}

/**
 * A name and its value, side by side, the value never cut: where both do not fit on one line, as
 * with large text, the value goes whole to the next line, at the right, and a long name wraps.
 *
 * Made for a `CommonItem`'s title, in place of its `trailingText`, which the library cuts to one
 * line in at most half the row (CommonItem.tsx:323-352): an amount turned into "−$23.4…".
 */
export function TitleValue({
  title,
  value,
  titleLook,
  valueLook,
}: TitleValueProps) {
  return (
    <Item flex={0} row flexWrap="wrap" alignItemsBaseline style={styles.row}>
      <Label testID="row-title" flex={0} {...look} {...titleLook}>
        {title}
      </Label>
      <Label
        testID="row-value"
        flex={0}
        {...look}
        {...valueLook}
        style={styles.value}
      >
        {value}
      </Label>
    </Item>
  );
}
