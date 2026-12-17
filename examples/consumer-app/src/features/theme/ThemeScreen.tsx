import React from 'react';

import { Button } from '@tansuk/rott-ui';

import { useOpen } from '../../navigation/useOpen';
import { TabPlaceholder } from '../placeholder/TabPlaceholder';

export function ThemeScreen() {
  const open = useOpen();

  return (
    <TabPlaceholder title="Theme">
      <Button
        variant="secondary"
        size="full"
        accessibilityRole="button"
        onPress={() => open('Checks')}
      >
        Library checks
      </Button>
    </TabPlaceholder>
  );
}
