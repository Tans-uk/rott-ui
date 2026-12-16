/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

test('renders correctly', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });

  // Unmount so the timers of the hidden modals stop before the test environment is torn down.
  await ReactTestRenderer.act(() => {
    renderer.unmount();
  });
});
