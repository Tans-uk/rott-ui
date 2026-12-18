import { createNavigationContainerRef } from '@react-navigation/native';

import type { RootStackParamList } from './types';

/**
 * The app's navigation container, for what happens outside any screen: a toast that is pressed
 * after the screen that showed it has gone.
 */
export const navigationRef = createNavigationContainerRef<RootStackParamList>();
