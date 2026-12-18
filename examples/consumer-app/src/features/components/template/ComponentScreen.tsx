import React from 'react';

import { StyleSheet } from 'react-native';
import {
  useNavigation,
  useRoute,
  type NavigationProp,
  type ParamListBase,
  type RouteProp,
} from '@react-navigation/native';
import { Container, Content } from '@tansuk/rott-ui';

import type { RootStackParamList } from '../../../navigation/types';
import { Halves } from '../../../ui/Halves';
import { ScreenStatusBar } from '../../../ui/ScreenStatusBar';
import { tapsThroughKeyboard } from '../../../ui/tapsThroughKeyboard';
import { pageNamed } from '../registry';
import type { ComponentPage } from '../types';
import { CodeHalf, PreviewHalf } from './PageParts';
import { useHidePageToasts } from './pageToasts';

const styles = StyleSheet.create({
  /** The content is at least as tall as the screen, so the white reaches the bottom. */
  fill: { flexGrow: 1 },
});

/**
 * A component page, drawn from its definition in the registry. A thin parent: what the controls
 * are set to lives in the route's params, where it survives a coat or language change, and both
 * halves draw from it alone.
 */
export function ComponentScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const params = useRoute<RouteProp<RootStackParamList, 'Component'>>().params;
  // A page's state is its own; the registry holds pages of every state.
  const page = pageNamed(params.page) as ComponentPage<object> | undefined;
  // The toasts the page showed go with it.
  useHidePageToasts();

  if (!page) {
    return null;
  }

  const state = { ...page.initial, ...params.state };
  const set = (next: Partial<object>) =>
    navigation.setParams({ state: { ...state, ...next } });

  return (
    // The Container gives the strip under the status bar the colour of the header.
    <Container noPadding backgroundColor="grey-900">
      <Content
        flex={1}
        scrollEnabled
        noPadding
        backgroundColor="white"
        contentContainerStyle={styles.fill}
        // A preview may hold a text field (Input, FormContainer) above the controls and the code.
        scrollViewProps={{ ...tapsThroughKeyboard, testID: 'component-scroll' }}
      >
        <Halves
          first={<PreviewHalf page={page} state={state} set={set} />}
          second={<CodeHalf page={page} state={state} />}
        />
      </Content>
      <ScreenStatusBar over="dark" />
    </Container>
  );
}
