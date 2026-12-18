/**
 * The code a component page shows must work pasted into a screen, not only in the preview's row.
 * The template stands each preview in a full-width row, where a library default of `flex: 1` only
 * fills the width. In a screen's column the same `flex: 1` takes the column's height over the
 * component's own, or collapses in a content-sized parent. So what a preview puts in the row does
 * not flex; a preview that needs the width writes it (`width="100%"`, `size.width`) or stands in a
 * column of its own, as a screen would give it.
 *
 * Jest cannot lay out: this pins the styles; how the pasted code looks is seen on a device.
 *
 * @format
 */

import React, { useState } from 'react';
import { act, render, screen } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import type { ReactTestInstance } from 'react-test-renderer';
import { Item, Modal } from '@tansuk/rott-ui';

import { AppProviders, AppTheme } from '../App';
import { registry } from '../src/features/components/registry';
import { states, type ComponentPage } from '../src/features/components/types';
import { styleOf } from '../test-utils/edges';

type AnyPage = ComponentPage<Record<string, unknown>>;

/** The preview as the template draws it: in a row as wide as the box. */
function Stage({ page, state }: { page: AnyPage; state: object }) {
  const [current, setCurrent] = useState(state as Record<string, unknown>);

  return (
    <Item testID="stage" flex={0} row width="100%">
      {page.preview(current, next => setCurrent({ ...current, ...next }))}
    </Item>
  );
}

/** The host views directly in the row: what a preview puts there. */
function roots(node: ReactTestInstance): ReactTestInstance[] {
  return node.children.flatMap(child => {
    if (typeof child === 'string') {
      return [];
    }

    return typeof child.type === 'string' ? [child] : roots(child);
  });
}

afterEach(() => {
  Modal.hideAllModal(() => true);
});

const cases = (registry as AnyPage[]).flatMap(page =>
  states(page).map(
    ({ title, state }) => [page.name, title, page, state] as const,
  ),
);

it.each(cases)(
  'the %s page, %s: what stands in the row does not flex',
  async (_name, _title, page, state) => {
    render(
      <AppProviders>
        <AppTheme>
          <NavigationContainer>
            <Stage page={page} state={state} />
          </NavigationContainer>
        </AppTheme>
      </AppProviders>,
    );
    // Lets the components finish what they start when they mount (a reduced-motion query).
    await act(() => new Promise<void>(done => setTimeout(done, 0)));

    const found = roots(screen.getByTestId('stage'));
    expect(found.length).toBeGreaterThan(0);
    for (const root of found) {
      const style = styleOf(root);
      expect(style.flex ?? 0).toBe(0);
      expect(style.flexGrow ?? 0).toBe(0);
    }
  },
);
