/**
 * Going from Jest's fake timers back to real ones, as several screen tests do in one file.
 *
 * A module can keep a timer handle between calls: react-native-edge-to-edge's SystemBars keeps
 * the last one from setImmediate and clears it on the next update. When that handle came from
 * the fake clock and the real clearImmediate gets it, Node 20 still counts it as a pending
 * immediate gone. The count drops below zero and no setImmediate callback runs any more, so
 * React's act and the cleanup after each test wait until they time out, or for good.
 *
 * @format
 */

afterEach(() => {
  jest.useRealTimers();
});

it('still runs real immediates after a fake-clock handle is cleared on the real clock', async () => {
  jest.useFakeTimers();
  const kept = setImmediate(() => {});
  jest.useRealTimers();

  clearImmediate(kept);

  const ran = jest.fn();
  await new Promise<void>(done =>
    setImmediate(() => {
      ran();
      done();
    }),
  );
  expect(ran).toHaveBeenCalledTimes(1);
});

it('still clears a real immediate before it runs', async () => {
  const cleared = jest.fn();
  clearImmediate(setImmediate(cleared));

  await new Promise<void>(done => setImmediate(done));

  expect(cleared).not.toHaveBeenCalled();
});
