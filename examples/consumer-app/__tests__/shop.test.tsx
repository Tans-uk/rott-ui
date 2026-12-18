/**
 * The Shop and its product pages: finding a product, choosing it and putting it in the cart.
 *
 * @format
 */

import React from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { StackActions } from '@react-navigation/native';

import { AppContent, AppProviders } from '../App';
import { edgeToEdge } from '../test-utils/edges';
import { navigationRef } from '../src/navigation';
import type { ProductId } from '../src/navigation/types';
import { useDemo } from '../src/data/store';
import { useLanguage } from '../src/i18n/LanguageProvider';
import { useCoat } from '../src/theme/CoatProvider';

let demo: ReturnType<typeof useDemo> | undefined;
let language: ReturnType<typeof useLanguage> | undefined;
let coat: ReturnType<typeof useCoat> | undefined;

/** Reads the store, the language and the coat from outside the screens. */
const Probe = () => {
  demo = useDemo();
  language = useLanguage();
  coat = useCoat();

  return null;
};

const top = () => {
  const state = navigationRef.getRootState();

  return state?.routes[state.index];
};
const routes = () => navigationRef.getRootState()?.routes.map(r => r.name);

/** Lets the tab view below the stack tidy up after a mount or a remount. */
const settle = () => act(() => new Promise<void>(done => setTimeout(done, 50)));

/** The app on the Shop, or on a product page. */
const openShop = async (product?: ProductId) => {
  render(
    <AppProviders>
      <Probe />
      <AppContent />
    </AppProviders>,
  );
  act(() => navigationRef.dispatch(StackActions.push('Shop')));
  if (product) {
    act(() =>
      navigationRef.dispatch(StackActions.push('Product', { id: product })),
    );
  }
  await settle();
};

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const press = (name: string | RegExp) => fireEvent.press(button(name));
/**
 * Presses "Add for $…", then lets the library's toast slide in: it sets its state on the next
 * animation frame.
 */
const add = (name: string) =>
  act(async () => {
    fireEvent.press(button(name));
    await new Promise<void>(done => setTimeout(done, 50));
  });
const field = (label: string) =>
  screen.getAllByLabelText(label).find(node => node.props.onChangeText)!;
const type = (label: string, text: string) =>
  fireEvent.changeText(field(label), text);

/** The products on the Shop, by the names their tiles say. */
const shown = () =>
  screen
    .queryAllByTestId(/^product-tile-/)
    .map(tile => tile.props.accessibilityLabel as string);

const ALL = [
  'Leather lead, $38',
  'Steel bowl, $18',
  'Rope toy, $12',
  'Wool bed, $84, New',
  'Waxed collar, $29',
  'Travel flask, $24',
];

describe('finding a product', () => {
  it('shows the six products, the lead first and large', async () => {
    await openShop();

    expect(screen.getByText('Shop')).toBeTruthy();
    expect(shown()).toEqual(ALL);
  });

  it('searches by name', async () => {
    await openShop();

    type('Search gear', 'BOWL ');

    expect(shown()).toEqual(['Steel bowl, $18']);
  });

  it('filters by category', async () => {
    await openShop();

    fireEvent.press(screen.getByRole('radio', { name: 'Walk' }));

    expect(shown()).toEqual(['Leather lead, $38', 'Waxed collar, $29']);
    expect(
      screen.getByRole('radio', { name: 'Walk' }).props.accessibilityState,
    ).toMatchObject({ checked: true });
  });

  it('uses the search and the category together, and clears both', async () => {
    await openShop();

    fireEvent.press(screen.getByRole('radio', { name: 'Meals' }));
    type('Search gear', 'flask');
    expect(shown()).toEqual(['Travel flask, $24']);

    type('Search gear', 'lead');
    expect(shown()).toEqual([]);
    expect(screen.getByText('Nothing matches')).toBeTruthy();
    expect(
      screen.getByText('Try a shorter word or another category.'),
    ).toBeTruthy();

    press('Clear filters');

    expect(shown()).toEqual(ALL);
    expect(field('Search gear').props.value).toBe('');
    expect(
      screen.getByRole('radio', { name: 'Everything' }).props
        .accessibilityState,
    ).toMatchObject({ checked: true });
  });

  it('finds Turkish names whatever the phone language', async () => {
    await openShop();
    act(() => language?.setLanguage('tr'));
    await settle();

    type('Ürün ara', 'IP');

    expect(shown()).toEqual(['İp oyuncak, $12']);
    type('Ürün ara', 'matarasi');
    expect(shown()).toEqual(['Seyahat matarası, $24']);
  });

  it('keeps the search and the category across a coat change', async () => {
    await openShop();
    fireEvent.press(screen.getByRole('radio', { name: 'Walk' }));
    type('Search gear', 'col');

    act(() => coat?.setCoat('Husky'));
    await settle();

    expect(shown()).toEqual(['Waxed collar, $29']);
    expect(field('Search gear').props.value).toBe('col');
  });
});

