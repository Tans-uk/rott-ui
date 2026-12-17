/**
 * The version on the Components tab comes from the library's package.json, through the module
 * name an app would use, and is never written in by hand: with another version in that file,
 * the header shows that one.
 *
 * @format
 */

import React from 'react';
import { render, screen } from '@testing-library/react-native';

import App from '../App';

jest.mock('@tansuk/rott-ui/package.json', () => ({ version: '9.8.7' }));

it('shows whatever version the package says', () => {
  render(<App />);

  expect(screen.getByText('Version 9.8.7')).toBeTruthy();
});
