import React from 'react';

import {
  useNavigation,
  useRoute,
  type NavigationProp,
  type ParamListBase,
  type RouteProp,
} from '@react-navigation/native';
import { Container } from '@tansuk/rott-ui';

import type { RootStackParamList } from '../../navigation/types';
import { ScreenStatusBar } from '../../ui/ScreenStatusBar';
import { tileColor } from './catalog';
import { ProductDetail, type ProductChoice } from './ProductDetail';

/**
 * A product's own page. A thin parent: the chosen option, quantity and tab live in the route's
 * params, where they survive a coat or language change, and the detail draws from them alone.
 */
export function ProductScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { id, option, quantity, tab } =
    useRoute<RouteProp<RootStackParamList, 'Product'>>().params;
  const choice: ProductChoice = {
    option,
    quantity: quantity ?? 1,
    tab: tab ?? 'details',
  };

  return (
    // The Container gives the strip under the status bar the colour of the drawing.
    <Container noPadding backgroundColor={tileColor[id]}>
      <ProductDetail
        id={id}
        choice={choice}
        onChoice={change => navigation.setParams(change)}
        onBack={() => navigation.goBack()}
      />
      <ScreenStatusBar over="light" />
    </Container>
  );
}
