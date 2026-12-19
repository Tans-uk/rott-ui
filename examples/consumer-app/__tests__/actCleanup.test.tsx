/**
 * The cleanup in jest.setup.js unmounts each test's render inside act, before Testing Library's
 * own cleanup waits outside it. These guard that it leaves no act open behind it: an act left
 * open would hide every "not wrapped in act(...)" warning of the tests that follow.
 *
 * @format
 */

import React, { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { render } from '@testing-library/react-native';

/** Sets its state on a timer of its own, outside any act. */
const Late = () => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setCount(1), 5);

    return () => clearTimeout(timer);
  }, []);

  return <Text>{count}</Text>;
};

it('renders twice, one of them unmounted by the test itself', () => {
  render(<Text>first</Text>).unmount();
  render(<Text>second</Text>);
});

it('still reports an update outside act after that cleanup', async () => {
  const error = jest.spyOn(console, 'error').mockImplementation(() => {});
  render(<Late />);

  await new Promise(done => setTimeout(done, 30));

  expect(
    error.mock.calls.some(([message]) =>
      String(message).includes('not wrapped in act'),
    ),
  ).toBe(true);
  error.mockRestore();
});
