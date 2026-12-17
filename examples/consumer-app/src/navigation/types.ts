import type { CheckoutDraft } from '../features/shop/checkout/draft';
import type { ProductTab } from '../features/shop/ProductDetail';
import type { Category, OptionId } from '../data/seed';
import type { SendDraft } from '../features/wallet/send/draft';

export type ProductId = 'lead' | 'bowl' | 'toy' | 'bed' | 'collar' | 'flask';

export type TabParamList = {
  Components: undefined;
  Apps: undefined;
  Flows: undefined;
  Theme: undefined;
};

export type TabName = keyof TabParamList;

/** Every screen above the tabs. One flat stack, so any screen can open any other. */
export type RootStackParamList = {
  /** `screen` picks a tab, for example after a workflow ends. */
  Tabs: { screen?: TabName } | undefined;
  Component: { name: string };
  Wallet: undefined;
  Cards: undefined;
  /** `step` opens it at a step; `draft` keeps what was entered while it is open. */
  SendMoney: { step?: number; draft?: SendDraft } | undefined;
  /** What the Shop is filtered by, kept while it is open. */
  Shop: { query?: string; category?: Category } | undefined;
  /** `id` picks the product; the rest is what the person chose on its page. */
  Product: {
    id: ProductId;
    option?: OptionId;
    quantity?: number;
    tab?: ProductTab;
  };
  /** `step` opens it at a step; `draft` keeps what was entered while it is open. */
  Checkout: { step?: number; draft?: CheckoutDraft } | undefined;
  SignIn: { step?: number } | undefined;
  Account: undefined;
  Inbox: undefined;
  Checks: undefined;
};

export type RouteName = keyof RootStackParamList;

declare global {
  namespace ReactNavigation {
    // React Navigation reads the app's routes from this interface, so it has to be an interface
    // that merges with theirs; it adds nothing of its own.
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends RootStackParamList {}
  }
}
