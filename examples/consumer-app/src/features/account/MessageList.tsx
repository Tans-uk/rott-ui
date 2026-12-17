import React from 'react';

import { StyleSheet } from 'react-native';

import {
  Avatar,
  Button,
  CommonItem,
  CommonItemGroup,
  EmptyState,
  Item,
  Label,
  Pressable,
  Skeleton,
  TabWidget,
} from '@tansuk/rott-ui';

import { DogFace } from '../../art/DogFace';
import type { Message } from '../../data/seed';
import { useText } from '../../i18n/LanguageProvider';
import type { InboxFilter } from '../../navigation/types';
import { SpokenRow } from '../../ui/SpokenRow';
import { messageTexts, spokenMessage } from './messageTexts';
import { DISPLAY_TEXT_LIMIT, useSmallButtonWidth } from '../../ui/useLargeText';

const styles = StyleSheet.create({
  /** Out of the flow and out of sight, under the loading rows. */
  hidden: { position: 'absolute', top: 0, left: 0, right: 0, opacity: 0 },
  shown: { opacity: 1 },
});

/** As many loading rows as the canvas shows. */
const LOADING_ROWS = 4;

interface MessageListProps {
  /** The messages to show, newest first. */
  messages: Message[];
  filter: InboxFilter;
  onFilter(filter: InboxFilter): void;
  onOpen(id: string): void;
  /** Present while any message is unread. */
  onMarkAll?: () => void;
  loading: boolean;
}

function MessageRow({
  message,
  onOpen,
}: {
  message: Message;
  onOpen(id: string): void;
}) {
  const texts = useText();
  const { from, title, body } = messageTexts(texts, message);
  const open = () => onOpen(message.id);

  return (
    <SpokenRow
      testID={`message-${message.id}`}
      label={spokenMessage(texts, message, message.unread)}
      onActivate={open}
    >
      <CommonItem
        paddingVertical={12}
        leftIcon={<Avatar name={from} tone={message.tone} size="md" />}
        title={{
          text: title,
          fontSize: 'md',
          fontWeight: message.unread ? 700 : 500,
        }}
        subTitle={{
          text: body,
          fontSize: 'sm',
          fontWeight: 400,
          fontFamily: 'regular',
          marginTop: 2,
          variant: 'grey-900',
        }}
        badge={
          message.unread
            ? { label: texts.inbox.isNew, tone: 'primary', appearance: 'solid' }
            : undefined
        }
        badgePosition="right"
        onPress={open}
      />
    </SpokenRow>
  );
}

/**
 * Grey shapes where the rows will be, while the messages load. The library keeps them still when
 * the phone asks for less motion.
 */
function LoadingRows() {
  const t = useText().inbox;

  return (
    <Item
      flex={0}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={t.loading}
      accessibilityState={{ busy: true }}
    >
      <CommonItemGroup inset>
        {Array.from({ length: LOADING_ROWS }, (_, i) => (
          <Item
            key={i}
            testID="inbox-loading-row"
            flex={0}
            row
            alignItemsCenter
            gap={12}
            minHeight={92}
            paddingHorizontal={16}
            backgroundColor="white"
          >
            <Skeleton show width={44} height={44} radius={22} />
            <Item flex={1} gap={10}>
              <Skeleton show width={180} height={14} />
              <Skeleton show width={230} height={12} />
            </Item>
          </Item>
        ))}
      </CommonItemGroup>
    </Item>
  );
}

/** No message to show: in Unread, the sleeping dog and a way to all of them. */
function NothingHere({
  filter,
  onAll,
}: {
  filter: InboxFilter;
  onAll(): void;
}) {
  const t = useText().inbox;
  const unread = filter === 'unread';
  const buttonWidth = useSmallButtonWidth();

  return (
    <EmptyState
      flex={0}
      paddingVertical={32}
      title={
        <Item flex={0} alignItemsCenter gap={12}>
          <DogFace width={230} mood={unread ? 'asleep' : 'curious'} />
          <Label
            flex={0}
            variant="grey-900"
            fontFamily="display"
            fontSize={28}
            maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
            letterSpacing={-0.8}
            textCenter
            accessibilityRole="header"
          >
            {unread ? t.caughtUp : t.empty}
          </Label>
          <Label flex={0} variant="grey-900" fontSize={16} textCenter>
            {t.caughtUpText}
          </Label>
          {unread && (
            <Button
              variant="primary"
              size={{ width: buttonWidth, height: 'md' }}
              onPress={onAll}
            >
              {t.showAll}
            </Button>
          )}
        </Item>
      }
    />
  );
}

/**
 * The first half of the Inbox: All or Unread, the messages, and "Mark all as read". It keeps
 * nothing of its own; the screen decides what it shows.
 */
export function MessageList({
  messages,
  filter,
  onFilter,
  onOpen,
  onMarkAll,
  loading,
}: MessageListProps) {
  const t = useText().inbox;
  const filters: InboxFilter[] = ['all', 'unread'];

  return (
    <>
      <TabWidget
        flex={0}
        variant="segmented"
        titles={[t.all, t.unread]}
        index={filters.indexOf(filter)}
        onTabChange={index => onFilter(filters[index] ?? 'all')}
      />
      <Item flex={0}>
        {/*
          The rows stay mounted while the loading rows show: a finger that pulled the list down
          from a row is still on that row, and a row that went away would never hear its touch
          end, so the next tap elsewhere was lost. Hidden from sight, from touch and from screen
          readers, they lie under the loading rows until the loading ends.
        */}
        <Item
          testID="inbox-list"
          flex={0}
          pointerEvents={loading ? 'none' : 'auto'}
          accessibilityElementsHidden={loading}
          importantForAccessibility={loading ? 'no-hide-descendants' : 'auto'}
          style={loading ? styles.hidden : styles.shown}
        >
          {messages.length > 0 ? (
            <CommonItemGroup inset>
              {messages.map(message => (
                <MessageRow
                  key={message.id}
                  message={message}
                  onOpen={onOpen}
                />
              ))}
            </CommonItemGroup>
          ) : (
            <NothingHere filter={filter} onAll={() => onFilter('all')} />
          )}
        </Item>
        {loading && <LoadingRows />}
      </Item>
      {!loading && onMarkAll && (
        <Item flex={0} alignItemsCenter>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.markAll}
            flex={0}
            minHeight={44}
            paddingHorizontal={12}
            justifyContentCenter
            onPress={onMarkAll}
          >
            <Label flex={0} variant="primary" fontSize={14} fontFamily="bold">
              {t.markAll}
            </Label>
          </Pressable>
        </Item>
      )}
    </>
  );
}
