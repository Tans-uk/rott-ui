import React, { useState } from 'react';

import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  Button,
  Container,
  Content,
  Item,
  Label,
  Pressable,
  themeConfig,
} from '@tansuk/rott-ui';

import { StepLead } from '../../art/StepLead';
import { useOpen } from '../../navigation/useOpen';
import type { TabParamList } from '../../navigation/types';
import { Halves } from '../../ui/Halves';
import { ScreenStatusBar } from '../../ui/ScreenStatusBar';
import { useScrollPlace } from '../../ui/useScrollPlace';
import { DISPLAY_TEXT_LIMIT } from '../../ui/useLargeText';

type Workflow = 'SendMoney' | 'Checkout' | 'SignIn';
type Ground = 'secondary' | 'grey-900' | 'primary';

/** A workflow's colours: its ground, its text, and the lead, all from the spec's pairs. */
interface Colours {
  ground: Ground;
  ink: 'grey-900' | 'white';
  rope: 'primary' | 'secondary';
}

interface FlowProps {
  name: string;
  route: Workflow;
  colours: Colours;
  /** Each step's name and the components it shows; the last of Send money and Checkout is the result. */
  steps: [title: string, uses: string][];
}

/** A step's height and the space between steps, as on the canvas; text may make a step taller. */
const STEP = 54;
const GAP = 12;
/** How far each step is moved in from the left: the lead swings between the two. */
const INDENT = [4, 28];
/** The radius of a step's number. */
const DOT = 22;

/**
 * One workflow: its name, its numbered steps hanging on a dog lead, and Start. A step opens the
 * workflow at that step, with sensible values in the steps before it; Start opens the first.
 */
function Flow({ name, route, colours, steps }: FlowProps) {
  const open = useOpen();
  const colors = themeConfig.colors as Record<string, string>;
  const { ground, ink, rope } = colours;
  // Where each step lies, once laid out: the lead passes through the real numbers, also with
  // large text. Until then, where the canvas puts them.
  const [rows, setRows] = useState(() =>
    steps.map((_, i) => ({ y: i * (STEP + GAP), height: STEP })),
  );
  const [height, setHeight] = useState(steps.length * (STEP + GAP));
  const place = (i: number, y: number, rowHeight: number) =>
    setRows(current =>
      current[i].y === y && current[i].height === rowHeight
        ? current
        : current.map((row, j) => (j === i ? { y, height: rowHeight } : row)),
    );

  const points = rows.map((row, i) => ({
    x: INDENT[i % 2] + DOT,
    y: row.y + row.height / 2,
  }));
  const last = rows[rows.length - 1];

  return (
    <Item
      backgroundColor={ground}
      paddingTop={22}
      paddingHorizontal={20}
      paddingBottom={20}
    >
      <Label
        flex={0}
        variant={ink}
        fontFamily="display"
        fontSize={38}
        maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
        letterSpacing={-1.3}
        accessibilityRole="header"
      >
        {name}
      </Label>
      <Item
        marginTop={12}
        gap={GAP}
        paddingBottom={GAP}
        onLayout={event => setHeight(event.nativeEvent.layout.height)}
      >
        <StepLead
          points={points}
          end={last.y + last.height}
          width={90}
          height={height}
          rope={colors[rope]}
          clip={colors[ink]}
        />
        {steps.map(([title, uses], i) => (
          <Pressable
            key={title}
            accessibilityRole="button"
            accessibilityLabel={`${name}, step ${i + 1}: ${title}`}
            accessibilityHint={`Shows ${uses}`}
            onPress={() => open(route, { step: i + 1 })}
            onLayout={event =>
              place(
                i,
                event.nativeEvent.layout.y,
                event.nativeEvent.layout.height,
              )
            }
            row
            alignItemsCenter
            gap={14}
            minHeight={STEP}
            marginLeft={INDENT[i % 2]}
          >
            <Item
              width={DOT * 2}
              height={DOT * 2}
              borderRadius={DOT}
              backgroundColor={ink}
              justifyContentCenter
              alignItemsCenter
            >
              <Label
                flex={0}
                variant={ground}
                fontFamily="display"
                fontSize={19}
              >
                {String(i + 1)}
              </Label>
            </Item>
            <Item flex={1}>
              <Label flex={0} variant={ink} fontSize={18} fontWeight={700}>
                {title}
              </Label>
              <Label flex={0} variant={ink} fontSize={14} marginTop={2}>
                {uses}
              </Label>
            </Item>
          </Pressable>
        ))}
      </Item>
      <Item marginTop={2}>
        <Button
          variant={ink}
          color={ground}
          borderRadius={27}
          accessibilityLabel={`Start ${name}`}
          onPress={() => open(route)}
        >
          Start
        </Button>
      </Item>
    </Item>
  );
}

function SendMoneyFlow() {
  return (
    <Flow
      name="Send money"
      route="SendMoney"
      colours={{ ground: 'secondary', ink: 'grey-900', rope: 'primary' }}
      steps={[
        ['Choose who', 'CommonItem and Input'],
        ['Set the amount', 'Input, Chip and Alert'],
        ['Check the details', 'CommonItemGroup'],
        ['Type the code', 'Input and useTimer'],
        ['Payment sent', 'EmptyState and Footer'],
      ]}
    />
  );
}

function CheckoutAndSignIn() {
  return (
    <>
      <Flow
        name="Checkout"
        route="Checkout"
        colours={{ ground: 'grey-900', ink: 'white', rope: 'secondary' }}
        steps={[
          ['Review the cart', 'Icon, Alert and Footer'],
          ['Add an address', 'Input, Modal and ToggleRow'],
          ['Pay', 'CommonItem and Input'],
          ['Order placed', 'EmptyState and Footer'],
        ]}
      />
      <Flow
        name="Sign in"
        route="SignIn"
        colours={{ ground: 'primary', ink: 'white', rope: 'secondary' }}
        steps={[
          ['Enter a number', 'Input and Button'],
          ['Type the code', 'Input and useTimer'],
          ['Say who you are', 'Avatar and ToggleRow'],
        ]}
      />
    </>
  );
}

/**
 * Flows: Send money, Checkout and Sign in, their steps on a dog lead. The workflows open in the
 * chosen language; this tab is English only.
 *
 * How far down the person had scrolled is the tab's route param, written when the finger lifts and
 * again when the glide after it stops, and read once when the tab mounts (`useScrollPlace`). So
 * coming back from a workflow finds Flows where it was, also after a language change inside the
 * workflow remounted everything.
 */
export function FlowsScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<TabParamList>>();
  const route = useRoute<RouteProp<TabParamList, 'Flows'>>();
  const place = useScrollPlace(route.params?.y ?? 0);

  const keepPlace = (event: NativeSyntheticEvent<NativeScrollEvent>) =>
    navigation.setParams({ y: event.nativeEvent.contentOffset.y });

  return (
    // The Container gives the strip under the status bar the colour of the first workflow.
    <Container noPadding backgroundColor="secondary">
      <Content
        flex={1}
        scrollEnabled
        noPadding
        backgroundColor="primary"
        scrollViewProps={{
          testID: 'flows-scroll',
          ...place.props,
          onScrollEndDrag: keepPlace,
          onMomentumScrollEnd: keepPlace,
        }}
      >
        {/* Fills the gap the scroll view shows when it is pulled down past the top. */}
        <Item
          absolute
          top={-600}
          left={0}
          right={0}
          height={600}
          backgroundColor="secondary"
        />
        <Halves first={<SendMoneyFlow />} second={<CheckoutAndSignIn />} />
      </Content>
      <ScreenStatusBar over="light" />
    </Container>
  );
}
