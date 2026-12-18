import React, { type PropsWithChildren } from 'react';

import { Footer, themeConfig } from '@tansuk/rott-ui';

/** The white bar at the bottom of a workflow step, with a line above it, for its buttons. */
export function StepFooter({ children }: PropsWithChildren) {
  const colors = themeConfig.colors as Record<string, string>;

  return (
    <Footer
      flex={0}
      minHeight={0}
      paddingTop={16}
      paddingHorizontal={24}
      gap={8}
      backgroundColor="white"
      borderTopWidth={1}
      borderTopColor={colors['neutral-alpha-200']}
    >
      {children}
    </Footer>
  );
}
