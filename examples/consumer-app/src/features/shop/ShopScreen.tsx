import React from 'react';

import {
  useNavigation,
  useRoute,
  type NavigationProp,
  type ParamListBase,
  type RouteProp,
} from '@react-navigation/native';
import { Container, Header } from '@tansuk/rott-ui';

import { useText } from '../../i18n/LanguageProvider';
import type { RootStackParamList } from '../../navigation/types';
import { useOpen } from '../../navigation/useOpen';
import { ScreenStatusBar } from '../../ui/ScreenStatusBar';
import { CartButton } from './CartButton';
import { ShopList, type ShopFilters } from './ShopList';

/**
 * The Shop: a white header with the way back to the apps and the cart, and the list. A thin
 * parent: the search and the category live in the route's params, where they survive a coat or
 * language change, and the list draws from them alone.
 */
export function ShopScreen() {
  const texts = useText();
  const open = useOpen();
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const params = useRoute<RouteProp<RootStackParamList, 'Shop'>>().params;
  const filters: ShopFilters = {
    query: params?.query ?? '',
    category: params?.category ?? null,
  };

  const onFilters = (change: Partial<ShopFilters>) => {
    const next = { ...filters, ...change };
    navigation.setParams({
      query: next.query,
      category: next.category ?? undefined,
    });
  };

  return (
    // The Container gives the strip under the status bar the colour of the header.
    <Container noPadding backgroundColor="white">
      <Header
        backgroundColor="white"
        paddingHorizontal={8}
        title={texts.screens.Shop}
        leftIcon={{
          name: 'remove-big',
          width: 22,
          height: 22,
          alignItemsCenter: true,
          accessibilityLabel: texts.shop.backToApps,
          onPress: () => open('Tabs', { screen: 'Apps' }),
        }}
        rightElement={<CartButton />}
      />
      <ShopList
        filters={filters}
        onFilters={onFilters}
        onOpen={id => open('Product', { id })}
      />
      <ScreenStatusBar over="light" />
    </Container>
  );
}
