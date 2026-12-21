import React, { useEffect, useReducer, useRef, useState } from 'react';

import { AccessibilityInfo, StyleSheet, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { useIsFocused } from '@react-navigation/native';
import {
  Badge,
  Button,
  Item,
  Label,
  Pressable,
  themeConfig,
} from '@tansuk/rott-ui';

import { DOG_HEIGHT, DOG_WIDTH, DogFace } from '../../art/DogFace';
import { useOpen } from '../../navigation/useOpen';
import { useReduceMotion } from '../../ui/useReduceMotion';
import { useScreenReader } from '../../ui/useScreenReader';
import { DISPLAY_TEXT_LIMIT, useLargeText } from '../../ui/useLargeText';
import { badgePage } from '../components/pages/Badge';
import { buttonPage } from '../components/pages/Button';
import { pressablePage } from '../components/pages/Pressable';

const styles = StyleSheet.create({
  absolute: { position: 'absolute' },
  clip: { overflow: 'hidden' },
});

/** A part of the dog that can be pressed. */
export type DogPart = 'nose' | 'eye' | 'brow';

export interface DogState {
  /** The part he holds out: the nose, or a part last pressed while he is not at rest. */
  part: DogPart | null;
  /**
   * The part pressed last, which the line below him names and links to. He keeps it when he goes
   * back to rest; only a press on another part replaces it. None before the first press.
   */
  named: DogPart | null;
  /** Each eye, closed by the person. */
  left: boolean;
  right: boolean;
  /** The brows are up. */
  up: boolean;
  /** Both eyes shut for a moment, on their own. Only at rest. */
  blinking: boolean;
}

type DogAction =
  | { type: 'nose' }
  | { type: 'eye'; side: 'left' | 'right' }
  | { type: 'brows' }
  | { type: 'blink'; shut: boolean }
  | { type: 'release' };

const rest: DogState = {
  part: null,
  named: null,
  left: false,
  right: false,
  up: false,
  blinking: false,
};

/**
 * What a press does, as on the canvas. Every press is worked out from the state it finds, so two
 * parts pressed at once, or one pressed again in the middle of its movement, end in one state.
 * The nose is a switch: out, and back to rest, opening both eyes on the way out. Every press names
 * its part. After a while without a press he lets go of everything by himself, but keeps the part
 * he names.
 */
function dogReducer(dog: DogState, action: DogAction): DogState {
  const pressed = { ...dog, blinking: false };
  switch (action.type) {
    case 'nose':
      return dog.part === 'nose'
        ? { ...pressed, part: null, named: 'nose' }
        : {
            ...pressed,
            part: 'nose',
            named: 'nose',
            left: false,
            right: false,
          };
    case 'eye':
      return {
        ...pressed,
        part: 'eye',
        named: 'eye',
        [action.side]: !dog[action.side],
      };
    case 'brows':
      return { ...pressed, part: 'brow', named: 'brow', up: !dog.up };
    case 'release':
      return { ...rest, named: dog.named };
    case 'blink':
      if (action.shut === dog.blinking || (action.shut && dog.part)) {
        return dog;
      }

      return { ...dog, blinking: action.shut };
  }
}

/** What the line below the dog says: `rest` only before the first press. */
export const dogLines: Record<DogPart | 'rest', string> = {
  rest: 'Go on, press the nose',
  nose: 'The nose is a Button',
  eye: 'Each eye is a Pressable',
  brow: 'Brows are Badges',
};

/**
 * The page each part is, as the registry holds it: the link opens a page by the name the page
 * carries, so a renamed page is followed, and a test pins that the registry has these pages.
 */
export const dogPages: Record<DogPart, { name: string }> = {
  nose: buttonPage,
  eye: pressablePage,
  brow: badgePage,
};

/** How long the eyes stay shut in a blink, and the pause before one: a few seconds, never even. */
const BLINK_MS = 140;
export const blinkPause = {
  /** From 2.5 to 6 seconds, drawn anew before each blink. */
  next: () => 2500 + Math.random() * 3500,
};

/**
 * How long he keeps a pressed part, or a part left changed, once nobody presses or touches him:
 * then he lets go and blinks again. The line and its link stay.
 */
export const RELEASE_MS = 5000;

/** Movement, in milliseconds; none when the system asks for reduced motion. */
const EYE_MS = 120;
const PART_MS = 180;
const TONGUE_MS = 220;
const TONGUE_EASING = Easing.bezier(0.22, 1, 0.36, 1);

/** Positions on his face, in the drawing's units (340 × 270), as on the canvas. */
const EYE = { size: 42, shut: 6, top: 76, width: 56, height: 52 };
const EYES = { left: 94, right: 190 };
const BROWS = { left: 90, top: 18, width: 160, height: 60 };
const BROW = { width: 40, left: [104, 200], top: 42, tilt: [-14, 14] };
const NOSE = { left: 136, top: 140, width: 68, height: 52 };
/** How far the tongue hides behind the muzzle at rest. */
const TONGUE_IN = -44;
/** The smallest touch target, in points. */
const TARGET = 44;

/**
 * The link's height, in points: the library scales its own size props to the screen, which would
 * take it under 44 on a phone narrower than its reference.
 */
const linkStyles = StyleSheet.create({
  target: { minHeight: TARGET },
  unseen: { opacity: 0 },
});

/** A touch area of at least 44 points around a part, centred where the part is. */
const target = (
  scale: number,
  left: number,
  top: number,
  width: number,
  height: number,
) => {
  const w = Math.max(TARGET, width * scale);
  const h = Math.max(TARGET, height * scale);

  return {
    left: (left + width / 2) * scale - w / 2,
    top: (top + height / 2) * scale - h / 2,
    width: w,
    height: h,
  };
};

interface EyeProps {
  side: 'left' | 'right';
  shut: boolean;
  /** Looking down at his tongue. */
  down: boolean;
  scale: number;
  duration: number;
  onPress(): void;
  onHold(held: boolean): void;
}

function Eye({ side, shut, down, scale, duration, onPress, onHold }: EyeProps) {
  const colors = themeConfig.colors as Record<string, string>;
  const open = useAnimatedStyle(() => ({
    height: withTiming((shut ? EYE.shut : EYE.size) * scale, { duration }),
  }));
  const gaze = useAnimatedStyle(() => ({
    transform: [{ translateY: withTiming(down ? 5 * scale : 0, { duration }) }],
  }));
  const area = target(scale, EYES[side], EYE.top, EYE.width, EYE.height);
  const unit = (n: number) => n * scale;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${shut ? 'Open' : 'Close'} the ${side} eye`}
      onPress={onPress}
      onPressIn={() => onHold(true)}
      onPressOut={() => onHold(false)}
      justifyContentCenter
      alignItemsCenter
      // In points, as the drawing is: the library scales its own size props to the screen.
      style={[styles.absolute, area]}
    >
      <Animated.View
        testID={`dog-eye-${side}`}
        style={[
          styles.clip,
          {
            width: unit(EYE.size),
            borderRadius: unit(EYE.size / 2),
            backgroundColor: colors.white,
          },
          open,
        ]}
      >
        {/* Laid out from the top: as the eye closes from both sides, the pupil goes first. */}
        <Animated.View
          testID={`dog-pupil-${side}`}
          style={[
            styles.absolute,
            {
              left: unit(10),
              top: unit(11),
              width: unit(22),
              height: unit(22),
              borderRadius: unit(11),
              backgroundColor: colors['grey-900'],
            },
            gaze,
          ]}
        >
          <Item
            backgroundColor="white"
            style={[
              styles.absolute,
              {
                left: unit(12),
                top: unit(2),
                width: unit(7),
                height: unit(7),
                borderRadius: unit(3.5),
              },
            ]}
          />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

function Brow({
  index,
  up,
  scale,
  origin,
  duration,
}: {
  index: 0 | 1;
  up: boolean;
  scale: number;
  /** Where the brows' Pressable starts, in points. */
  origin: { left: number; top: number };
  duration: number;
}) {
  const lift = useAnimatedStyle(() => ({
    transform: [
      { translateY: withTiming(up ? -9 * scale : 0, { duration }) },
      { rotate: `${BROW.tilt[index]}deg` },
    ],
  }));

  return (
    <Animated.View
      testID={`dog-brow-${index === 0 ? 'left' : 'right'}`}
      style={[
        styles.absolute,
        {
          left: BROW.left[index] * scale - origin.left,
          top: BROW.top * scale - origin.top,
        },
        lift,
      ]}
    >
      <Badge
        label=""
        tone="markings"
        size="md"
        shape="pill"
        width={BROW.width * scale}
      />
    </Animated.View>
  );
}

/** The link's box, shared by the link and the room kept for it. */
const linkBox = {
  flex: 0,
  justifyContentCenter: true,
  paddingHorizontal: 16,
  borderRadius: TARGET / 2,
  backgroundColor: 'secondary',
} as const;

const openIt = (
  <Label flex={0} variant="grey-900" fontSize={15} fontFamily="bold">
    Open it
  </Label>
);

/**
 * "Open it": opens the page of the part the line names, once even when tapped twice. It stays
 * until another part is pressed. A finger on it holds the dog, as a finger on one of his parts
 * does, so he does not move while it is pressed.
 */
function PageLink({
  page,
  onHold,
}: {
  page: { name: string };
  onHold(held: boolean): void;
}) {
  const open = useOpen();

  return (
    <Pressable
      testID="dog-link"
      accessibilityRole="link"
      accessibilityLabel={`Open the ${page.name} page`}
      {...linkBox}
      onPress={() => open('Component', { page: page.name })}
      onPressIn={() => onHold(true)}
      onPressOut={() => onHold(false)}
      style={linkStyles.target}
    >
      {openIt}
    </Pressable>
  );
}

/**
 * The room of the link, kept before the first press, when there is none yet: the link's own box,
 * unseen, untouchable and hidden from screen readers. With large text the link stands below the
 * line, and without it the gallery below would move at the first press.
 */
function LinkRoom() {
  return (
    <Item
      testID="dog-link-room"
      {...linkBox}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[linkStyles.target, linkStyles.unseen]}
    >
      {openIt}
    </Item>
  );
}

interface LiveDogProps {
  /**
   * The width he may take, in points, until his own room has been measured; he is never wider
   * than his drawing.
   */
  width: number;
}

/**
 * The dog of the home screen, every part a real library component: the nose a `Button` (ears
 * up, tongue out), each eye a `Pressable` (closes), the brows two `Badge`s on one `Pressable`
 * (rise). The drawing is `DogFace`, in layers, so the parts that move can move on their own.
 * Below him a line names the part pressed last and links to its page; before the first press it
 * invites to press the nose and has no link. After a few seconds without a press or a finger on
 * him he lets go of every part; the line and its link stay until another part is pressed.
 *
 * He is placed in points, not with the library's size props: those scale to the screen (a 402
 * point wide phone makes 340 into 350), while the drawing does not, which put him 5 points left of
 * the middle and his touch areas beside his parts.
 *
 * Movement is Reanimated, short, and starts from wherever the part is, so a press in the middle of
 * a movement turns it round. He blinks every few seconds, irregularly, but not while a part is
 * pressed or held, not with reduced motion, and not while another tab or screen is on top: the
 * timer is cleared then, and when the screen goes.
 */
export function LiveDog({ width: guess }: LiveDogProps) {
  const [room, setRoom] = useState<number | null>(null);
  const width = room ?? guess;
  const [dog, dispatch] = useReducer(dogReducer, rest);
  const [held, setHeld] = useState(0);
  const [blinks, setBlinks] = useState(0);
  const focused = useIsFocused();
  const reduce = useReduceMotion();
  const large = useLargeText();
  const screenReader = useScreenReader();

  const scale = Math.min(width, DOG_WIDTH) / DOG_WIDTH;
  const unit = (n: number) => n * scale;
  // Plain numbers: the animated styles run on the UI thread, where only worklets can be called.
  const partMs = reduce ? 0 : PART_MS;
  const eyeMs = reduce ? 0 : EYE_MS;
  const tongueMs = reduce ? 0 : TONGUE_MS;
  const nose = dog.part === 'nose';

  // Anything left changed goes back by itself after a rest; not while a screen reader is on. Each
  // part is named by what a press on it does ("Put the tongue back"), and a release would change
  // that name under the screen reader's focus, which React Native does not report.
  const changed = dog.part !== null || dog.left || dog.right || dog.up;
  const waiting = changed && held === 0 && focused && !screenReader;
  useEffect(() => {
    if (!waiting) {
      return;
    }
    const release = setTimeout(() => dispatch({ type: 'release' }), RELEASE_MS);

    // A new press is a new state, which starts the rest again.
    return () => clearTimeout(release);
  }, [waiting, dog.part, dog.left, dog.right, dog.up]);

  const resting = dog.part === null && held === 0 && focused && !reduce;
  useEffect(() => {
    if (!resting) {
      dispatch({ type: 'blink', shut: false });

      return;
    }
    let reopen: ReturnType<typeof setTimeout> | undefined;
    const shut = setTimeout(() => {
      dispatch({ type: 'blink', shut: true });
      reopen = setTimeout(() => {
        reopen = undefined;
        dispatch({ type: 'blink', shut: false });
        setBlinks(n => n + 1);
      }, BLINK_MS);
    }, blinkPause.next());

    return () => {
      clearTimeout(shut);
      if (reopen) {
        clearTimeout(reopen);
      }
    };
  }, [resting, blinks]);

  // The line changes only with a press on another part; a screen reader hears it then, not when
  // the screen opens, and not when he lets go by himself, which leaves the line as it is.
  const line = dogLines[dog.named ?? 'rest'];
  const shown = useRef(line);
  useEffect(() => {
    if (shown.current === line) {
      return;
    }
    shown.current = line;
    AccessibilityInfo.announceForAccessibility(line);
  }, [line]);

  const hold = (on: boolean) => setHeld(n => Math.max(0, n + (on ? 1 : -1)));

  const ears = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: withTiming(nose ? -8 * scale : 0, { duration: partMs }),
      },
    ],
  }));
  const tongue = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: withTiming(nose ? 0 : TONGUE_IN * scale, {
          duration: tongueMs,
          easing: TONGUE_EASING,
        }),
      },
    ],
  }));

  const layer: ViewStyle = {
    position: 'absolute',
    left: 0,
    top: 0,
    width: unit(DOG_WIDTH),
    height: unit(DOG_HEIGHT),
  };
  const drawing = (layers: Parameters<typeof DogFace>[0]['layers']) => (
    <DogFace
      testID="live-dog-layer"
      width={unit(DOG_WIDTH)}
      head={false}
      layers={layers}
    />
  );
  const brows = target(scale, BROWS.left, BROWS.top, BROWS.width, BROWS.height);

  return (
    <>
      <Item
        flex={1}
        justifyContentCenter
        alignItemsCenter
        onLayout={event => setRoom(event.nativeEvent.layout.width)}
      >
        <Item
          testID="dog-frame"
          flex={0}
          // In points, as the drawing is. The tongue hangs a little below the drawing.
          style={{ width: unit(DOG_WIDTH), height: unit(DOG_HEIGHT + 6) }}
        >
          <Animated.View testID="dog-ears" style={[layer, ears]}>
            {drawing(['ears'])}
          </Animated.View>
          <Animated.View testID="dog-tongue" style={[layer, tongue]}>
            {drawing(['tongue'])}
          </Animated.View>
          <Item absolute left={0} top={0} pointerEvents="none">
            {drawing(['muzzle'])}
          </Item>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={dog.up ? 'Lower the brows' : 'Raise the brows'}
            onPress={() => dispatch({ type: 'brows' })}
            onPressIn={() => hold(true)}
            onPressOut={() => hold(false)}
            style={[styles.absolute, brows]}
          >
            {/* The Pressable is the control; the Badges inside are its picture. */}
            <Item
              flex={1}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              {([0, 1] as const).map(index => (
                <Brow
                  key={index}
                  index={index}
                  up={dog.up}
                  scale={scale}
                  origin={brows}
                  duration={partMs}
                />
              ))}
            </Item>
          </Pressable>
          {(['left', 'right'] as const).map(side => (
            <Eye
              key={side}
              side={side}
              shut={dog[side] || dog.blinking}
              down={nose}
              scale={scale}
              duration={eyeMs}
              onPress={() => dispatch({ type: 'eye', side })}
              onHold={hold}
            />
          ))}
          <Button
            variant="transparent"
            // Named by what a press does, as the eyes and the brows are.
            accessibilityLabel={nose ? 'Put the tongue back' : 'Press the nose'}
            flex={0}
            onPress={() => dispatch({ type: 'nose' })}
            onPressIn={() => hold(true)}
            onPressOut={() => hold(false)}
            style={[
              styles.absolute,
              target(scale, NOSE.left, NOSE.top, NOSE.width, NOSE.height),
            ]}
          />
        </Item>
      </Item>
      {/*
       * Two lines are kept free, so the dog does not move when the line grows. The link stands
       * beside the line, which wraps in the room left; with large text it goes below, where the
       * line beside it would break its words.
       */}
      <Item
        flex={0}
        row={!large}
        alignItemsCenter={!large}
        alignItemsFlexStart={large}
        gap={12}
        minHeight={64}
        marginTop={6}
      >
        <Label
          testID="dog-line"
          flex={0}
          flexShrink={1}
          variant="white"
          fontFamily="display"
          fontSize={30}
          maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
          letterSpacing={-1}
        >
          {line}
        </Label>
        {dog.named ? (
          <PageLink page={dogPages[dog.named]} onHold={hold} />
        ) : (
          large && <LinkRoom />
        )}
      </Item>
    </>
  );
}
