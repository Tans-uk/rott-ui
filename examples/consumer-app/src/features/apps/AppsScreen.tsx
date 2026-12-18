import React, { useState, type ReactNode } from 'react';

import { StyleSheet } from 'react-native';

import {
  Container,
  Content,
  Icon,
  Item,
  Label,
  Pressable,
  useSafeArea,
} from '@tansuk/rott-ui';

import { DogFace } from '../../art/DogFace';
import { Lead } from '../../art/Lead';
import { Switches } from '../../art/Switches';
import { useOpen } from '../../navigation/useOpen';
import { Halves } from '../../ui/Halves';
import { ScreenStatusBar } from '../../ui/ScreenStatusBar';
import { DISPLAY_TEXT_LIMIT } from '../../ui/useLargeText';

const styles = StyleSheet.create({
  /** The content is at least as tall as the screen, so the blocks can grow into it. */
  fill: { flexGrow: 1 },
});

/** The height a block has on the canvas; a shorter block draws its picture smaller. */
const FULL = 262;

type Ground = 'grey-900' | 'secondary' | 'primary';

/** Each block's colour and the colour of its text and its round arrow, from the spec's pairs. */
const inkOn: Record<Ground, 'white' | 'grey-900'> = {
  'grey-900': 'white',
  secondary: 'grey-900',
  primary: 'white',
};

interface AppBlockProps {
  name: string;
  /** What the app holds, under its name; screen readers hear it as the hint. */
  line: string;
  ground: Ground;
  /** The picture in the top right corner, at a scale that fits the block. */
  art(scale: number): ReactNode;
  /**
   * How far the block reaches up under the status bar, in points. It grows by that much at its
   * top, so its text and its picture stay where they would be below the status bar.
   */
  under?: number;
  onPress(): void;
}

/**
 * One app: a block of its colour, its picture, its name and what it holds, and a round arrow. The
 * whole block is one button. It grows with the room the screen has, and with large text.
 */
function AppBlock({
  name,
  line,
  ground,
  art,
  under = 0,
  onPress,
}: AppBlockProps) {
  const [measured, setHeight] = useState(FULL + under);
  const height = measured - under;
  const ink = inkOn[ground];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityHint={line}
      onPress={onPress}
      onLayout={event => setHeight(event.nativeEvent.layout.height)}
      flexGrow={1}
      backgroundColor={ground}
      overflowHidden
      justifyContentFlexEnd
      alignItemsStretch
      paddingHorizontal={20}
      paddingTop={64}
      paddingBottom={18}
    >
      <Item
        absolute
        right={0}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ top: under }}
      >
        {art(Math.min(1, height / FULL))}
      </Item>
      {/* The status bar's height, in points: the library would scale a size prop. */}
      {under > 0 && (
        <Item testID="under-status-bar" flex={0} style={{ height: under }} />
      )}
      <Item row alignItemsFlexEnd justifyContentSpaceBetween gap={12}>
        <Item flex={1}>
          <Label
            flex={0}
            variant={ink}
            fontFamily="display"
            fontSize={52}
            maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
            letterSpacing={-2.3}
          >
            {name}
          </Label>
          <Label
            flex={0}
            variant={ink}
            fontSize={16}
            fontWeight={600}
            marginTop={8}
          >
            {line}
          </Label>
        </Item>
        <Item
          width={52}
          height={52}
          borderRadius={26}
          backgroundColor={ink}
          justifyContentCenter
          alignItemsCenter
        >
          <Icon
            name="chevron-right"
            width={26}
            height={26}
            strokeWidth={2}
            variant={ground}
          />
        </Item>
      </Item>
    </Pressable>
  );
}

/** Where a picture sits, from the top right corner of its block, as on the canvas. */
const corner = (
  scale: number,
  right: number,
  top: number,
  children: ReactNode,
  rotate = 0,
) => (
  <Item
    absolute
    right={right * scale}
    top={top * scale}
    style={rotate ? { transform: [{ rotate: `${rotate}deg` }] } : undefined}
  >
    {children}
  </Item>
);

/** The first half: Wallet, with the dog, reaching up under the status bar as on the canvas. */
function WalletBlock() {
  const open = useOpen();
  const { top } = useSafeArea();

  return (
    <AppBlock
      name="Wallet"
      line="Send money, freeze a card"
      ground="grey-900"
      under={top}
      art={scale =>
        corner(
          scale,
          -34,
          -26,
          <DogFace width={250 * scale} head={false} />,
          14,
        )
      }
      onPress={() => open('Wallet')}
    />
  );
}

/** The second half: Shop, with the lead, and Account, with its switches. */
function ShopAndAccount() {
  const open = useOpen();

  return (
    <Item flexGrow={2}>
      <AppBlock
        name="Shop"
        line="Fill a cart, check out"
        ground="secondary"
        art={scale => corner(scale, -44, -58, <Lead size={270 * scale} />)}
        onPress={() => open('Shop')}
      />
      <AppBlock
        name="Account"
        line="Sign in, change settings"
        ground="primary"
        art={scale => corner(scale, 18, 26, <Switches scale={scale} />)}
        onPress={() => open('Account')}
      />
      {/* Fills the gap the scroll view shows when it is pulled up past the end. */}
      <Item
        absolute
        bottom={-600}
        left={0}
        right={0}
        height={600}
        backgroundColor="primary"
      />
    </Item>
  );
}

/**
 * Apps: Wallet, Shop and Account, three large blocks that fill the screen between the status bar
 * and the tab bar. With large text they grow and the screen scrolls. English only.
 */
export function AppsScreen() {
  return (
    // No strip under the status bar: the first block reaches up under it, so the dog's ears are
    // not cut at its edge.
    <Container noPadding disableSafeAreaView backgroundColor="grey-900">
      <Content
        flex={1}
        scrollEnabled
        noPadding
        backgroundColor="grey-900"
        contentContainerStyle={styles.fill}
        scrollViewProps={{ testID: 'apps-scroll' }}
      >
        <Halves first={<WalletBlock />} second={<ShopAndAccount />} />
      </Content>
      <ScreenStatusBar over="dark" />
    </Container>
  );
}
