import React from 'react';

import { Item, Label, Pressable, themeConfig } from '@tansuk/rott-ui';

import { Bag } from '../../art/Bag';
import { useDemo } from '../../data/store';
import { useText } from '../../i18n/LanguageProvider';
import { useOpen } from '../../navigation/useOpen';
import { itemCount } from './catalog';

/** The badge shows at most this; more reads "9+". */
const MOST = 9;

/**
 * The bag at the top right of the Shop, with the number of items in the cart. It opens Checkout
 * at the cart. The number is part of the button's name for screen readers.
 */
export function CartButton() {
  const t = useText().shop;
  const open = useOpen();
  const items = itemCount(useDemo().state.cart);
  const ink = (themeConfig.colors as Record<string, string>)['grey-900'];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.cart(items)}
      flex={0}
      width={56}
      height={56}
      justifyContentCenter
      alignItemsCenter
      onPress={() => open('Checkout')}
    >
      <Bag color={ink} />
      {items > 0 && (
        <Item
          absolute
          top={6}
          right={6}
          minWidth={20}
          height={20}
          paddingHorizontal={4}
          borderRadius={10}
          backgroundColor="primary"
          justifyContentCenter
          alignItemsCenter
        >
          <Label flex={0} variant="white" fontSize={12} fontFamily="bold">
            {items > MOST ? `${MOST}+` : String(items)}
          </Label>
        </Item>
      )}
    </Pressable>
  );
}
