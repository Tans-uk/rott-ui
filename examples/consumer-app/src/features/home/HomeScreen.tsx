import React from 'react';

import { StyleSheet, useWindowDimensions } from 'react-native';
import {
  useNavigation,
  useRoute,
  type NavigationProp,
  type ParamListBase,
  type RouteProp,
} from '@react-navigation/native';
import { Container, Content, Item, Label } from '@tansuk/rott-ui';
import { version } from '@tansuk/rott-ui/package.json';

import type { TabParamList } from '../../navigation/types';
import { Halves } from '../../ui/Halves';
import { ScreenStatusBar } from '../../ui/ScreenStatusBar';
import { tapsThroughKeyboard } from '../../ui/tapsThroughKeyboard';
import { Gallery, type GalleryFilters } from './Gallery';
import { LiveDog } from './LiveDog';

const styles = StyleSheet.create({
  /** The content is at least as tall as the screen, so the header can grow into it. */
  fill: { flexGrow: 1 },
});

/** The space at the sides of the dark header. */
const SIDE = 20;

/**
 * The first half: the library's name and version, and the dog, who takes the room the screen has.
 * He measures that room himself; the window only gives his first guess.
 */
function DogHalf() {
  const window = useWindowDimensions();

  return (
    <Item
      flexGrow={1}
      backgroundColor="grey-900"
      paddingTop={18}
      paddingHorizontal={SIDE}
      paddingBottom={26}
      borderBottomStartRadius={32}
      borderBottomEndRadius={32}
    >
      {/* Fills the gap the scroll view shows when it is pulled down past the top. */}
      <Item
        absolute
        top={-600}
        left={0}
        right={0}
        height={600}
        backgroundColor="grey-900"
      />
      {/* With large text the version goes below the name rather than being cut beside it. */}
      <Item
        row
        flexWrap="wrap"
        alignItemsCenter
        justifyContentSpaceBetween
        gap={12}
      >
        <Label
          flex={0}
          variant="white"
          fontFamily="display"
          fontSize={22}
          letterSpacing={-0.6}
          accessibilityRole="header"
        >
          Rott UI
        </Label>
        <Label flex={0} variant="grey-100" fontSize={14} fontWeight={600}>
          {`Version ${version}`}
        </Label>
      </Item>
      <LiveDog width={window.width - 2 * SIDE} />
    </Item>
  );
}

/**
 * Components: a dark header with "Rott UI", the version from the library's package.json, and
 * the dog, whose every part is a library component; below, the gallery of component pages.
 * English only. A thin parent: the search and the category live in the tab's params, where they
 * survive a coat or language change. Searching hides the dog, so the results come up to the top.
 */
export function HomeScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const params = useRoute<RouteProp<TabParamList, 'Components'>>().params;
  const filters: GalleryFilters = {
    query: params?.query ?? '',
    category: params?.category ?? null,
  };

  const onFilters = (change: Partial<GalleryFilters>) => {
    const next = { ...filters, ...change };
    navigation.setParams({
      query: next.query,
      category: next.category ?? undefined,
    });
  };

  return (
    // The Container gives the strip under the status bar the colour of the header.
    <Container noPadding backgroundColor="grey-900">
      <Content
        flex={1}
        scrollEnabled
        noPadding
        backgroundColor="white"
        contentContainerStyle={styles.fill}
        // The search is at the top: a tap on a tile or a chip goes through while it has the keyboard.
        scrollViewProps={{ ...tapsThroughKeyboard, testID: 'home-scroll' }}
      >
        <Halves
          first={filters.query.trim() === '' ? <DogHalf /> : null}
          second={<Gallery filters={filters} onFilters={onFilters} />}
        />
      </Content>
      <ScreenStatusBar over="dark" />
    </Container>
  );
}
