import React, { type PropsWithChildren } from 'react';

import { Container, Content, Item, Label } from '@tansuk/rott-ui';

import { ScreenStatusBar } from '../../ui/ScreenStatusBar';

/** A tab before its screen is built: its title, and room below for links. */
export function TabPlaceholder({
  title,
  children,
}: PropsWithChildren<{ title: string }>) {
  return (
    <Container noPadding>
      <Content
        flex={1}
        scrollEnabled
        paddingHorizontal={20}
        paddingVertical={24}
      >
        <Item flex={1}>
          <Label
            variant="white"
            fontSize={30}
            fontFamily="display"
            accessibilityRole="header"
          >
            {title}
          </Label>
        </Item>
        {children}
      </Content>
      <ScreenStatusBar over="dark" />
    </Container>
  );
}
