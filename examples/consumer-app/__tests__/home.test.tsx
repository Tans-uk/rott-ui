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
import { styleOf } from '../test-utils/edges';
import { textPairs } from '../test-utils/pairs';
import { useCoat } from '../src/theme/CoatProvider';
import { useLanguage } from '../src/i18n/LanguageProvider';
import { coatNames } from '../src/theme/coats';
import { blinkPause } from '../src/features/home/LiveDog';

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
const part = (testID: string) =>
  screen.getByTestId(testID, { includeHiddenElements: true });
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
  it('invites to press the nose, with no link while the pages do not exist', () => {
    render(<App />);

    expect(line()).toHaveTextContent('Go on, press the nose');
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByText('Open it')).toBeNull();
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

describe('pressing the parts', () => {
  it('the nose: ears up, tongue out, and the line names it; again: back to rest', () => {
    render(<App />);

    fireEvent.press(button('Press the nose'));

    expect(line()).toHaveTextContent('The nose is a Button');
    expect(translateY('dog-ears')).toBe(-8);
    expect(translateY('dog-tongue')).toBe(0);
    expect(translateY('dog-pupil-left')).toBe(5);

    fireEvent.press(button('Press the nose'));

    expect(line()).toHaveTextContent('Go on, press the nose');
    expect(translateY('dog-ears')).toBe(0);
    expect(translateY('dog-tongue')).toBeLessThan(0);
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
      fireEvent.press(button('Press the nose'));
      fireEvent.press(button('Press the nose'));
    });
    expect(line()).toHaveTextContent('Go on, press the nose');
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
    expect(blinkedWithin(20000)).toBe(false);

    fireEvent.press(button('Press the nose'));
    fireEvent.press(button('Press the nose'));
    fireEvent(button('Close the left eye'), 'pressIn');
    expect(blinkedWithin(20000)).toBe(false);

    fireEvent(button('Close the left eye'), 'pressOut');
    expect(blinkedWithin(7000)).toBe(true);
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

describe('below the dog', () => {
  it('leads to the example apps', async () => {
    render(<App />);

    fireEvent.press(button('Open the example apps'));
    // The tab bar finishes switching on a short timer of its own.
    await act(() => new Promise<void>(done => setTimeout(done, 50)));

    expect(
      screen.getByRole('tab', { name: 'Apps' }).props.accessibilityState
        ?.selected,
    ).toBe(true);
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
      const pairs = textPairs(screen.getByTestId('home-scroll'));
      expect(pairs.length).toBeGreaterThan(3);
      expect(pairs.filter(p => !p.allowed)).toEqual([]);
    },
  );
});
