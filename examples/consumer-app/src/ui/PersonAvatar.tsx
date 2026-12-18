import React from 'react';

import { Avatar, Item } from '@tansuk/rott-ui';

import { DogFace } from '../art/DogFace';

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
 * The library's `Avatar` works out the initials: letters only, upper case in the app's language.
 */
export function PersonAvatar({ name, photo, size, testID }: PersonAvatarProps) {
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
        <Avatar size={size} tone="primary" name={name} />
      )}
    </Item>
  );
}
