/**
 * @format
 */

import React from 'react';
import { render, screen } from '@testing-library/react-native';
import App from '../App';

test('renders the tabs', () => {
  render(<App />);

  expect(screen.getAllByRole('tab')).toHaveLength(4);
});
