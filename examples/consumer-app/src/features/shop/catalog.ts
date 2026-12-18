import { formatShort } from '../../data/money';
import { products, type CartLine } from '../../data/seed';
import type { Texts } from '../../i18n/en';
import type { ProductId } from '../../navigation/types';

/**
 * The colour behind each product's drawing, a theme colour: the lead on the coat's tan, as on the
 * canvas, the others on the light colours the canvas gives them.
 */
export const tileColor = {
  lead: 'secondary',
  bowl: 'grey-100',
  toy: 'primary-100',
  bed: 'info-100',
  collar: 'primary-100',
  flask: 'success-100',
} as const satisfies Record<ProductId, string>;

/** A product's name in the current language. */
export const productName = (texts: Texts, id: ProductId) =>
  texts.seed.product[id].name;

/** "$38": prices are whole dollars. */
export const productPrice = (id: ProductId) => formatShort(products[id].price);

/** The length or size of a cart line in words, or `null` for a product without a choice. */
export const lineOption = (texts: Texts, line: CartLine) =>
  line.option ? texts.seed.option[line.option] : null;

/** How many things are in the cart, all lines together. */
export const itemCount = (cart: CartLine[]) =>
  cart.reduce((sum, line) => sum + line.quantity, 0);
