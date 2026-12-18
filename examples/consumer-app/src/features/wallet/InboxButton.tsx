import React from 'react';

import { Icon, Item, Pressable } from '@tansuk/rott-ui';

import { useDemo } from '../../data/store';
import { useText } from '../../i18n/LanguageProvider';
import { useOpen } from '../../navigation/useOpen';

/** The bell at the top right, with a dot while messages are unread. */
export function InboxButton() {
  const open = useOpen();
  const t = useText().wallet;
  const unread = useDemo().state.messages.filter(m => m.unread).length;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={unread > 0 ? t.inboxUnread(unread) : t.inbox}
      flex={0}
      width={56}
      height={56}
      justifyContentCenter
      alignItemsCenter
      onPress={() => open('Inbox')}
    >
      <Icon name="notification" width={24} height={24} variant="white" />
      {unread > 0 && (
        <Item
          absolute
          top={14}
          right={14}
          width={9}
          height={9}
          borderRadius={5}
          backgroundColor="secondary"
        />
      )}
    </Pressable>
  );
}
