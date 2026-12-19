/**
 * The Components tab: the header with the library's name and version, and the dog, whose nose,
 * eyes and brows are the library's own Button, Pressables and Badges.
 *
 * @format
 */

import fs from 'fs';
import path from 'path';

import React from 'react';
import { AccessibilityInfo } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as Reanimated from 'react-native-reanimated';
import { Badge, Button, Pressable } from '@tansuk/rott-ui';

import App, { AppContent, AppProviders } from '../App';
import { navigationRef } from '../src/navigation';
import { pageNamed, registry } from '../src/features/components/registry';
import { styleOf } from '../test-utils/edges';
import { textPairs } from '../test-utils/pairs';
import { useCoat } from '../src/theme/CoatProvider';
import { useLanguage } from '../src/i18n/LanguageProvider';
import { coatNames } from '../src/theme/coats';
import {
  blinkPause,
  dogPages,
  RELEASE_MS,
  type DogPart,
} from '../src/features/home/LiveDog';

let coat: ReturnType<typeof useCoat> | undefined;
let language: ReturnType<typeof useLanguage> | undefined;
const Probe = () => {
  coat = useCoat();
  language = useLanguage();

  return null;
};
const renderApp = () =>
  render(
    <AppProviders>
      <Probe />
      <AppContent />
    </AppProviders>,
  );

const button = (name: string) => screen.getByRole('button', { name });
const line = () => screen.getByTestId('dog-line');
/** The drawings are hidden from screen readers, so they are looked up among hidden elements. */
const seen = { includeHiddenElements: true };
const part = (testID: string) => screen.getByTestId(testID, seen);
const translateY = (testID: string) => {
  const transform = styleOf(part(testID)).transform as
    | { translateY?: number }[]
    | undefined;

  return transform?.find(t => 'translateY' in t)?.translateY ?? 0;
};
const eyeHeight = (side: 'left' | 'right') =>
  styleOf(part(`dog-eye-${side}`)).height;
const OPEN = 42;
const CLOSED = 6;
const eyesOpen = () =>
  eyeHeight('left') === OPEN && eyeHeight('right') === OPEN;
const eyesClosed = () =>
  eyeHeight('left') === CLOSED && eyeHeight('right') === CLOSED;

/** Turns the system's reduced motion on for the screens drawn from now on. */
const reduceMotion = () =>
  jest
    .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
    .mockResolvedValue(true);

/** Draws the app and lets the reduce-motion setting arrive: it is read asynchronously. */
const renderSettled = async () => {
  render(<App />);
  await act(async () => {});
};

/** Moves the clock in small steps and says whether the eyes were ever seen closed. */
const blinkedWithin = (ms: number) => {
  let closed = false;
  for (let passed = 0; passed < ms; passed += 50) {
    act(() => jest.advanceTimersByTime(50));
    closed = closed || eyeHeight('left') === CLOSED;
  }

  return closed;
};