describe('the cart button', () => {
  it('shows how many items are in the cart and opens it', async () => {
    await openShop();

    const cart = button('Cart, 2 items');
    expect(
      within(cart).getByText('2', { includeHiddenElements: true }),
    ).toBeTruthy();

    fireEvent.press(cart);

    expect(top()?.name).toBe('Checkout');
    expect(screen.getByText('Step 1 of 3')).toBeTruthy();
  });

  it('shows 9+ above nine items', async () => {
    await openShop();

    act(() => {
      demo!.dispatch({ type: 'addToCart', id: 'toy', quantity: 7 });
    });
    expect(
      within(button('Cart, 9 items')).getByText('9', {
        includeHiddenElements: true,
      }),
    ).toBeTruthy();

    act(() => {
      demo!.dispatch({ type: 'addToCart', id: 'toy', quantity: 1 });
    });
    expect(
      within(button('Cart, 10 items')).getByText('9+', {
        includeHiddenElements: true,
      }),
    ).toBeTruthy();
  });

  it('shows no number on an empty cart', async () => {
    await openShop();

    act(() => {
      demo!.dispatch({
        type: 'setQuantity',
        id: 'lead',
        option: '1.2m',
        quantity: 0,
      });
      demo!.dispatch({
        type: 'setQuantity',
        id: 'bowl',
        option: 'medium',
        quantity: 0,
      });
    });

    expect(button('Cart, empty')).toBeTruthy();
  });
});

describe('a product page', () => {
  it('opens the page of the tile that was pressed', async () => {
    await openShop();

    press('Steel bowl, $18');

    expect(top()?.params).toEqual({ id: 'bowl' });
    expect(screen.getByText('Steel bowl')).toBeTruthy();
    expect(screen.getByText('Size')).toBeTruthy();
    expect(
      screen.getByRole('radio', { name: 'Medium' }).props.accessibilityState,
    ).toMatchObject({ checked: true });
    expect(button('Add for $18')).toBeTruthy();
  });

  it('has length chips for the lead, and no choice for the toy', async () => {
    await openShop('lead');
    expect(screen.getByText('Length')).toBeTruthy();
    expect(
      screen.getAllByRole('radio').map(r => r.props.accessibilityLabel),
    ).toEqual(['1.2 m', '1.8 m', '2.4 m']);

    act(() =>
      navigationRef.dispatch(StackActions.push('Product', { id: 'toy' })),
    );

    expect(screen.getByText('Rope toy')).toBeTruthy();
    expect(screen.queryAllByRole('radio')).toHaveLength(0);
  });

  it('says what it costs for the quantity chosen', async () => {
    await openShop('lead');

    expect(button('Add for $38')).toBeTruthy();
    press('One more');
    press('One more');
    expect(screen.getByLabelText('Quantity, 3')).toBeTruthy();
    expect(button('Add for $114')).toBeTruthy();

    press('One less');
    expect(button('Add for $76')).toBeTruthy();
    press('One less');
    expect(button('One less')).toBeDisabled();
    expect(button('Add for $38')).toBeTruthy();
  });

  it('stops at 99', async () => {
    await openShop('toy');

    for (let i = 0; i < 100; i += 1) {
      fireEvent.press(button('One more'));
    }

    expect(screen.getByLabelText('Quantity, 99')).toBeTruthy();
    expect(button('One more')).toBeDisabled();
  });

  it('adds another length of the lead as a line of its own', async () => {
    await openShop('lead');

    fireEvent.press(screen.getByRole('radio', { name: '2.4 m' }));
    press('One more');
    await add('Add for $76');

    expect(demo?.state.cart).toEqual([
      { id: 'lead', option: '1.2m', quantity: 1 },
      { id: 'bowl', option: 'medium', quantity: 1 },
      { id: 'lead', option: '2.4m', quantity: 2 },
    ]);

    fireEvent.press(screen.getByRole('radio', { name: '1.2 m' }));
    press('One less');
    await add('Add for $38');

    expect(demo?.state.cart[0]).toEqual({
      id: 'lead',
      option: '1.2m',
      quantity: 2,
    });
  });

  it('says so when the cart already has 99, and adds nothing', async () => {
    await openShop('toy');
    act(() => {
      demo!.dispatch({ type: 'addToCart', id: 'toy', quantity: 99 });
    });
    const before = demo!.state;

    await add('Add for $12');

    expect(demo!.state).toBe(before);
    expect(screen.queryByText('Added to your cart')).toBeNull();
    expect(screen.getByText('Already 99 in your cart')).toBeTruthy();
    expect(
      screen.getByText('99 of one item is the most the cart takes.'),
    ).toBeTruthy();
  });

  it('adds only up to 99 and says how many', async () => {
    await openShop('toy');
    act(() => {
      demo!.dispatch({ type: 'addToCart', id: 'toy', quantity: 60 });
      navigationRef.dispatch(
        StackActions.replace('Product', { id: 'toy', quantity: 60 }),
      );
    });

    await add('Add for $720');

    expect(demo!.state.cart).toContainEqual({ id: 'toy', quantity: 99 });
    expect(screen.getByText('Added 39 to your cart')).toBeTruthy();
    expect(
      screen.getByText(
        '99 of one item is the most the cart takes. Press to open the cart.',
      ),
    ).toBeTruthy();
  });

  it('says it was added, and the toast opens the cart', async () => {
    await openShop('bowl');

    await add('Add for $18');

    const toast = screen.getByText('Added to your cart');
    expect(screen.getByText('Press to open the cart.')).toBeTruthy();

    await act(async () => {
      fireEvent.press(toast);
      await new Promise<void>(done => setTimeout(done, 50));
    });

    expect(top()?.name).toBe('Checkout');
    expect(routes()).toEqual(['Tabs', 'Shop', 'Product', 'Checkout']);
    expect(
      screen.getByLabelText('Steel bowl, Medium, $18, quantity 2'),
    ).toBeTruthy();
  });

  it('shows the details, the care and the delivery', async () => {
    await openShop('lead');

    expect(
      screen.getByText(
        'Vegetable-tanned leather with a solid brass clip. Softens with use.',
      ),
    ).toBeTruthy();
    fireEvent.press(screen.getByRole('tab', { name: 'Care' }));
    expect(
      screen.getByText('Wipe with a damp cloth. Oil it twice a year.'),
    ).toBeTruthy();
    fireEvent.press(screen.getByRole('tab', { name: 'Delivery' }));
    expect(
      screen.getByText(
        'Two to four days. Free over $50, returns within 30 days.',
      ),
    ).toBeTruthy();
  });

  it('marks a favourite, and keeps it', async () => {
    await openShop('bed');

    press('Favourite');
    expect(button('Favourite').props.accessibilityState).toMatchObject({
      selected: true,
    });

    act(() => language?.setLanguage('tr'));
    await settle();
    expect(button('Favori').props.accessibilityState).toMatchObject({
      selected: true,
    });
    expect(screen.getByText('Yün yatak')).toBeTruthy();
  });

  it('goes back to the Shop', async () => {
    await openShop('flask');

    press('Back to shop');

    expect(routes()).toEqual(['Tabs', 'Shop']);
  });

  it('is in Turkish, with the lead named as in the messages', async () => {
    await openShop('lead');
    act(() => language?.setLanguage('tr'));
    await settle();

    expect(screen.getByText('Deri gezdirme tasması')).toBeTruthy();
    expect(screen.getByText('Uzunluk')).toBeTruthy();
    expect(screen.getByRole('radio', { name: '1,2 m' })).toBeTruthy();
    expect(button('Sepete ekle, $38')).toBeTruthy();
  });
});

