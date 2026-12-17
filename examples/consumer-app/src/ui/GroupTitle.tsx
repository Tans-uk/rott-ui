import React from 'react';

import { Label } from '@tansuk/rott-ui';

/** A heading above a group of rows, as the canvas writes it. */
export function GroupTitle({ children }: { children: string }) {
  return (
    <Label
      flex={0}
      variant="grey-900"
      fontSize={16}
      fontFamily="bold"
      accessibilityRole="header"
      marginBottom={-8}
    >
      {children}
    </Label>
  );
}
