import React from 'react';

import { Avatar, Item } from '@tansuk/rott-ui';

import { DogFace } from '../art/DogFace';
import { initials } from '../features/account/person';
import { useLanguage } from '../i18n/LanguageProvider';

interface PersonAvatarProps {
  name: string;
  /** The sample photo, the dog, stands in for the initials. */
  photo?: boolean;
  size: number;
  testID?: string;
}

/**
 * A person's round picture: the sample photo, or the initials of their name on the coat's soft
 * rust. Next to the name on screen, it is hidden from screen readers.
 *
 * The initials are the app's: the library's `Avatar` would take an emoji or a hyphen at the start
 * of a word as an initial. It is given the letters, one word each, so it shows them as they are.
 */
export function PersonAvatar({ name, photo, size, testID }: PersonAvatarProps) {
  const { language } = useLanguage();
  const letters = initials(name, language);

  return (
    <Item
      flex={0}
      testID={testID}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {photo ? (
        <Item
          testID="profile-photo"
          flex={0}
          width={size}
          height={size}
          borderRadius={size / 2}
          overflowHidden
          alignItemsCenter
          justifyContentCenter
          backgroundColor="secondary"
        >
          <DogFace width={size * 0.95} />
        </Item>
      ) : (
        <Avatar
          size={size}
          tone="primary"
          name={letters.length > 0 ? letters.join(' ') : undefined}
        />
      )}
    </Item>
  );
}
