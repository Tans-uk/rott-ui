import { actionMenuPage } from './pages/ActionMenu';
import { alertPage } from './pages/Alert';
import { alertDialogPage } from './pages/AlertDialog';
import { avatarPage } from './pages/Avatar';
import { badgePage } from './pages/Badge';
import { bottomMenuPage } from './pages/BottomMenu';
import { buttonPage } from './pages/Button';
import { chipPage } from './pages/Chip';
import { emptyStatePage } from './pages/EmptyState';
import { iconPage } from './pages/Icon';
import { imagePage } from './pages/Image';
import { inputPage } from './pages/Input';
import { labelPage } from './pages/Label';
import { modalPage } from './pages/Modal';
import { notificationPage } from './pages/Notification';
import { pressablePage } from './pages/Pressable';
import { resultPage } from './pages/Result';
import { skeletonPage } from './pages/Skeleton';
import { tabPage } from './pages/Tab';
import { tabWidgetPage } from './pages/TabWidget';
import { timerPage } from './pages/Timer';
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
  labelPage,
  badgePage,
  avatarPage,
  chipPage,
  iconPage,
  imagePage,
  emptyStatePage,
  skeletonPage,
  modalPage,
  alertPage,
  alertDialogPage,
  actionMenuPage,
  notificationPage,
  resultPage,
  timerPage,
];

/** The page of a component, by its name. */
export const pageNamed = (name: string) =>
  registry.find(page => page.name === name);
