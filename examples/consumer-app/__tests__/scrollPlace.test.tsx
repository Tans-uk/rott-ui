/**
 * Putting a screen back at the place the person had scrolled to, on Android, where a scroll view
 * takes no starting offset.
 *
 * @format
 */

import { Platform } from 'react-native';
import { act, renderHook } from '@testing-library/react-native';

import { useScrollPlace } from '../src/ui/useScrollPlace';

const scrollTo = jest.fn();
const open = (place: number) => {
  const hook = renderHook(() => useScrollPlace(place));
  act(() => hook.result.current.props.ref({ scrollTo }));
  act(() =>
    hook.result.current.props.onLayout({
      nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 600 } },
    } as never),
  );

  return hook.result;
};
const grow = (result: ReturnType<typeof open>, height: number) =>
  act(() => result.current.props.onContentSizeChange(390, height));

beforeEach(() => {
  scrollTo.mockClear();
  jest.replaceProperty(Platform, 'OS', 'android');
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe('useScrollPlace', () => {
  it('reads the place once: later places do not move the list', () => {
    const { result, rerender } = renderHook(
      ({ place }: { place: number }) => useScrollPlace(place),
      { initialProps: { place: 240 } },
    );

    rerender({ place: 600 });

    expect(result.current.props.contentOffset).toEqual({ x: 0, y: 240 });
  });

  it('waits until the content is tall enough, then scrolls there once', () => {
    const result = open(240);

    grow(result, 700);
    expect(scrollTo).not.toHaveBeenCalled();
    grow(result, 900);
    expect(scrollTo).toHaveBeenCalledWith({ y: 240, animated: false });
    grow(result, 1200);
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it('scrolls when the content size came before the first layout', () => {
    const hook = renderHook(() => useScrollPlace(240));
    act(() => hook.result.current.props.ref({ scrollTo }));

    grow(hook.result, 900);
    expect(scrollTo).not.toHaveBeenCalled();
    act(() =>
      hook.result.current.props.onLayout({
        nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 600 } },
      } as never),
    );

    expect(scrollTo).toHaveBeenCalledWith({ y: 240, animated: false });
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it('waits on after a layout too short for the place, until the content grows', () => {
    const hook = renderHook(() => useScrollPlace(240));
    act(() => hook.result.current.props.ref({ scrollTo }));
    grow(hook.result, 700);
    act(() =>
      hook.result.current.props.onLayout({
        nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 600 } },
      } as never),
    );
    expect(scrollTo).not.toHaveBeenCalled();

    grow(hook.result, 900);
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it('gives up when the person scrolls first', () => {
    const result = open(240);

    act(() => result.current.props.onScrollBeginDrag());
    grow(result, 900);

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it.each([
    ['a screen reader scrolls', 120],
    ['the person scrolls without a drag, for example with a keyboard', 40],
  ])('gives up when %s first', (_, y) => {
    const result = open(240);

    act(() =>
      result.current.props.onScroll({
        nativeEvent: { contentOffset: { x: 0, y } },
      } as never),
    );
    grow(result, 900);

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('keeps waiting through a scroll event that moved nothing', () => {
    const result = open(240);

    act(() =>
      result.current.props.onScroll({
        nativeEvent: { contentOffset: { x: 0, y: 0 } },
      } as never),
    );
    grow(result, 900);

    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it('gives up when the content is still too short after a second', () => {
    jest.useFakeTimers();
    const result = open(240);
    grow(result, 700);

    act(() => jest.advanceTimersByTime(1100));
    grow(result, 900);

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('leaves iOS to the starting offset', () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    const result = open(240);

    grow(result, 900);

    expect(scrollTo).not.toHaveBeenCalled();
    expect(result.current.props.contentOffset).toEqual({ x: 0, y: 240 });
  });

  it('does nothing for a screen opened at the top', () => {
    const result = open(0);

    grow(result, 900);

    expect(scrollTo).not.toHaveBeenCalled();
  });
});
