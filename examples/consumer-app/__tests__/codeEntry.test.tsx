/**
 * The wait for a new code, counted from when the code was sent, as a screen keeps it.
 *
 * @format
 */

import React from 'react';
import { act, render, screen } from '@testing-library/react-native';

import { AppProviders, AppTheme } from '../App';
import { CodeEntry } from '../src/ui/CodeEntry';

/** The countdown is hidden from screen readers, which hear it as a sentence instead. */
const seen = { includeHiddenElements: true };

/** Draws the code entry and lets the settings the library reads asynchronously arrive. */
const renderSentAt = async (sentAt: number) => {
  render(
    <AppProviders>
      <AppTheme>
        <CodeEntry sentAt={sentAt} />
      </AppTheme>
    </AppProviders>,
  );
  await act(async () => {});
};

afterEach(() => jest.useRealTimers());

describe('the wait for a new code', () => {
  it('goes on from when the code was sent', async () => {
    jest.useFakeTimers({ now: 1_000_000 });
    await renderSentAt(1_000_000 - 30_000);

    expect(screen.getByText('1:00', seen)).toBeTruthy();
  });

  it('is never longer than the full wait when the clock has moved back since', async () => {
    jest.useFakeTimers({ now: 1_000_000 });
    await renderSentAt(1_000_000 + 40_000);

    expect(screen.getByText('1:30', seen)).toBeTruthy();
    expect(screen.queryByText('2:10', seen)).toBeNull();
  });
});
