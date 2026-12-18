import React from 'react';

import { useNavigation } from '@react-navigation/native';
import { Icon, Pressable } from '@tansuk/rott-ui';

/**
 * A back control for a screen header: 56 points square, labelled for screen readers. `label` is
 * "Back" unless a screen in the current language gives its own.
 */
export function BackButton({
  onPress,
  label = 'Back',
}: {
  onPress?: () => void;
  label?: string;
}) {
  const navigation = useNavigation();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      flex={0}
      width={56}
      height={56}
      justifyContentCenter
      onPress={onPress ?? (() => navigation.goBack())}
    >
      <Icon
        name="chevron-left"
        width={24}
        height={24}
        strokeWidth={2}
        variant="white"
      />
    </Pressable>
  );
}