describe('from edge to edge', () => {
  it('runs the lead tile from one edge of the screen to the other', async () => {
    await openShop();

    expect(edgeToEdge(screen.getByTestId('product-tile-lead'))).toEqual({
      scroll: [0, 0],
      inside: [0, 0],
    });
  });

  it('lets the category chips scroll out to the edges of the screen', async () => {
    await openShop();

    expect(edgeToEdge(screen.getByTestId('chip-group-scroll'))).toEqual({
      scroll: [0, 0],
      inside: [0, 0],
    });
  });

  it('lets the length chips scroll out to the edges of the screen', async () => {
    await openShop('lead');

    expect(edgeToEdge(screen.getByTestId('chip-group-scroll'))).toEqual({
      scroll: [0, 0],
      inside: [0, 0],
    });
  });
});

describe('the toast', () => {
  /** Presses a toast and lets the screen it opens settle. */
  const pressToast = (toast: ReturnType<typeof screen.getByText>) =>
    act(async () => {
      fireEvent.press(toast);
      await new Promise<void>(done => setTimeout(done, 50));
    });

  it('does not open a second Checkout when one is already open', async () => {
    await openShop('bowl');
    await add('Add for $18');
    await add('Add for $18');
    const [first, second] = screen.getAllByText('Added to your cart');

    await pressToast(first);
    expect(top()?.name).toBe('Checkout');
    await pressToast(second);

    expect(routes()).toEqual(['Tabs', 'Shop', 'Product', 'Checkout']);
  });

  it('opens the cart after the product page has gone', async () => {
    await openShop('bowl');
    await add('Add for $18');

    await act(async () => {
      navigationRef.dispatch(StackActions.pop());
      await new Promise<void>(done => setTimeout(done, 50));
    });
    expect(routes()).toEqual(['Tabs', 'Shop']);
    await pressToast(screen.getByText('Added to your cart'));

    expect(routes()).toEqual(['Tabs', 'Shop', 'Checkout']);
  });
});
