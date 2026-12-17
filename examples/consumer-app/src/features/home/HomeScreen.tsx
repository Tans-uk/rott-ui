import React from 'react';

import { StyleSheet, useWindowDimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Button, Container, Content, Item, Label } from '@tansuk/rott-ui';
import { version } from '@tansuk/rott-ui/package.json';

import type { TabParamList } from '../../navigation/types';
import { Halves } from '../../ui/Halves';
import { ScreenStatusBar } from '../../ui/ScreenStatusBar';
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
 * The second half. The component pages and their gallery come later; until then it leads to the
 * example apps, which are built from nothing but the library.
 */
function AppsInvite() {
  const navigation = useNavigation<BottomTabNavigationProp<TabParamList>>();

  return (
    <Item paddingHorizontal={20} paddingTop={24} paddingBottom={28} gap={12}>
      <Label
        flex={0}
        variant="grey-900"
        fontFamily="display"
        fontSize={24}
        letterSpacing={-0.6}
        accessibilityRole="header"
      >
        Built from the library
      </Label>
      <Label flex={0} variant="neutral-alpha-900" fontSize={16}>
        Wallet, Shop and Account use nothing but Rott UI components.
      </Label>
      <Item marginTop={4}>
        <Button variant="primary" onPress={() => navigation.navigate('Apps')}>
          Open the example apps
        </Button>
      </Item>
    </Item>
  );
}

/**
 * Components: a dark header with "Rott UI", the version from the library's package.json, and
 * the dog, whose every part is a library component. English only.
 */
export function HomeScreen() {
  return (
    // The Container gives the strip under the status bar the colour of the header.
    <Container noPadding backgroundColor="grey-900">
      <Content
        flex={1}
        scrollEnabled
        noPadding
        backgroundColor="white"
        contentContainerStyle={styles.fill}
        scrollViewProps={{ testID: 'home-scroll' }}
      >
        <Halves first={<DogHalf />} second={<AppsInvite />} />
      </Content>
      <ScreenStatusBar over="dark" />
    </Container>
  );
}
