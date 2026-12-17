import React, { useEffect, useRef, useState } from 'react';

import { Platform, StyleSheet } from 'react-native';

import Clipboard from '@react-native-clipboard/clipboard';
import { Button, Item, Label } from '@tansuk/rott-ui';

/** How long the copy button says "Copied". */
const COPIED_FOR = 2000;

const styles = StyleSheet.create({
  /** The system's own monospace face; the app bundles no code font. */
  code: { fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }) },
});

/** A block of code on the coat's dark colour, with a button that copies it. */
export function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    },
    [],
  );

  const copy = () => {
    Clipboard.setString(code);
    setCopied(true);
    if (timer.current) {
      clearTimeout(timer.current);
    }
    timer.current = setTimeout(() => {
      timer.current = null;
      setCopied(false);
    }, COPIED_FOR);
  };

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
          size={{ width: 'sm', height: 'md' }}
          leftIcon={{ name: copied ? 'check-circle' : 'copy' }}
          accessibilityLabel={copied ? 'Copied' : 'Copy'}
          onPress={copy}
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
