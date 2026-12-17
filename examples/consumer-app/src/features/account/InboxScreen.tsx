import React, { useEffect, useState } from 'react';

import { RefreshControl } from 'react-native';
import {
  useNavigation,
  usePreventRemove,
  useRoute,
  type NavigationProp,
  type ParamListBase,
  type RouteProp,
} from '@react-navigation/native';
import { Container, Content, Header, Item, themeConfig } from '@tansuk/rott-ui';

import { useDemo } from '../../data/store';
import { useText } from '../../i18n/LanguageProvider';
import type { InboxFilter, RootStackParamList } from '../../navigation/types';
import { BackButton } from '../../ui/BackButton';
import { ScreenStatusBar } from '../../ui/ScreenStatusBar';
import { useWalletMenuSpace, WalletMenu } from '../wallet/WalletMenu';
import { MessageList } from './MessageList';
import { MessageView } from './MessageView';

/** How long the loading rows show after a refresh. */
export const LOADING_MS = 1200;

const NONE: string[] = [];

/**
 * The Inbox: the store's messages, newest first, so an order placed in Checkout comes out on top.
 *
 * A thin parent over two halves, the list and the open message; a phone shows one of them. What
 * the person chose lives in the route's params: the filter, the open message, and the messages
 * read while Unread was shown. Those stay in Unread, no longer marked New, until the filter
 * changes, the list is refreshed or everything is marked read, so a message does not vanish
 * under the finger that opened it. While a message is open, every way back closes it first.
 *
 * Pulling the list down, or the button at the top, shows loading rows for a moment; their timer
 * goes with the screen.
 */
export function InboxScreen() {
  const texts = useText();
  const t = texts.inbox;
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Inbox'>>();
  const { state, dispatch } = useDemo();
  const space = useWalletMenuSpace();
  const [loading, setLoading] = useState(false);
  const filter: InboxFilter = route.params?.filter ?? 'all';
  const kept = route.params?.kept ?? NONE;
  const open = route.params?.open;
  const message = open ? state.messages.find(m => m.id === open) : undefined;

  useEffect(() => {
    if (!loading) {
      return;
    }
    const timer = setTimeout(() => setLoading(false), LOADING_MS);

    return () => clearTimeout(timer);
  }, [loading]);

  const set = (change: RootStackParamList['Inbox']) =>
    navigation.setParams({ ...change });
  const close = () => set({ open: undefined });

  // Android back and the back swipe close the open message before they leave the Inbox.
  usePreventRemove(!!message, close);

  const openMessage = (id: string) => {
    dispatch({ type: 'read', id });
    set({
      open: id,
      kept: filter === 'unread' && !kept.includes(id) ? [...kept, id] : kept,
    });
  };

  const refresh = () => {
    set({ kept: NONE });
    setLoading(true);
  };

  const shown =
    filter === 'all'
      ? state.messages
      : state.messages.filter(m => m.unread || kept.includes(m.id));
  const anyUnread = state.messages.some(m => m.unread);
  const colors = themeConfig.colors as Record<string, string>;

  return (
    // The Container gives the strip under the status bar the colour of the header.
    <Container noPadding backgroundColor="grey-800">
      <Header
        backgroundColor="grey-800"
        paddingHorizontal={8}
        title={texts.screens.Inbox}
        leftElement={
          <BackButton
            label={message ? t.backToList : t.back}
            onPress={message ? close : undefined}
          />
        }
        rightIcon={
          message
            ? undefined
            : {
                name: 'refresh',
                mode: 'stroke',
                strokeWidth: 1.5,
                width: 22,
                height: 22,
                alignItemsCenter: true,
                accessibilityLabel: t.refresh,
                onPress: refresh,
              }
        }
      />
      <Content
        flex={1}
        scrollEnabled
        noPadding
        backgroundColor="grey-100"
        refreshControl={
          message ? undefined : (
            <RefreshControl
              // The loading rows show that it is refreshing; the spinner goes at once.
              refreshing={false}
              onRefresh={refresh}
              tintColor={colors['grey-900']}
              colors={[colors.primary]}
            />
          )
        }
        scrollViewProps={{ testID: 'inbox-scroll' }}
      >
        <Item
          flex={0}
          paddingHorizontal={16}
          paddingTop={20}
          paddingBottom={message ? 32 : space}
          gap={16}
        >
          {message ? (
            <MessageView message={message} />
          ) : (
            <MessageList
              messages={shown}
              filter={filter}
              onFilter={picked => set({ filter: picked, kept: NONE })}
              onOpen={openMessage}
              onMarkAll={
                anyUnread
                  ? () => {
                      dispatch({ type: 'readAll' });
                      set({ kept: NONE });
                    }
                  : undefined
              }
              loading={loading}
            />
          )}
        </Item>
      </Content>
      {/* An open message is a page of its own; the menu is the list's. */}
      {!message && <WalletMenu />}
      <ScreenStatusBar over="dark" />
    </Container>
  );
}
