/**
 * Going from Jest's fake timers back to real ones, as several screen tests do in one file.
 *
 * A module can keep a timer handle between calls: React Native's StatusBar, behind the library's
 * SystemBars, keeps the last one from setImmediate and clears it on the next update. When that
 * handle came from the fake clock and the real clearImmediate gets it, Node 20 still counts it as
 * a pending immediate gone. The count drops below zero and no setImmediate callback runs any more,
 * so React's act and the cleanup after each test wait until they time out, or for good.
 *
 * Once that happened, the rest of the run would hang, Jest's own steps included, so these tests
 * must fail without letting it happen: the handle answers the real clearImmediate's first
 * question, whether it was cleared already, with yes, which stops it before it counts anything,
 * and tells the test that the handle got that far.
 *
 * @format
 */

/** What the test reports when a fake-clock handle reaches the real clearImmediate. */
const REACHED =
  'a fake-clock handle reached the real clearImmediate, which on Node 20 stops every later ' +
  'setImmediate callback: the clearImmediate wrapper in jest.setup.js no longer guards it';

/** What the test reports when no immediate runs within a second. */
const STUCK =
  'no setImmediate callback ran within a second of clearing a fake-clock handle';

afterEach(() => {
  jest.useRealTimers();
});

it('still runs real immediates after a fake-clock handle is cleared on the real clock', async () => {
  jest.useFakeTimers();
  const kept = setImmediate(() => {});
  jest.useRealTimers();

  let reached = false;
  Object.defineProperty(kept, '_destroyed', {
    get: () => {
      reached = true;

      return true;
    },
  });

  clearImmediate(kept);

  expect(reached ? REACHED : 'guarded').toBe('guarded');

  // Raced against the clock: awaiting an immediate alone would wait for good if none ran.
  const outcome = await new Promise<string>(done => {
    const timeout = setTimeout(() => done(STUCK), 1000);
    setImmediate(() => {
      clearTimeout(timeout);
      done('ran');
    });
  });
  expect(outcome).toBe('ran');
});

it('still clears a real immediate before it runs', async () => {
  const cleared = jest.fn();
  clearImmediate(setImmediate(cleared));

  await new Promise<void>(done => setImmediate(done));

  expect(cleared).not.toHaveBeenCalled();
});
