import React from 'react';

import { Platform, StyleSheet } from 'react-native';

import { Button, Item, Label } from '@tansuk/rott-ui';

import { useCopy } from './useCopy';
import { useSmallButtonWidth } from './useLargeText';

const styles = StyleSheet.create({
  /** The system's own monospace face; the app bundles no code font. */
  code: { fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }) },
});

/** A block of code on the coat's dark colour, with a button that copies it. */
export function CodeBlock({ code }: { code: string }) {
  const [copied, copy] = useCopy();
  const buttonWidth = useSmallButtonWidth();

  return (
    <Item
      flex={0}
      backgroundColor="grey-900"
      borderRadius={20}
      paddingHorizontal={18}
      paddingVertical={18}
      gap={12}
    >
      <Item flex={0} row justifyContentFlexEnd>
        <Button
          variant="secondary"
          size={{ width: buttonWidth, height: 'md' }}
          leftIcon={{ name: copied ? 'check-circle' : 'copy' }}
          accessibilityLabel={copied ? 'Copied' : 'Copy'}
          onPress={() => copy(code)}
        >
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </Item>
      <Label
        testID="code-block-text"
        flex={0}
        variant="grey-100"
        fontSize={13}
        selectable
        style={styles.code}
      >
        {code}
      </Label>
    </Item>
  );
}
