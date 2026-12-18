/**
 * The component pages the gallery lists: exactly the 33 of the spec's table, in its order, each in
 * its category.
 *
 * @format
 */

import { registry } from '../src/features/components/registry';

/** The spec's table, written out: a page added, dropped or moved has to change it here too. */
const TABLE = [
  ['Button', 'Navigation'],
  ['Pressable', 'Navigation'],
  ['Tab', 'Navigation'],
  ['TabWidget', 'Navigation'],
  ['BottomMenu', 'Navigation'],
  ['Input', 'Input'],
  ['Toggle', 'Input'],
  ['ToggleRow', 'Input'],
  ['Label', 'Display'],
  ['Badge', 'Display'],
  ['Avatar', 'Display'],
  ['Chip', 'Display'],
  ['Icon', 'Display'],
  ['Image', 'Display'],
  ['EmptyState', 'Display'],
  ['Skeleton', 'Display'],
  ['Modal', 'Feedback'],
  ['Alert', 'Feedback'],
  ['AlertDialog', 'Feedback'],
  ['ActionMenu', 'Feedback'],
  ['Notification', 'Feedback'],
  ['Result', 'Feedback'],
  ['Timer', 'Feedback'],
  ['List', 'Data & utility'],
  ['CommonItem', 'Data & utility'],
  ['Separator', 'Data & utility'],
  ['FormContainer', 'Data & utility'],
  ['ImageBackground', 'Data & utility'],
  ['Container', 'Layout'],
  ['Content', 'Layout'],
  ['Header', 'Layout'],
  ['Footer', 'Layout'],
  ['Item', 'Layout'],
];

describe('the registry', () => {
  it('has exactly the 33 pages of the spec, in its order, each in its category', () => {
    expect(TABLE).toHaveLength(33);
    expect(registry.map(page => [page.name, page.category])).toEqual(TABLE);
  });
});
