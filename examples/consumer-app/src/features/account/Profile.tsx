import React from 'react';

import {
  ActionMenu,
  Badge,
  Icon,
  Item,
  Label,
  Notification,
  Pressable,
  type ActionModel,
} from '@tansuk/rott-ui';

import { useDemo } from '../../data/store';
import { useText } from '../../i18n/LanguageProvider';
import { PersonAvatar } from '../../ui/PersonAvatar';
import { shownPhone } from '../../data/person';

const AVATAR = 84;

/**
 * The first half of Account: the photo or the initials with a button that changes the photo, the
 * name, the number and the verified badge. There is no camera or photo library in the demo: taking
 * or choosing a photo puts in the sample photo and says so; removing it brings the initials back.
 */
export function Profile() {
  const t = useText().account;
  const { state, run } = useDemo();
  const { user } = state;

  /** An item of the photo menu, which closes the menu before it acts. */
  const item = (name: string, title: string, act: () => void): ActionModel => ({
    name,
    title,
    action: () => {
      ActionMenu.hideActionMenu();
      act();
    },
  });

  const samplePhoto = (text: string) => {
    run({ type: 'setPhoto', on: true });
    Notification.info(t.sampleAdded, text);
  };

  const openMenu = () =>
    ActionMenu.showActionMenu({
      title: t.photoTitle,
      data: [
        item('take-photo', t.takePhoto, () => samplePhoto(t.tookText)),
        item('choose-photo', t.choosePhoto, () => samplePhoto(t.choseText)),
        ...(user.photo
          ? [
              item('remove-photo', t.removePhoto, () => {
                run({ type: 'setPhoto', on: false });
                Notification.info(t.removed, t.removedText);
              }),
            ]
          : []),
      ],
    });

  return (
    <Item flex={0} row alignItemsCenter gap={16}>
      <Item flex={0}>
        <PersonAvatar
          testID="profile-avatar"
          name={user.name}
          photo={user.photo}
          size={AVATAR}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.changePhoto}
          absolute
          right={-12}
          bottom={-12}
          width={44}
          height={44}
          justifyContentCenter
          alignItemsCenter
          onPress={openMenu}
        >
          <Item
            flex={0}
            width={32}
            height={32}
            borderRadius={16}
            borderWidth={2}
            borderColor="grey-100"
            backgroundColor="primary"
            justifyContentCenter
            alignItemsCenter
          >
            <Icon name="camera" width={16} height={16} variant="white" />
          </Item>
        </Pressable>
      </Item>
      <Item flex={1} gap={4}>
        <Label
          flex={0}
          variant="grey-900"
          fontSize={22}
          fontFamily="bold"
          accessibilityRole="header"
        >
          {user.name}
        </Label>
        <Label flex={0} variant="grey-900" fontSize={14}>
          {shownPhone(user.phone)}
        </Label>
        <Item flex={0} row>
          <Badge
            label={t.verified}
            tone="primary"
            appearance="soft"
            size="sm"
            icon="tick"
          />
        </Item>
      </Item>
    </Item>
  );
}
