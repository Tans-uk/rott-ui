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
import { useReduceMotion } from '../../ui/useReduceMotion';

const styles = StyleSheet.create({
  absolute: { position: 'absolute' },
  clip: { overflow: 'hidden' },
});

/** The part that was pressed last, which the line below the dog names. */
export type DogPart = 'nose' | 'eye' | 'brow';

export interface DogState {
  part: DogPart | null;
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
  | { type: 'blink'; shut: boolean };

const rest: DogState = {
  part: null,
  left: false,
  right: false,
  up: false,
  blinking: false,
};

/**
 * What a press does, as on the canvas. Every press is worked out from the state it finds, so two
 * parts pressed at once, or one pressed again in the middle of its movement, end in one state.
 * The nose is a switch: out, and back to rest, opening both eyes on the way out.
 */
function dogReducer(dog: DogState, action: DogAction): DogState {
  switch (action.type) {
    case 'nose':
      return dog.part === 'nose'
        ? { ...dog, part: null, blinking: false }
        : { ...dog, part: 'nose', left: false, right: false, blinking: false };
    case 'eye':
      return {
        ...dog,
        part: 'eye',
        [action.side]: !dog[action.side],
        blinking: false,
      };
    case 'brows':
      return { ...dog, part: 'brow', up: !dog.up, blinking: false };
    case 'blink':
      if (action.shut === dog.blinking || (action.shut && dog.part)) {
        return dog;
      }

      return { ...dog, blinking: action.shut };
  }
}

/** What the line below the dog says. */
export const dogLines: Record<DogPart | 'rest', string> = {
  rest: 'Go on, press the nose',
  nose: 'The nose is a Button',
  eye: 'Each eye is a Pressable',
  brow: 'Brows are Badges',
};

/** How long the eyes stay shut in a blink, and the pause before one: a few seconds, never even. */
const BLINK_MS = 140;
export const blinkPause = {
  /** From 2.5 to 6 seconds, drawn anew before each blink. */
  next: () => 2500 + Math.random() * 3500,
};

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
      absolute
      {...area}
      justifyContentCenter
      alignItemsCenter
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
            absolute
            left={unit(12)}
            top={unit(2)}
            width={unit(7)}
            height={unit(7)}
            borderRadius={unit(3.5)}
            backgroundColor="white"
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

interface LiveDogProps {
  /** The width he may take, in points; he is never wider than his drawing. */
  width: number;
}

/**
 * The dog of the home screen, every part a real library component: the nose a `Button` (ears
 * up, tongue out), each eye a `Pressable` (closes), the brows two `Badge`s on one `Pressable`
 * (rise). The drawing is `DogFace`, in layers, so the parts that move can move on their own.
 * Below him a line names the part pressed last; at rest it invites to press the nose. It has no
 * link while the component pages do not exist.
 *
 * Movement is Reanimated, short, and starts from wherever the part is, so a press in the middle of
 * a movement turns it round. He blinks every few seconds, irregularly, but not while a part is
 * pressed or held, not with reduced motion, and not while another tab or screen is on top: the
 * timer is cleared then, and when the screen goes.
 */
export function LiveDog({ width }: LiveDogProps) {
  const [dog, dispatch] = useReducer(dogReducer, rest);
  const [held, setHeld] = useState(0);
  const [blinks, setBlinks] = useState(0);
  const focused = useIsFocused();
  const reduce = useReduceMotion();

  const scale = Math.min(width, DOG_WIDTH) / DOG_WIDTH;
  const unit = (n: number) => n * scale;
  // Plain numbers: the animated styles run on the UI thread, where only worklets can be called.
  const partMs = reduce ? 0 : PART_MS;
  const eyeMs = reduce ? 0 : EYE_MS;
  const tongueMs = reduce ? 0 : TONGUE_MS;
  const nose = dog.part === 'nose';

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

  // The line changes with the part; a screen reader hears it then, not when the screen opens.
  const line = dogLines[dog.part ?? 'rest'];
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
      <Item flex={1} justifyContentCenter alignItemsCenter>
        <Item
          flex={0}
          // The tongue hangs a little below the drawing.
          width={unit(DOG_WIDTH)}
          height={unit(DOG_HEIGHT + 6)}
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
            absolute
            {...brows}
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
            accessibilityLabel="Press the nose"
            accessibilityState={{ selected: nose }}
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
      <Label
        testID="dog-line"
        flex={0}
        variant="white"
        fontFamily="display"
        fontSize={30}
        letterSpacing={-1}
        // Two lines are kept free, so the dog does not move when the line grows.
        minHeight={64}
        marginTop={6}
      >
        {line}
      </Label>
    </>
  );
}