afterEach(() => {
  // React Native's own mock: restoring a spy on it does not undo the answer it was given.
  jest
    .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
    .mockResolvedValue(false);
  jest
    .spyOn(AccessibilityInfo, 'isScreenReaderEnabled')
    .mockResolvedValue(false);
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe('the header', () => {
  it('shows the version of the library package, read from its package.json', () => {
    const root = path.resolve(__dirname, '../../../package.json');
    const { version } = JSON.parse(fs.readFileSync(root, 'utf8'));
    render(<App />);

    expect(screen.getByRole('header', { name: 'Rott UI' })).toBeTruthy();
    expect(screen.getByText(`Version ${version}`)).toBeTruthy();
  });
});

describe('the dog at rest', () => {
  it('invites to press the nose, with no link to a page', () => {
    render(<App />);

    expect(line()).toHaveTextContent('Go on, press the nose');
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByText('Open it')).toBeNull();
    expect(screen.queryByTestId('dog-link')).toBeNull();
    expect(eyesOpen()).toBe(true);
    expect(translateY('dog-tongue')).toBeLessThan(0);
  });

  it('is made of the library parts: a Button nose, Pressable eyes and Badge brows', () => {
    render(<App />);

    const nose = screen
      .UNSAFE_getAllByType(Button)
      .find(b => b.props.accessibilityLabel === 'Press the nose');
    expect(nose).toBeTruthy();
    for (const eye of ['Close the left eye', 'Close the right eye']) {
      expect(
        screen
          .UNSAFE_getAllByType(Pressable)
          .some(p => p.props.accessibilityLabel === eye),
      ).toBe(true);
    }
    const brows = screen
      .UNSAFE_getAllByType(Pressable)
      .find(p => p.props.accessibilityLabel === 'Raise the brows')!;
    expect(brows.findAllByType(Badge)).toHaveLength(2);
  });

  it('gives every part a touch target of at least 44 points', () => {
    render(<App />);

    for (const name of [
      'Press the nose',
      'Close the left eye',
      'Close the right eye',
      'Raise the brows',
    ]) {
      const style = styleOf(button(name));
      expect(style.width).toBeGreaterThanOrEqual(44);
      expect(style.height).toBeGreaterThanOrEqual(44);
    }
  });
});

describe('his place', () => {
  /** A host view's box, in points, from its own style. */
  const box = (node: ReturnType<typeof part>) => {
    const style = styleOf(node);

    return {
      left: Number(style.left ?? 0),
      top: Number(style.top ?? 0),
      width: Number(style.width),
      height: Number(style.height),
    };
  };
  const centre = (b: ReturnType<typeof box>) => ({
    x: b.left + b.width / 2,
    y: b.top + b.height / 2,
  });

  it('is as wide as his drawing, so the drawing sits in the middle of the header', () => {
    render(<App />);

    const frame = box(part('dog-frame'));
    const drawn = screen.getAllByTestId('live-dog-layer', seen);
    expect(drawn.length).toBeGreaterThan(0);
    for (const layer of drawn) {
      // Every layer is drawn from the frame's corner, at the frame's own size.
      expect(layer.props.width).toBe(frame.width);
    }
  });

  it('keeps every part he can be pressed on over the part as it is drawn', () => {
    render(<App />);
    const frame = box(part('dog-frame'));
    // The drawing's units are points here: he is drawn at his own size (340 wide).
    expect(frame.width).toBe(340);
    // Where each part is drawn, in the drawing's units (DogFace), with how far off it may be.
    const drawn: [string, number, number][] = [
      ['Press the nose', 170, 166],
      ['Close the left eye', 122, 100],
      ['Close the right eye', 218, 100],
      ['Raise the brows', 170, 58],
    ];

    for (const [name, x, y] of drawn) {
      const area = box(button(name));
      const middle = centre(area);
      expect([name, Math.abs(middle.x - x) <= 4]).toEqual([name, true]);
      expect([name, Math.abs(middle.y - y) <= 12]).toEqual([name, true]);
      expect([
        name,
        area.left >= 0 && area.left + area.width <= frame.width,
      ]).toEqual([name, true]);
    }
  });
});

describe('pressing the parts', () => {
  it('the nose: ears up, tongue out, and the line names it; again: back to rest, the line kept', () => {
    render(<App />);

    fireEvent.press(button('Press the nose'));

    expect(line()).toHaveTextContent('The nose is a Button');
    expect(translateY('dog-ears')).toBe(-8);
    expect(translateY('dog-tongue')).toBe(0);
    expect(translateY('dog-pupil-left')).toBe(5);

    fireEvent.press(button('Put the tongue back'));

    expect(line()).toHaveTextContent('The nose is a Button');
    expect(translateY('dog-ears')).toBe(0);
    expect(translateY('dog-tongue')).toBeLessThan(0);
    expect(button('Press the nose')).toBeTruthy();
  });

  it('names the nose by what a press does, as the eyes and the brows are named', () => {
    render(<App />);

    expect(
      button('Press the nose').props.accessibilityState?.selected,
    ).toBeFalsy();
    fireEvent.press(button('Press the nose'));

    expect(screen.queryByRole('button', { name: 'Press the nose' })).toBeNull();
    expect(
      button('Put the tongue back').props.accessibilityState?.selected,
    ).toBeFalsy();
  });

  it('each eye closes on its own, and opens again', () => {
    render(<App />);

    fireEvent.press(button('Close the left eye'));

    expect(line()).toHaveTextContent('Each eye is a Pressable');
    expect(eyeHeight('left')).toBe(CLOSED);
    expect(eyeHeight('right')).toBe(OPEN);

    fireEvent.press(button('Close the right eye'));
    fireEvent.press(button('Open the left eye'));

    expect(eyeHeight('left')).toBe(OPEN);
    expect(eyeHeight('right')).toBe(CLOSED);
    expect(button('Open the right eye')).toBeTruthy();
  });

  it('the brows rise, and come down again', () => {
    render(<App />);

    fireEvent.press(button('Raise the brows'));

    expect(line()).toHaveTextContent('Brows are Badges');
    expect(translateY('dog-brow-left')).toBe(-9);
    expect(translateY('dog-brow-right')).toBe(-9);

    fireEvent.press(button('Lower the brows'));
    expect(translateY('dog-brow-left')).toBe(0);
  });

  it('announces the line when it changes, and only then', () => {
    const announce = jest
      .spyOn(AccessibilityInfo, 'announceForAccessibility')
      .mockClear();
    render(<App />);
    expect(announce).not.toHaveBeenCalled();

    fireEvent.press(button('Press the nose'));
    expect(announce).toHaveBeenLastCalledWith('The nose is a Button');

    fireEvent.press(button('Close the left eye'));
    expect(announce).toHaveBeenLastCalledWith('Each eye is a Pressable');

    fireEvent.press(button('Close the right eye'));
    expect(announce).toHaveBeenCalledTimes(2);
  });

  it('ends in the right state when two parts are pressed at once, or one twice at once', () => {
    render(<App />);

    act(() => {
      fireEvent.press(button('Press the nose'));
      fireEvent.press(button('Close the left eye'));
    });
    expect(line()).toHaveTextContent('Each eye is a Pressable');
    expect(eyeHeight('left')).toBe(CLOSED);
    expect(translateY('dog-tongue')).toBeLessThan(0);
    expect(translateY('dog-ears')).toBe(0);

    act(() => {
      const nose = button('Press the nose');
      fireEvent.press(nose);
      fireEvent.press(nose);
    });
    expect(line()).toHaveTextContent('The nose is a Button');
    expect(translateY('dog-tongue')).toBeLessThan(0);
    // The nose opens both eyes, as on the canvas.
    expect(eyesOpen()).toBe(true);
  });

  it('moves with short animations, and without movement when reduced motion is on', async () => {
    const timing = jest.spyOn(Reanimated, 'withTiming');
    renderApp();
    fireEvent.press(button('Press the nose'));
    const moving = timing.mock.calls.map(([, config]) => config?.duration);
    expect(moving.length).toBeGreaterThan(0);
    expect(moving.every(d => d !== undefined && d > 0 && d <= 250)).toBe(true);

    reduceMotion();
    // A language change remounts the screen, which reads the setting again.
    await act(async () => language?.setLanguage('tr'));
    timing.mockClear();
    fireEvent.press(button('Raise the brows'));

    expect(translateY('dog-brow-left')).toBe(-9);
    expect(timing.mock.calls.length).toBeGreaterThan(0);
    expect(
      timing.mock.calls.every(([, config]) => config?.duration === 0),
    ).toBe(true);
  });
});

describe('blinking', () => {
  it('blinks after a few seconds, irregularly, and opens the eyes again', () => {
    jest.useFakeTimers();
    jest
      .spyOn(blinkPause, 'next')
      .mockReturnValueOnce(2500)
      .mockReturnValueOnce(5000)
      .mockReturnValue(4000);
    render(<App />);

    act(() => jest.advanceTimersByTime(2499));
    expect(eyesOpen()).toBe(true);
    act(() => jest.advanceTimersByTime(1));
    expect(eyesClosed()).toBe(true);
    act(() => jest.advanceTimersByTime(200));
    expect(eyesOpen()).toBe(true);

    // The next pause is longer: not a fixed beat.
    expect(blinkedWithin(4700)).toBe(false);
    expect(blinkedWithin(400)).toBe(true);
  });

  it('draws each pause anew, between two and a half and six seconds', () => {
    const random = jest.spyOn(Math, 'random');

    random.mockReturnValue(0);
    expect(blinkPause.next()).toBe(2500);
    random.mockReturnValue(0.5);
    expect(blinkPause.next()).toBe(4250);
    random.mockReturnValue(0.999);
    expect(blinkPause.next()).toBeLessThan(6000);
  });

  it('does not blink when the system asks for reduced motion', async () => {
    jest.useFakeTimers();
    reduceMotion();
    await renderSettled();

    expect(blinkedWithin(20000)).toBe(false);
  });

  it('does not blink while a part is pressed, or while a finger is on one', () => {
    jest.useFakeTimers();
    render(<App />);

    fireEvent.press(button('Raise the brows'));
    expect(blinkedWithin(RELEASE_MS - 100)).toBe(false);

    fireEvent(button('Lower the brows'), 'pressIn');
    expect(blinkedWithin(20000)).toBe(false);
    fireEvent(button('Lower the brows'), 'pressOut');
    fireEvent.press(button('Lower the brows'));
    fireEvent(button('Close the left eye'), 'pressIn');
    expect(blinkedWithin(20000)).toBe(false);

    fireEvent(button('Close the left eye'), 'pressOut');
    // He lets go of the brows after a rest, then waits at most six seconds.
    expect(blinkedWithin(RELEASE_MS + 6500)).toBe(true);
  });

  it('rests while another tab or screen is on top, and its timer goes with the screen', () => {
    jest.useFakeTimers();
    const pause = jest.spyOn(blinkPause, 'next').mockReturnValue(2500);
    const { unmount } = render(<App />);
    const restsFor = (ms: number) => {
      const asked = pause.mock.calls.length;
      act(() => jest.advanceTimersByTime(ms));

      return pause.mock.calls.length === asked;
    };
    expect(restsFor(30000)).toBe(false);

    fireEvent.press(screen.getByRole('tab', { name: 'Theme' }));
    expect(restsFor(30000)).toBe(true);
    fireEvent.press(screen.getByRole('tab', { name: 'Components' }));
    expect(restsFor(30000)).toBe(false);

    act(() => navigationRef.navigate('Checks'));
    expect(restsFor(30000)).toBe(true);

    // Back on the screen the dog waits again, here a minute; once everything else has settled,
    // his wait is the only timer, and it goes with the screen.
    pause.mockReturnValue(60000);
    act(() => navigationRef.goBack());
    act(() => jest.advanceTimersByTime(10000));
    expect(jest.getTimerCount()).toBe(1);
    unmount();
    act(() => jest.advanceTimersByTime(10000));
    expect(jest.getTimerCount()).toBe(0);
  });
});

describe('after a few seconds of rest', () => {
  /** Whether every part is back as it is at rest. */
  const atRest = () =>
    eyesOpen() &&
    translateY('dog-brow-left') === 0 &&
    translateY('dog-ears') === 0 &&
    translateY('dog-tongue') < 0;

  it.each([
    ['an eye', 'Close the left eye', 'Each eye is a Pressable'],
    ['the brows', 'Raise the brows', 'Brows are Badges'],
    ['the nose', 'Press the nose', 'The nose is a Button'],
  ])(
    'lets go of %s and blinks again, but keeps the line that names it',
    (_, name, named) => {
      jest.useFakeTimers();
      jest.spyOn(blinkPause, 'next').mockReturnValue(2500);
      render(<App />);

      fireEvent.press(button(name));
      act(() => jest.advanceTimersByTime(RELEASE_MS - 1));
      expect(atRest()).toBe(false);

      act(() => jest.advanceTimersByTime(1));

      expect(line()).toHaveTextContent(named);
      expect(atRest()).toBe(true);
      expect(eyesOpen()).toBe(true);
      expect(translateY('dog-brow-left')).toBe(0);
      expect(translateY('dog-ears')).toBe(0);
      expect(translateY('dog-tongue')).toBeLessThan(0);
      expect(button('Press the nose')).toBeTruthy();
      expect(button('Close the left eye')).toBeTruthy();
      expect(button('Raise the brows')).toBeTruthy();
      expect(blinkedWithin(3000)).toBe(true);
    },
  );

  it('counts the rest from the last press, and not while a finger is on a part', () => {
    jest.useFakeTimers();
    render(<App />);

    fireEvent.press(button('Close the left eye'));
    act(() => jest.advanceTimersByTime(RELEASE_MS - 1000));
    fireEvent.press(button('Raise the brows'));
    act(() => jest.advanceTimersByTime(RELEASE_MS - 1000));
    expect(line()).toHaveTextContent('Brows are Badges');
    expect(eyeHeight('left')).toBe(CLOSED);

    expect(translateY('dog-brow-left')).toBe(-9);

    fireEvent(button('Lower the brows'), 'pressIn');
    act(() => jest.advanceTimersByTime(3 * RELEASE_MS));
    expect(translateY('dog-brow-left')).toBe(-9);
    expect(eyeHeight('left')).toBe(CLOSED);

    fireEvent(button('Lower the brows'), 'pressOut');
    act(() => jest.advanceTimersByTime(RELEASE_MS));
    expect(atRest()).toBe(true);
    expect(line()).toHaveTextContent('Brows are Badges');
  });

  it('lets go of the brows left up after the nose put him back', () => {
    jest.useFakeTimers();
    render(<App />);

    fireEvent.press(button('Raise the brows'));
    fireEvent.press(button('Press the nose'));
    fireEvent.press(button('Put the tongue back'));
    expect(line()).toHaveTextContent('The nose is a Button');
    expect(translateY('dog-brow-left')).toBe(-9);

    act(() => jest.advanceTimersByTime(RELEASE_MS));

    expect(translateY('dog-brow-left')).toBe(0);
    expect(button('Raise the brows')).toBeTruthy();
  });

  it('does not announce the line when he lets go by himself', () => {
    jest.useFakeTimers();
    const announce = jest
      .spyOn(AccessibilityInfo, 'announceForAccessibility')
      .mockClear();
    render(<App />);

    fireEvent.press(button('Close the left eye'));
    expect(announce).toHaveBeenCalledTimes(1);
    act(() => jest.advanceTimersByTime(RELEASE_MS));

    expect(eyesOpen()).toBe(true);
    expect(line()).toHaveTextContent('Each eye is a Pressable');
    expect(announce).toHaveBeenCalledTimes(1);
  });

  it('lets go with reduced motion too, without movement, and still does not blink', async () => {
    jest.useFakeTimers();
    reduceMotion();
    await renderSettled();
    const timing = jest.spyOn(Reanimated, 'withTiming');

    fireEvent.press(button('Close the left eye'));
    act(() => jest.advanceTimersByTime(RELEASE_MS));

    expect(eyeHeight('left')).toBe(OPEN);
    expect(line()).toHaveTextContent('Each eye is a Pressable');
    expect(timing.mock.calls.length).toBeGreaterThan(0);
    expect(
      timing.mock.calls.every(([, config]) => config?.duration === 0),
    ).toBe(true);
    expect(blinkedWithin(20000)).toBe(false);
  });

  it('waits only while the screen is on top, and its timer goes with the screen', () => {
    jest.useFakeTimers();
    jest.spyOn(blinkPause, 'next').mockReturnValue(60 * 60 * 1000);
    const { unmount } = render(<App />);

    fireEvent.press(button('Close the left eye'));
    fireEvent.press(screen.getByRole('tab', { name: 'Theme' }));
    act(() => jest.advanceTimersByTime(3 * RELEASE_MS));
    fireEvent.press(screen.getByRole('tab', { name: 'Components' }));
    expect(eyeHeight('left')).toBe(CLOSED);

    unmount();
    act(() => jest.advanceTimersByTime(10000));
    expect(jest.getTimerCount()).toBe(0);
  });
});

describe("the line's link", () => {
  /** Lets the stack tidy up after a push. */
  const settle = () =>
    act(() => new Promise<void>(done => setTimeout(done, 50)));
  const top = () => {
    const state = navigationRef.getRootState();

    return state?.routes[state.index];
  };
  /** The page each part is, as the spec names it. */
  const parts: [string, DogPart, string, () => void][] = [
    [
      'the nose',
      'nose',
      'Button',
      () => fireEvent.press(button('Press the nose')),
    ],
    [
      'an eye',
      'eye',
      'Pressable',
      () => fireEvent.press(button('Close the right eye')),
    ],
    [
      'the brows',
      'brow',
      'Badge',
      () => fireEvent.press(button('Raise the brows')),
    ],
  ];

  it('leads to pages the registry has, under the names the spec gives them', () => {
    for (const [, kind, name] of parts) {
      // A page renamed or dropped from the registry fails here, rather than the link opening nothing.
      expect([kind, pageNamed(name)]).toEqual([kind, dogPages[kind]]);
      expect(registry).toContain(dogPages[kind]);
    }
  });

  it.each(parts)(
    'after %s, names it and opens its page',
    async (_part, _kind, name, press) => {
      render(<App />);

      press();

      // "Brows are Badges": the page's name, in the line's own words.
      expect(line()).toHaveTextContent(new RegExp(`\\b${name}`));
      const link = screen.getByRole('link', { name: `Open the ${name} page` });
      expect(link).toHaveTextContent('Open it');
      const style = styleOf(link);
      expect(Number(style.minHeight ?? style.height)).toBeGreaterThanOrEqual(
        44,
      );

      fireEvent.press(link);
      await settle();

      expect(top()?.name).toBe('Component');
      expect(top()?.params).toEqual({ page: name });
      expect(screen.getByRole('header', { name })).toBeTruthy();
    },
  );

  it('opens one page when the link is pressed twice at once', async () => {
    render(<App />);
    fireEvent.press(button('Press the nose'));

    act(() => {
      const link = screen.getByRole('link', { name: 'Open the Button page' });
      fireEvent.press(link);
      fireEvent.press(link);
    });
    await settle();

    const routes = navigationRef.getRootState()?.routes ?? [];
    expect(routes.filter(route => route.name === 'Component')).toHaveLength(1);
    expect(top()?.params).toEqual({ page: 'Button' });
  });

  const link = () =>
    screen.queryByRole('link', { name: 'Open the Button page' });

  it('stays when he lets go by himself, and still opens the page of the part', () => {
    jest.useFakeTimers();
    render(<App />);
    fireEvent.press(button('Press the nose'));
    expect(link()).toBeTruthy();

    act(() => jest.advanceTimersByTime(RELEASE_MS));

    // He is back at rest: tongue in, ears down.
    expect(translateY('dog-tongue')).toBeLessThan(0);
    expect(translateY('dog-ears')).toBe(0);
    expect(line()).toHaveTextContent('The nose is a Button');
    act(() => jest.advanceTimersByTime(10 * RELEASE_MS));
    expect(link()).toBeTruthy();

    fireEvent.press(link()!);
    act(() => jest.advanceTimersByTime(100));

    expect(top()?.name).toBe('Component');
    expect(top()?.params).toEqual({ page: 'Button' });
  });

  it('is replaced, with the line, by the next part pressed', () => {
    jest.useFakeTimers();
    render(<App />);
    fireEvent.press(button('Press the nose'));

    fireEvent.press(button('Close the left eye'));

    expect(line()).toHaveTextContent('Each eye is a Pressable');
    expect(link()).toBeNull();
    expect(
      screen.getByRole('link', { name: 'Open the Pressable page' }),
    ).toBeTruthy();

    act(() => jest.advanceTimersByTime(RELEASE_MS));
    fireEvent.press(button('Raise the brows'));

    expect(line()).toHaveTextContent('Brows are Badges');
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(
      screen.getByRole('link', { name: 'Open the Badge page' }),
    ).toBeTruthy();
  });

  it('holds the dog while a finger is on it, and he lets go by the usual rest after', () => {
    jest.useFakeTimers();
    render(<App />);
    fireEvent.press(button('Press the nose'));

    fireEvent(link()!, 'pressIn');
    act(() => jest.advanceTimersByTime(3 * RELEASE_MS));
    expect(translateY('dog-tongue')).toBe(0);

    fireEvent(link()!, 'pressOut');
    act(() => jest.advanceTimersByTime(RELEASE_MS - 1));
    expect(translateY('dog-tongue')).toBe(0);
    act(() => jest.advanceTimersByTime(1));
    expect(translateY('dog-tongue')).toBeLessThan(0);
    expect(link()).toBeTruthy();
  });

  it('keeps the dog as he is while a screen reader is on, and lets go by the usual rest once it is off', async () => {
    jest.useFakeTimers();
    jest
      .spyOn(AccessibilityInfo, 'isScreenReaderEnabled')
      .mockResolvedValue(true);
    const listeners: Record<string, (on: boolean) => void> = {};
    jest
      .spyOn(AccessibilityInfo, 'addEventListener')
      .mockImplementation((name, handler) => {
        listeners[name] = handler as unknown as (on: boolean) => void;

        return { remove: () => {} } as ReturnType<
          typeof AccessibilityInfo.addEventListener
        >;
      });
    await renderSettled();

    fireEvent.press(button('Press the nose'));
    act(() => jest.advanceTimersByTime(3 * RELEASE_MS));
    // Each part is named by what a press does: a release would rename the nose under the focus.
    expect(button('Put the tongue back')).toBeTruthy();
    expect(link()).toBeTruthy();

    act(() => listeners.screenReaderChanged(false));
    act(() => jest.advanceTimersByTime(RELEASE_MS));
    expect(button('Press the nose')).toBeTruthy();
    expect(line()).toHaveTextContent('The nose is a Button');
    expect(link()).toBeTruthy();
  });

  it('stays when the nose puts him back at rest', () => {
    render(<App />);
    fireEvent.press(button('Press the nose'));
    fireEvent.press(button('Put the tongue back'));

    expect(line()).toHaveTextContent('The nose is a Button');
    expect(link()).toBeTruthy();
  });

  it('is gone, with the line inviting again, once a search has hidden the dog and is cleared', () => {
    render(<App />);
    const search = (text: string) =>
      fireEvent.changeText(
        screen
          .getAllByLabelText('Search components')
          .find(node => node.props.onChangeText)!,
        text,
      );
    fireEvent.press(button('Press the nose'));

    search('badge');
    expect(screen.queryByTestId('dog-line')).toBeNull();
    search('');

    expect(line()).toHaveTextContent('Go on, press the nose');
    expect(screen.queryByRole('link')).toBeNull();
    expect(translateY('dog-tongue')).toBeLessThan(0);
  });
});

describe('below the dog', () => {
  it('has the gallery of component pages', () => {
    render(<App />);

    expect(screen.getByLabelText('Search components')).toBeTruthy();
    expect(button('Button')).toBeTruthy();
    expect(screen.queryByText('Open the example apps')).toBeNull();
  });
});

describe('in every coat and language', () => {
  it.each(coatNames)(
    'keeps to the colour pairs of the spec in %s, and stays English',
    name => {
      renderApp();
      act(() => coat?.setCoat(name));
      act(() => language?.setLanguage('tr'));

      expect(line()).toHaveTextContent('Go on, press the nose');
      // A tile's inside is the library's own drawing of the component, shown on purpose and
      // hidden from screen readers; the tile's name is the app's text and is checked.
      const pairs = textPairs(screen.getByTestId('home-scroll'), {
        leaveOut: 'component-tile-inside',
      });
      expect(pairs.length).toBeGreaterThan(3);
      const texts = pairs.map(p => p.text);
      for (const page of registry) {
        expect(texts).toContain(page.name);
      }
      expect(pairs.filter(p => !p.allowed)).toEqual([]);

      // The link the line offers once a part is pressed.
      fireEvent.press(button('Press the nose'));
      const pressed = textPairs(screen.getByTestId('home-scroll'), {
        leaveOut: 'component-tile-inside',
      });
      expect(pressed.map(p => p.text)).toContain('Open it');
      expect(pressed.filter(p => !p.allowed)).toEqual([]);
    },
  );
});
