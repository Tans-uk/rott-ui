import { bottomMenuPage } from './pages/BottomMenu';
import { buttonPage } from './pages/Button';
import { inputPage } from './pages/Input';
import { modalPage } from './pages/Modal';
import { pressablePage } from './pages/Pressable';
import { tabPage } from './pages/Tab';
import { tabWidgetPage } from './pages/TabWidget';
import { togglePage } from './pages/Toggle';
import { toggleRowPage } from './pages/ToggleRow';
import type { ComponentPage } from './types';

/**
 * Every component page, in the order the gallery shows them within a category. A tile appears
 * once its page is here. Each page has its own state, so the list holds pages of any state.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const registry: ComponentPage<any>[] = [
  buttonPage,
  pressablePage,
  tabPage,
  tabWidgetPage,
  bottomMenuPage,
  inputPage,
  togglePage,
  toggleRowPage,
  modalPage,
];

/** The page of a component, by its name. */
export const pageNamed = (name: string) =>
  registry.find(page => page.name === name);
