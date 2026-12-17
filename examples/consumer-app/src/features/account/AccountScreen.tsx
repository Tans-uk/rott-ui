import React, { useRef } from 'react';

import {
  Platform,
  type NativeSyntheticEvent,
  type NativeScrollEvent,
} from 'react-native';
import {
  CommonActions,
  StackActions,
  useNavigation,
  useRoute,
  type NavigationProp,
  type ParamListBase,
  type RouteProp,
} from '@react-navigation/native';
import { AlertDialog, Container, Content, Header, Item } from '@tansuk/rott-ui';

import { useDemo } from '../../data/store';
import { useText } from '../../i18n/LanguageProvider';
import type { RootStackParamList } from '../../navigation/types';
import { Halves } from '../../ui/Halves';
import { ScreenStatusBar } from '../../ui/ScreenStatusBar';
import { InboxButton } from '../wallet/InboxButton';
import { AccountSettings } from './AccountSettings';
import { Profile } from './Profile';
import { SignedOut } from './SignedOut';

type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>;

/**
 * Account: the person and their photo, the alerts, the language, Cards, the docs, and signing out.
 * With nobody signed in, it says so and offers Sign in.
 *
 * Changing the language remounts the library, and this screen with it. The navigation state is
 * kept, so the person stays on Account; how far down they had scrolled is a route param, written
 * when a scroll comes to rest, and the screen opens there again.
 */
export function AccountScreen() {
  const texts = useText();
  const t = texts.account;
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Account'>>();
  const { state, run } = useDemo();
  const start = route.params?.y ?? 0;
  const scroll = useRef<{
    scrollTo(options: { y: number; animated: boolean }): void;
  } | null>(null);
  const placed = useRef(false);

  const keepPlace = (event: ScrollEvent) =>
    navigation.setParams({ y: event.nativeEvent.contentOffset.y });

  // iOS takes the starting offset as a prop; Android needs a scroll once the content is laid out.
  const restore = () => {
    if (Platform.OS === 'android' && !placed.current && start > 0) {
      placed.current = true;
      scroll.current?.scrollTo({ y: start, animated: false });
    }
  };

  const signOut = async () => {
    const sure = await AlertDialog.show({
      title: t.signOutTitle,
      text: t.signOutText,
      translate: false,
      buttons: {
        cancelButton: { text: t.stay, variant: 'primary' },
        confirmButton: {
          text: t.signOut,
          variant: 'danger',
          closeOnPress: true,
        },
      },
    });
    if (!sure) {
      return;
    }
    run({ type: 'signOut' });
    // Sign in, with only the tabs behind it: no screen that still shows the person.
    const state = navigation.getState();
    const tabs = state.routes.filter(r => r.name === 'Tabs');
    navigation.dispatch(
      CommonActions.reset({
        ...state,
        index: tabs.length,
        routes: [...tabs, { name: 'SignIn' }],
      }),
    );
  };

  return (
    // The Container gives the strip under the status bar the colour of the header.
    <Container noPadding backgroundColor="grey-800">
      <Header
        backgroundColor="grey-800"
        paddingHorizontal={8}
        title={texts.screens.Account}
        leftIcon={{
          name: 'remove-big',
          width: 22,
          height: 22,
          alignItemsCenter: true,
          accessibilityLabel: t.close,
          onPress: () => navigation.goBack(),
        }}
        rightElement={<InboxButton />}
      />
      <Content
        flex={1}
        scrollEnabled
        noPadding
        backgroundColor="grey-100"
        scrollViewProps={{
          testID: 'account-scroll',
          ref: node => {
            scroll.current = node;
          },
          contentOffset: { x: 0, y: start },
          onScrollEndDrag: keepPlace,
          onMomentumScrollEnd: keepPlace,
          onContentSizeChange: restore,
        }}
      >
        <Item
          flex={0}
          paddingHorizontal={16}
          paddingTop={20}
          paddingBottom={32}
          gap={16}
        >
          {state.user.signedIn ? (
            <Halves
              first={<Profile />}
              second={<AccountSettings onSignOut={signOut} />}
            />
          ) : (
            <SignedOut
              onSignIn={() =>
                navigation.dispatch(StackActions.replace('SignIn'))
              }
            />
          )}
        </Item>
      </Content>
      <ScreenStatusBar over="dark" />
    </Container>
  );
}
