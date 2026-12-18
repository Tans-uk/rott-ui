import type { CheckoutDraft } from '../features/shop/checkout/draft';
import type { ProductTab } from '../features/shop/ProductDetail';
import type { Category, OptionId } from '../data/seed';
import type { SignInDraft } from '../features/account/signIn/draft';
import type { SendDraft } from '../features/wallet/send/draft';
import type { Category as ComponentCategory } from '../features/components/types';

export type ProductId = 'lead' | 'bowl' | 'toy' | 'bed' | 'collar' | 'flask';

export type TabParamList = {
  /** What the gallery is filtered by, kept across a coat or language change. */
  Components: { query?: string; category?: ComponentCategory } | undefined;
  Apps: undefined;
  /** `y` is how far down the person had scrolled, kept while they are in a workflow. */
  Flows: { y?: number } | undefined;
  Theme: undefined;
};

export type TabName = keyof TabParamList;

/** What the Inbox shows: every message, or the unread ones. */
export type InboxFilter = 'all' | 'unread';

/** Every screen above the tabs. One flat stack, so any screen can open any other. */
export type RootStackParamList = {
  /** `screen` picks a tab, for example after a workflow ends. */
  Tabs: { screen?: TabName } | undefined;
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
  /** `step` opens it at a step; `draft` keeps what was entered while it is open. */
  SignIn: { step?: number; draft?: SignInDraft } | undefined;
  /** `y` is how far down the person had scrolled, kept across a language change. */
  Account: { y?: number } | undefined;
  /**
   * The filter, the messages read while Unread was shown (they stay in it until the filter
   * changes), and the message that is open.
   */
  Inbox: { filter?: InboxFilter; kept?: string[]; open?: string } | undefined;
  Checks: undefined;
  /**
   * A component page: `page` is the component's name; `state` is what its controls are set to,
   * kept across a coat or language change. Without it the page starts from its own start.
   */
  Component: { page: string; state?: object };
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
